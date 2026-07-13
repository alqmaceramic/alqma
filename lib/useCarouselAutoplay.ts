"use client";

import { useEffect, type RefObject } from "react";

/**
 * Autoplay de carruseles nativos (scroll-snap). Avanza de tarjeta en tarjeta y,
 * al llegar al final, vuelve al inicio (bucle). Pensado para móvil: si el
 * contenedor no desborda (modo cuadrícula en escritorio) no hace nada.
 *
 * Claves para no mover NUNCA la página verticalmente:
 *  - Anima `el.scrollLeft` a mano (rAF). Asignar scrollLeft solo desplaza el
 *    propio contenedor; jamás la ventana ni ancestros (a diferencia de
 *    scrollIntoView, que arrastraba la página al avanzar un carrusel oculto).
 *  - Solo se reproduce cuando el carrusel está visible (IntersectionObserver).
 *  - RTL-safe (árabe). Se pausa al interactuar y respeta prefers-reduced-motion.
 *  - No captura eventos de puntero: no rompe clics ni el deslizamiento.
 */
export function useCarouselAutoplay(
  ref: RefObject<HTMLElement>,
  {
    interval = 4000,
    enabled = true,
    loopCount = 0,
    deps = [],
  }: {
    interval?: number;
    enabled?: boolean;
    /** Nº de tarjetas reales si el carrusel renderiza un set duplicado para el
     *  bucle infinito. 0 = sin clones (usa el fallback de ida y vuelta). */
    loopCount?: number;
    deps?: unknown[];
  } = {},
) {
  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let paused = false;
    let resumeTimer: number | undefined;
    const pause = () => {
      paused = true;
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        paused = false;
      }, 5000);
    };

    const opts: AddEventListenerOptions = { passive: true };
    el.addEventListener("pointerdown", pause, opts);
    el.addEventListener("touchstart", pause, opts);
    el.addEventListener("wheel", pause, opts);
    el.addEventListener("mouseenter", pause, opts);

    // Solo avanzar cuando el carrusel está realmente en pantalla.
    let visible = true;
    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      visible = false;
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) visible = e.isIntersecting;
        },
        { threshold: 0.25 },
      );
      io.observe(el);
    }

    // ¿Está en modo carrusel (desborda horizontalmente)? Si no, es cuadrícula.
    const isCarousel = () => el.scrollWidth > el.clientWidth + 8;

    // Índice de la tarjeta más centrada (vía getBoundingClientRect → RTL-safe).
    const centeredIndex = () => {
      const c = el.getBoundingClientRect();
      const mid = c.left + c.width / 2;
      let cur = 0;
      let best = Infinity;
      const kids = el.children;
      for (let i = 0; i < kids.length; i++) {
        const r = kids[i].getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < best) {
          best = d;
          cur = i;
        }
      }
      return cur;
    };

    // Anima SOLO el scrollLeft del contenedor (nunca la página).
    let raf = 0;
    const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
    const animateScrollLeft = (
      target: number,
      onDone?: () => void,
      dur = 480,
    ) => {
      cancelAnimationFrame(raf);
      const start = el.scrollLeft;
      const dist = target - start;
      if (Math.abs(dist) < 1) {
        onDone?.();
        return;
      }
      // Desactiva el snap durante la animación para que no la interrumpa.
      el.style.scrollSnapType = "none";
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        el.scrollLeft = start + dist * easeOutCubic(p);
        if (p < 1) {
          raf = requestAnimationFrame(step);
        } else {
          el.style.scrollSnapType = ""; // restaura el snap del CSS
          onDone?.();
        }
      };
      raf = requestAnimationFrame(step);
    };

    // Distancia (con signo de scroll) para centrar el hijo `idx`.
    const scrollDeltaToCenter = (idx: number) => {
      const cRect = el.getBoundingClientRect();
      const tRect = (el.children[idx] as HTMLElement).getBoundingClientRect();
      const delta = tRect.left + tRect.width / 2 - (cRect.left + cRect.width / 2);
      const rtl = getComputedStyle(el).direction === "rtl";
      return rtl ? -delta : delta;
    };
    const id = window.setInterval(() => {
      if (paused || !visible || !isCarousel()) return;
      const kids = el.children;
      if (kids.length < 2) return;

      // Avanza de tarjeta en tarjeta; al llegar al final, rebobina suave al
      // inicio. Sin duplicar tarjetas → cada elemento aparece una sola vez.
      const cur = centeredIndex();
      const next = cur + 1;
      if (next >= kids.length) {
        animateScrollLeft(el.scrollLeft + scrollDeltaToCenter(0), undefined, 1100);
      } else {
        animateScrollLeft(el.scrollLeft + scrollDeltaToCenter(next));
      }
    }, interval);

    return () => {
      window.clearInterval(id);
      window.clearTimeout(resumeTimer);
      cancelAnimationFrame(raf);
      io?.disconnect();
      el.removeEventListener("pointerdown", pause, opts);
      el.removeEventListener("touchstart", pause, opts);
      el.removeEventListener("wheel", pause, opts);
      el.removeEventListener("mouseenter", pause, opts);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, interval, enabled, loopCount, ...deps]);
}
