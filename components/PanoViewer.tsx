"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * Visor 360º equirectangular PROPIO — WebGL puro, cero dependencias.
 *
 * En lugar de una esfera con malla, dibuja un quad a pantalla completa y el
 * fragment shader calcula, por píxel, el rayo de visión (yaw/pitch/fov) y lo
 * proyecta a coordenadas equirectangulares. Resultado: nítido, ligero (~1
 * draw-call) y sin three.js.
 *
 * Gestos: arrastrar (con inercia), rueda/pellizco para zoom, flechas del
 * teclado, giroscopio opcional (prop `gyro`). Auto-rotación tras inactividad
 * (se desactiva con `prefers-reduced-motion`). Cambio de `src` → fundido
 * cruzado entre panorámicas en GPU.
 */

type Props = {
  /** URL de la imagen equirectangular (2:1). */
  src: string;
  /** Giroscopio activo (el botón/permiso lo gestiona el padre). */
  gyro?: boolean;
  /** Rotación automática tras inactividad (por defecto sí). */
  autoRotate?: boolean;
  className?: string;
  /** Primera interacción del usuario (para ocultar la pista "arrastra"). */
  onFirstInteraction?: () => void;
  /** La panorámica activa terminó de cargar. */
  onLoaded?: () => void;
};

const VERT = `
attribute vec2 aPos;
varying vec2 vNdc;
void main() {
  vNdc = aPos;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vNdc;
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uMix;
uniform float uYaw;
uniform float uPitch;
uniform float uTanX;
uniform float uTanY;
const float PI = 3.141592653589793;

vec2 dirToEquirect(vec3 d) {
  float u = atan(d.x, -d.z) / (2.0 * PI) + 0.5;
  float v = 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI;
  return vec2(u, v);
}

void main() {
  vec3 d = normalize(vec3(vNdc.x * uTanX, vNdc.y * uTanY, -1.0));
  float cp = cos(uPitch), sp = sin(uPitch);
  d = vec3(d.x, d.y * cp - d.z * sp, d.y * sp + d.z * cp);
  float cy = cos(uYaw), sy = sin(uYaw);
  d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
  vec2 uv = dirToEquirect(d);
  gl_FragColor = mix(texture2D(uTexA, uv), texture2D(uTexB, uv), uMix);
}`;

const DEG = Math.PI / 180;
const FOV_MIN = 40 * DEG;
const FOV_MAX = 100 * DEG;
const PITCH_MAX = 85 * DEG;
const IDLE_MS = 5000; // sin interacción → auto-rotación suave
/** Velocidad máxima de la inercia (rad/s) — evita "latigazos" al soltar. */
const VEL_MAX = 2.5;
/**
 * Presupuesto de píxeles del lienzo. El shader equirectangular hace trigonometría
 * por píxel: sin límite, una pantalla 4K con DPR 2 (~15 Mpx) satura GPUs
 * integradas y congela la página. ~2,6 Mpx mantiene nitidez 1080p+ y fluidez.
 */
const MAX_PIXELS = 2_600_000;

/** Reescala la imagen a potencia de dos (ancho) para poder usar REPEAT + mips.
 *  Tope 4096: calidad sobrada para el lienzo y liviano para GPUs integradas. */
function toPowerOfTwo(img: HTMLImageElement, maxSize: number): TexImageSource {
  const pot = (n: number) => Math.pow(2, Math.round(Math.log2(n)));
  const w = Math.min(Math.max(pot(img.naturalWidth), 1024), Math.min(maxSize, 4096));
  const h = w / 2;
  if (img.naturalWidth === w && img.naturalHeight === h) return img;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  return canvas;
}

export default function PanoViewer({
  src,
  gyro = false,
  autoRotate = true,
  className,
  onFirstInteraction,
  onLoaded,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Estado mutable del visor (fuera de React para no re-renderizar por frame).
  const st = useRef({
    yaw: 0,
    pitch: 0,
    fov: 75 * DEG,
    fovTarget: 75 * DEG,
    velYaw: 0,
    velPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    pinchDist: 0,
    pointers: new Map<number, { x: number; y: number }>(),
    lastInteraction: 0,
    interacted: false,
    mix: 0,
    mixTarget: 0,
    dirty: true,
    gyroBase: null as null | { alpha: number; yaw: number },
    gyroYaw: 0,
    gyroPitch: 0,
  });

  const gl$ = useRef<{
    gl: WebGLRenderingContext;
    texA: WebGLTexture;
    texB: WebGLTexture;
    uni: Record<string, WebGLUniformLocation | null>;
    loadedA: boolean;
    /** Dibuja un fotograma YA (sin esperar a rAF). */
    drawNow: () => void;
  } | null>(null);

  // Dibujo inmediato desde eventos de entrada, con tope de ~80 fps. Clave
  // cuando el navegador estrangula requestAnimationFrame (pestaña/ventana
  // ocluida, vistas incrustadas): el arrastre sigue fluido porque los eventos
  // de puntero no se estrangulan.
  const lastEventDraw = useRef(0);
  const requestDraw = useCallback(() => {
    const now = performance.now();
    if (now - lastEventDraw.current < 12) {
      st.current.dirty = true;
      return;
    }
    lastEventDraw.current = now;
    gl$.current?.drawNow();
  }, []);

  const propsRef = useRef({ gyro, autoRotate, onFirstInteraction, onLoaded });
  propsRef.current = { gyro, autoRotate, onFirstInteraction, onLoaded };

  // Generación del contexto WebGL: si el navegador lo pierde (reset del driver,
  // GPU saturada…), se incrementa para reconstruir contexto + textura.
  const [glGen, setGlGen] = useState(0);

  const markInteraction = useCallback(() => {
    const s = st.current;
    s.lastInteraction = performance.now();
    if (!s.interacted) {
      s.interacted = true;
      propsRef.current.onFirstInteraction?.();
    }
  }, []);

  // ── Montaje: contexto WebGL + bucle de render ─────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const attrs: WebGLContextAttributes = {
      antialias: false,
      alpha: false,
      // Pide la GPU dedicada si existe (portátiles con doble GPU).
      powerPreference: "high-performance",
    };
    const gl =
      canvas.getContext("webgl", attrs) ||
      (canvas.getContext(
        "experimental-webgl",
        attrs,
      ) as WebGLRenderingContext | null);
    if (!gl) return;

    // Pérdida de contexto (reset del driver): evita quedarse congelado —
    // preventDefault permite la restauración y regeneramos todo al volver.
    const onLost = (e: Event) => e.preventDefault();
    const onRestored = () => setGlGen((g) => g + 1);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const compile = (type: number, srcCode: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, srcCode);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    // Quad a pantalla completa (2 triángulos).
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const mkTex = () => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      // Píxel neutro mientras carga (tono "sand" de la marca).
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE,
        new Uint8Array([241, 234, 224]),
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    };
    const texA = mkTex();
    const texB = mkTex();

    const uni = {
      uTexA: gl.getUniformLocation(prog, "uTexA"),
      uTexB: gl.getUniformLocation(prog, "uTexB"),
      uMix: gl.getUniformLocation(prog, "uMix"),
      uYaw: gl.getUniformLocation(prog, "uYaw"),
      uPitch: gl.getUniformLocation(prog, "uPitch"),
      uTanX: gl.getUniformLocation(prog, "uTanX"),
      uTanY: gl.getUniformLocation(prog, "uTanY"),
    };
    gl.uniform1i(uni.uTexA, 0);
    gl.uniform1i(uni.uTexB, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB);

    // Tamaño del lienzo según el contenedor y el DPR, con presupuesto de
    // píxeles (MAX_PIXELS): si la pantalla es muy grande, baja el DPR efectivo
    // en lugar de congelar la GPU.
    const resize = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (!cw || !ch) return;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cw * ch * dpr * dpr > MAX_PIXELS) {
        dpr = Math.sqrt(MAX_PIXELS / (cw * ch));
      }
      const w = Math.max(1, Math.round(cw * dpr));
      const h = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        st.current.dirty = true;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Dibuja un fotograma con el estado actual (llamable desde eventos).
    // Nota: NO se comprueba document.hidden — hay entornos (vistas previas
    // incrustadas, streaming) donde la página figura "oculta" pero el usuario
    // SÍ la ve; bloquear el dibujo ahí congelaría el visor.
    const drawNow = () => {
      if (gl.isContextLost()) return;
      const s = st.current;
      s.dirty = false;
      const tanY = Math.tan(s.fov * 0.5);
      gl.uniform1f(uni.uYaw, s.yaw + s.gyroYaw);
      gl.uniform1f(uni.uPitch, clampPitch(s.pitch + s.gyroPitch));
      gl.uniform1f(uni.uTanY, tanY);
      gl.uniform1f(
        uni.uTanX,
        tanY * (canvas.width / Math.max(1, canvas.height)),
      );
      gl.uniform1f(uni.uMix, s.mix);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    gl$.current = { gl, texA, texB, uni, loadedA: false, drawNow };

    let raf = 0;
    let prevT = performance.now();
    let lastTick = prevT;
    const tick = (now: number) => {
      lastTick = now;
      const s = st.current;
      const dt = Math.min((now - prevT) / 1000, 0.05);
      prevT = now;

      let animating = false;

      // Inercia tras soltar el arrastre.
      if (!s.dragging && (Math.abs(s.velYaw) > 0.0001 || Math.abs(s.velPitch) > 0.0001)) {
        s.yaw += s.velYaw * dt;
        s.pitch = clampPitch(s.pitch + s.velPitch * dt);
        const decay = Math.pow(0.05, dt); // frena en ~1 s
        s.velYaw *= decay;
        s.velPitch *= decay;
        animating = true;
      }

      // Zoom suavizado.
      if (Math.abs(s.fov - s.fovTarget) > 0.0005) {
        s.fov += (s.fovTarget - s.fov) * Math.min(1, dt * 10);
        animating = true;
      }

      // Fundido entre panorámicas.
      if (s.mix !== s.mixTarget) {
        const step = dt / 0.8; // ~0,8 s de fundido
        s.mix = s.mixTarget > s.mix
          ? Math.min(s.mixTarget, s.mix + step)
          : Math.max(s.mixTarget, s.mix - step);
        animating = true;
      }

      // Auto-rotación tras inactividad (nunca con giroscopio ni reduced-motion).
      if (
        propsRef.current.autoRotate &&
        !reduceMotion &&
        !propsRef.current.gyro &&
        !s.dragging &&
        now - s.lastInteraction > IDLE_MS
      ) {
        // Arranque progresivo durante 3 s para que no dé un tirón.
        const ramp = Math.min(1, (now - s.lastInteraction - IDLE_MS) / 3000);
        s.yaw += 0.05 * DEG * ramp * (dt * 60);
        animating = true;
      }

      if (propsRef.current.gyro) animating = true;

      if (animating || s.dirty) drawNow();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      tick(now);
    };
    raf = requestAnimationFrame(loop);

    // Vigilante anti-estrangulamiento: si el navegador reduce rAF a 1-4 fps
    // (ventana ocluida / vista previa incrustada), este timer mantiene la
    // inercia, el zoom y la auto-rotación a ~20 fps.
    const watchdog = setInterval(() => {
      const now = performance.now();
      if (now - lastTick > 90) tick(now);
    }, 50);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(watchdog);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl.deleteTexture(texA);
      gl.deleteTexture(texB);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
      gl$.current = null;
    };
  }, [glGen]);

  // ── Carga de la panorámica activa (con fundido si ya había otra) ──────────
  useEffect(() => {
    const ctx = gl$.current;
    if (!ctx || !src) return;
    let cancelled = false;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (cancelled || !gl$.current) return;
      const { gl, texA, texB, loadedA } = gl$.current;
      const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
      const source = toPowerOfTwo(img, maxSize);
      const target = loadedA ? texB : texA;
      gl.activeTexture(loadedA ? gl.TEXTURE1 : gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, target);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      const s = st.current;
      if (loadedA) {
        // Segunda textura y siguientes → fundido cruzado A→B.
        s.mixTarget = 1;
        // Cuando termine el fundido, B pasa a ser la base (se copia a A).
        const swap = () => {
          if (cancelled || !gl$.current) return;
          if (st.current.mix >= 1) {
            const g = gl$.current.gl;
            g.activeTexture(g.TEXTURE0);
            g.bindTexture(g.TEXTURE_2D, gl$.current.texA);
            g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, source);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
            g.generateMipmap(g.TEXTURE_2D);
            st.current.mix = 0;
            st.current.mixTarget = 0;
            st.current.dirty = true;
          } else {
            requestAnimationFrame(swap);
          }
        };
        requestAnimationFrame(swap);
      } else {
        gl$.current.loadedA = true;
        s.mix = 0;
        s.mixTarget = 0;
      }
      s.dirty = true;
      propsRef.current.onLoaded?.();
    };
    img.src = encodeURI(src);
    return () => {
      cancelled = true;
    };
    // glGen: recarga la textura tras una restauración del contexto WebGL.
  }, [src, glGen]);

  // ── Giroscopio (orientación del dispositivo) ──────────────────────────────
  useEffect(() => {
    if (!gyro) {
      st.current.gyroYaw = 0;
      st.current.gyroPitch = 0;
      st.current.gyroBase = null;
      st.current.dirty = true;
      return;
    }
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.alpha == null || e.beta == null) return;
      const s = st.current;
      // Referencia inicial para que "donde miras al activarlo" sea el frente.
      if (!s.gyroBase) s.gyroBase = { alpha: e.alpha, yaw: 0 };
      const dAlpha = ((e.alpha - s.gyroBase.alpha + 540) % 360) - 180;
      s.gyroYaw = -dAlpha * DEG;
      s.gyroPitch = clampPitch((e.beta - 60) * DEG * 0.9);
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [gyro]);

  // ── Gestos de puntero (arrastre + pellizco) ───────────────────────────────
  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.setPointerCapture(e.pointerId);
      const s = st.current;
      s.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (s.pointers.size === 1) {
        s.dragging = true;
        s.lastX = e.clientX;
        s.lastY = e.clientY;
        s.lastT = performance.now();
        s.velYaw = 0;
        s.velPitch = 0;
      } else if (s.pointers.size === 2) {
        const [a, b] = Array.from(s.pointers.values());
        s.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        s.dragging = false;
      }
      markInteraction();
    },
    [markInteraction],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      const s = st.current;
      if (!canvas || !s.pointers.has(e.pointerId)) return;
      s.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (s.pointers.size === 2) {
        // Pellizco → zoom (cambio de FOV).
        const [a, b] = Array.from(s.pointers.values());
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (s.pinchDist > 0) {
          s.fovTarget = clampFov(s.fovTarget * (s.pinchDist / dist));
        }
        s.pinchDist = dist;
        markInteraction();
        return;
      }
      if (!s.dragging) return;

      const now = performance.now();
      const dt = Math.max(1, now - s.lastT) / 1000;
      // Sensibilidad ligada al FOV: con zoom, el arrastre es más fino.
      const scale = (s.fov / canvas.clientHeight) * 1.05;
      const dYaw = -(e.clientX - s.lastX) * scale;
      const dPitch = (e.clientY - s.lastY) * scale;
      s.yaw += dYaw;
      s.pitch = clampPitch(s.pitch + dPitch);
      // Velocidad acotada: un dt diminuto no debe producir un "latigazo".
      s.velYaw = Math.max(-VEL_MAX, Math.min(VEL_MAX, dYaw / dt));
      s.velPitch = Math.max(-VEL_MAX, Math.min(VEL_MAX, dPitch / dt));
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      s.lastT = now;
      // Dibujo inmediato: mantiene el arrastre fluido aunque rAF esté
      // estrangulado (los eventos de puntero no lo están).
      requestDraw();
      markInteraction();
    },
    [markInteraction, requestDraw],
  );

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = st.current;
    s.pointers.delete(e.pointerId);
    if (s.pointers.size < 2) s.pinchDist = 0;
    if (s.pointers.size === 0) {
      s.dragging = false;
      // La inercia sigue con velYaw/velPitch actuales.
      const now = performance.now();
      if (now - s.lastT > 90) {
        // El puntero se detuvo antes de soltar → sin inercia.
        s.velYaw = 0;
        s.velPitch = 0;
      }
    }
  }, []);

  const onWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      const s = st.current;
      s.fovTarget = clampFov(s.fovTarget * (e.deltaY > 0 ? 1.08 : 1 / 1.08));
      markInteraction();
    },
    [markInteraction],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLCanvasElement>) => {
      const s = st.current;
      const step = 3 * DEG;
      let handled = true;
      switch (e.key) {
        case "ArrowLeft": s.yaw -= step; break;
        case "ArrowRight": s.yaw += step; break;
        case "ArrowUp": s.pitch = clampPitch(s.pitch + step); break;
        case "ArrowDown": s.pitch = clampPitch(s.pitch - step); break;
        case "+": case "=": s.fovTarget = clampFov(s.fovTarget / 1.12); break;
        case "-": case "_": s.fovTarget = clampFov(s.fovTarget * 1.12); break;
        default: handled = false;
      }
      if (handled) {
        e.preventDefault();
        requestDraw();
        markInteraction();
      }
    },
    [markInteraction, requestDraw],
  );

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ touchAction: "none", cursor: "grab" }}
      tabIndex={0}
      role="application"
      aria-label="360°"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
      onDoubleClick={() => {
        const s = st.current;
        s.fovTarget = s.fovTarget > 60 * DEG ? 45 * DEG : 75 * DEG;
        markInteraction();
      }}
    />
  );
}

function clampPitch(p: number): number {
  return Math.max(-PITCH_MAX, Math.min(PITCH_MAX, p));
}
function clampFov(f: number): number {
  return Math.max(FOV_MIN, Math.min(FOV_MAX, f));
}
