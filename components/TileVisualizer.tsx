"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import {
  catalogProducts,
  siteVisualizer,
  siteVisualizerScenes,
  localize,
  type CatalogProduct,
} from "@/data/catalog";
import {
  parseTileSize,
  tiledBackground,
  PLASTER,
  DEFAULT_PX_PER_CM,
  GROUT_PRESETS,
  type Grout,
} from "@/lib/tile-pattern";
import CutoutScene from "./CutoutScene";

/**
 * Visualizador de ambientes — "ve este azulejo en un espacio".
 *
 * Habitación en CSS 3D puro (suelo + paredes con `perspective`/`preserve-3d`).
 * El material del catálogo se aplica como textura repetida A ESCALA REAL con
 * juntas dibujadas con gradientes.
 *
 * El BAÑO es interactivo: tiene huecos ("slots") con un botón + para el mueble
 * con espejo, el inodoro y la ducha. Al pulsarlos se abre un selector con los
 * productos reales del catálogo (tipos "Muebles de baño" y "Grifería") y la
 * foto del producto elegido se coloca en la escena. Los presets de estancia
 * visibles se controlan desde /admin (pestaña Visualizer → visualizer.json).
 */

type RoomKind = 0 | 1 | 2; // índice en d.visualizer.rooms: baño / salón / cocina
type SlotKey = "vanity" | "toilet" | "shower";
/** Qué se está eligiendo en el selector: un hueco o el azulejo de una superficie. */
type PickTarget = SlotKey | "floor" | "wall";

/** ¿Se puede visualizar? (tiene formato tipo 60x120 y hay dónde verlo) */
export function canVisualize(p: CatalogProduct): boolean {
  if (!siteVisualizer.enabled) return false; // interruptor maestro del admin
  const anyRoom =
    siteVisualizer.rooms.bathroom ||
    siteVisualizer.rooms.living ||
    siteVisualizer.rooms.kitchen;
  const anyScene = siteVisualizerScenes.some((s) => s.active && s.photo);
  return (anyRoom || anyScene) && parseTileSize(p.size) !== null;
}

// ── Geometría del "estudio" (vista frontal tipo showroom) ────────────────────
// Bahía poco profunda: una banda de techo con focos arriba, dos paredes
// laterales estrechas (retornos de ~1 m) que enmarcan la pared central donde va
// el azulejo, y el suelo en fuga. Todo en %, así escala perfecto en móvil.
const PERSPECTIVE = 1300; // px de perspectiva (fuga del suelo)
const CEIL_H = 8; // % de alto: banda de techo
const WALL_H = 70; // % de alto: línea suelo-pared
const SIDE = 9; // % de ancho: cada pared lateral (retorno ~1 m)
const WALL_W = 100 - 2 * SIDE; // ancho útil de la pared central
const WALL_REGION_H = WALL_H - CEIL_H; // alto útil de la pared central

/**
 * Huecos interactivos del baño, en % SOBRE LA PARED CENTRAL (plano frontal →
 * texto nítido y clics fiables). Anclados a la línea del suelo (t + h = 100).
 */
const SLOTS: {
  key: SlotKey;
  /** Tipos de producto del catálogo que pueden ocupar el hueco. */
  types: string[];
  /** Rectángulo sobre la pared central: left/top/width/height en % de la pared. */
  wall: { l: number; t: number; w: number; h: number };
}[] = [
  { key: "vanity", types: ["Muebles de baño"], wall: { l: 4, t: 20, w: 32, h: 80 } },
  { key: "toilet", types: ["Muebles de baño", "Grifería"], wall: { l: 42, t: 54, w: 18, h: 46 } },
  { key: "shower", types: ["Grifería"], wall: { l: 70, t: 4, w: 28, h: 96 } },
];

/** % de la pared central → % de la escena (respeta el marco: SIDE y CEIL_H). */
function wallRectToScreen(r: { l: number; t: number; w: number; h: number }): React.CSSProperties {
  return {
    left: `${SIDE + (r.l * WALL_W) / 100}%`,
    top: `${CEIL_H + (r.t * WALL_REGION_H) / 100}%`,
    width: `${(r.w * WALL_W) / 100}%`,
    height: `${(r.h * WALL_REGION_H) / 100}%`,
  };
}

/** Siluetas de mobiliario (salón / cocina — el baño usa huecos interactivos). */
function FurnitureSilhouette({ kind }: { kind: RoomKind }) {
  const common = "absolute inset-x-0 bottom-0 h-[38%] text-charcoal/[0.22]";
  if (kind === 1) {
    // Salón: sofá + planta
    return (
      <svg viewBox="0 0 900 260" preserveAspectRatio="xMidYMax meet" className={common} aria-hidden>
        <path
          d="M170 250v-95a26 26 0 0 1 26-26h18v-38a24 24 0 0 1 24-24h240a24 24 0 0 1 24 24v38h18a26 26 0 0 1 26 26v95"
          fill="currentColor"
        />
        <rect x="180" y="238" width="360" height="14" rx="7" fill="currentColor" />
        <path
          d="M740 250c0-60-8-98-8-98s26 8 30 44c6-52 22-72 22-72s12 34 4 74c18-26 34-32 34-32s0 40-30 62l-6 22z"
          fill="currentColor"
        />
        <rect x="722" y="246" width="92" height="10" rx="5" fill="currentColor" />
      </svg>
    );
  }
  if (kind === 2) {
    // Cocina: isla + campana/estantes
    return (
      <svg viewBox="0 0 900 260" preserveAspectRatio="xMidYMax meet" className={common} aria-hidden>
        <rect x="150" y="120" width="330" height="130" rx="8" fill="currentColor" />
        <rect x="140" y="108" width="350" height="16" rx="8" fill="currentColor" />
        <rect x="640" y="0" width="150" height="44" rx="6" fill="none" stroke="currentColor" strokeWidth="7" />
        <path d="M672 44v36M756 44v36" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
        <rect x="620" y="188" width="190" height="62" rx="8" fill="currentColor" />
      </svg>
    );
  }
  return null;
}

export default function TileVisualizer({
  product,
  onClose,
}: {
  product: CatalogProduct | null;
  onClose: () => void;
}) {
  const { d, lang, pTitle, pType } = useI18n();
  const reduceMotion = useReducedMotion();

  // Azulejo por SUPERFICIE: el suelo arranca con el producto abierto; la pared
  // en yeso. Cada superficie tiene su propio selector (pueden ser distintos).
  const [floorTile, setFloorTile] = useState<CatalogProduct | null>(product);
  const [wallTile, setWallTile] = useState<CatalogProduct | null>(null);
  // Orientación del azulejo por superficie (vertical por defecto, u horizontal).
  const [floorLandscape, setFloorLandscape] = useState(false);
  const [wallLandscape, setWallLandscape] = useState(false);
  // Acabado de junta (color + grosor) y zoom del azulejo — comunes a la escena.
  const [groutIdx, setGroutIdx] = useState(0);
  const [groutWidth, setGroutWidth] = useState(2);
  const [tileZoom, setTileZoom] = useState(1); // 0.6–1.8× sobre la escala base

  // Presets de estancia visibles según la config del admin.
  const visibleRooms = useMemo(() => {
    const cfg = siteVisualizer.rooms;
    return ([0, 1, 2] as RoomKind[]).filter(
      (i) => [cfg.bathroom, cfg.living, cfg.kitchen][i],
    );
  }, []);
  const [roomKind, setRoomKind] = useState<RoomKind>(visibleRooms[0] ?? 0);

  // Escenas fotográficas activas (fotos reales con recorte definidas en /admin).
  const activeScenes = useMemo(
    () => siteVisualizerScenes.filter((s) => s.active && s.photo),
    [],
  );
  // Escena actual: slug de escena fotográfica o "studio" (escena sintética).
  const [scene, setScene] = useState<string>(
    () => activeScenes[0]?.slug ?? "studio",
  );

  // Selección de productos por hueco (solo baño) + selector abierto.
  const [placed, setPlaced] = useState<Partial<Record<SlotKey, CatalogProduct>>>({});
  const [picking, setPicking] = useState<PickTarget | null>(null);
  const pickingRef = useRef<PickTarget | null>(null);
  pickingRef.current = picking;

  // Al abrir con otro producto: el suelo pasa a ser ese producto y se limpia
  // el resto de la composición. También bloquea el scroll del fondo
  // (restaurando el valor previo: dentro de la ficha ya estaba bloqueado).
  useEffect(() => {
    if (!product) return;
    setFloorTile(product);
    setWallTile(null);
    setFloorLandscape(false);
    setWallLandscape(false);
    setGroutIdx(0);
    setGroutWidth(2);
    setTileZoom(1);
    setPlaced({});
    setPicking(null);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [product]);

  // Cerrar con Escape (el selector primero, luego el visualizador).
  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pickingRef.current) setPicking(null);
      else onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  const cm = product ? parseTileSize(product.size) : null;

  // El brillo del acabado del SUELO añade un reflejo suave.
  const glossy = useMemo(
    () =>
      !!floorTile &&
      /brillo|gloss|pulido|polished/i.test(`${floorTile.title} ${floorTile.finish}`),
    [floorTile],
  );

  if (!product || !cm || (visibleRooms.length === 0 && activeScenes.length === 0))
    return null;

  // Escena activa (o estudio sintético si scene === "studio" y hay presets).
  const currentScene =
    scene === "studio" && visibleRooms.length > 0
      ? null
      : (activeScenes.find((s) => s.slug === scene) ?? activeScenes[0] ?? null);
  const isStudio = !currentScene;
  // Superficies con selector visible (en escena de recorte, según sus huecos).
  const surfaces = (["floor", "wall"] as const).filter((surf) =>
    currentScene
      ? surf === "floor"
        ? currentScene.cutout.hasFloor
        : currentScene.cutout.hasWall
      : true,
  );

  const grout: Grout = {
    color: GROUT_PRESETS[groutIdx].color,
    width: groutWidth,
  };
  const floorCm = floorTile ? parseTileSize(floorTile.size) : null;
  const wallCm = wallTile ? parseTileSize(wallTile.size) : null;
  const floorBg =
    floorTile && floorCm
      ? tiledBackground(
          floorTile.image,
          floorCm,
          floorLandscape,
          DEFAULT_PX_PER_CM * tileZoom,
          grout,
        )
      : PLASTER;
  const wallBg =
    wallTile && wallCm
      ? tiledBackground(
          wallTile.image,
          wallCm,
          wallLandscape,
          DEFAULT_PX_PER_CM * tileZoom,
          grout,
        )
      : PLASTER;
  const isBathroom = roomKind === 0;

  const slotLabel = (k: SlotKey) => d.visualizer.slots[k];
  const isSurfacePick = picking === "floor" || picking === "wall";
  const pickerSlot =
    picking && !isSurfacePick
      ? SLOTS.find((s) => s.key === picking)!
      : null;
  // Selector: azulejos (con formato) para superficies; tipos del hueco si no.
  const pickerProducts = isSurfacePick
    ? catalogProducts.filter((p) => parseTileSize(p.size) !== null)
    : pickerSlot
      ? catalogProducts.filter((p) => pickerSlot.types.includes(p.brand))
      : [];
  const pickerTitle = isSurfacePick
    ? picking === "floor"
      ? d.visualizer.floor
      : d.visualizer.wall
    : pickerSlot
      ? slotLabel(pickerSlot.key)
      : "";
  const placedList = SLOTS.filter((s) => placed[s.key]);
  const selectionIds = Array.from(
    new Set(
      [floorTile?.id, wallTile?.id, ...placedList.map((s) => placed[s.key]!.id)].filter(
        (x): x is string => !!x,
      ),
    ),
  );

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={d.visualizer.title}
        >
          <div
            className="absolute inset-0 bg-charcoal/75 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-ivory shadow-card"
          >
            <div className="overflow-y-auto">
              {/* Cabecera */}
              <div className="flex items-start justify-between gap-4 px-5 pt-5 md:px-8 md:pt-6">
                <div>
                  <p className="eyebrow mb-1.5">{d.visualizer.title}</p>
                  <h3 className="font-display text-xl font-medium tracking-tight text-charcoal md:text-2xl">
                    {pTitle(product.title)}
                    <span className="ms-2 align-middle font-sans text-sm font-normal text-graphite">
                      {product.size}
                    </span>
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand text-charcoal transition-colors hover:bg-stone"
                >
                  ✕
                </button>
              </div>

              {/* Escena 3D (coordenadas físicas estables también en RTL) */}
              <div className="mt-4 px-4 md:mt-5 md:px-8" dir="ltr">
                <div className="relative w-full overflow-hidden rounded-2xl bg-charcoal/5">
                  {/* ── Modo foto: recorte real + azulejo que asoma ──────── */}
                  {currentScene && currentScene.photo && (
                    <CutoutScene
                      key={currentScene.slug}
                      photo={currentScene.photo}
                      cutout={currentScene.cutout}
                      floor={
                        currentScene.cutout.hasFloor && floorTile
                          ? { image: floorTile.image, size: floorTile.size }
                          : null
                      }
                      wall={
                        currentScene.cutout.hasWall && wallTile
                          ? { image: wallTile.image, size: wallTile.size }
                          : null
                      }
                      floorLandscape={floorLandscape}
                      wallLandscape={wallLandscape}
                      scaleFactor={tileZoom}
                      grout={grout}
                    />
                  )}

                  {/* ── Modo estudio (escena sintética) ─────────────────── */}
                  {isStudio && (
                  <div
                    className="relative h-[38vh] min-h-[270px] w-full sm:h-[46vh] sm:min-h-[300px]"
                    style={{
                      perspective: `${PERSPECTIVE}px`,
                      perspectiveOrigin: "50% 35%",
                    }}
                  >
                  <motion.div
                    key={`${floorTile?.id ?? "yeso"}-${wallTile?.id ?? "yeso"}-${roomKind}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="absolute inset-0"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    {/* ── Techo (banda con cove-light + focos empotrados) ─── */}
                    <div
                      className="absolute inset-x-0 top-0 overflow-hidden"
                      style={{
                        height: `${CEIL_H}%`,
                        background:
                          "linear-gradient(180deg, rgb(238 231 221) 0%, rgb(228 219 207) 60%, rgb(219 210 197) 100%)",
                      }}
                    >
                      {/* Sombra bajo el techo (profundidad) */}
                      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-charcoal/16 to-transparent" />
                      {/* Focos empotrados con halo cálido */}
                      <div className="absolute inset-0 flex items-center justify-center gap-[18%]">
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            className="h-1.5 w-9 rounded-full bg-[rgb(255_251_240)] shadow-[0_0_16px_7px_rgba(255,248,228,0.85)]"
                          />
                        ))}
                      </div>
                      {/* Línea de luz cove sobre la pared */}
                      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[rgba(255,250,235,0.9)] to-transparent" />
                    </div>

                    {/* ── Pared lateral izquierda (retorno ~1 m, luz clave) ─ */}
                    <div
                      className="absolute"
                      style={{
                        left: 0,
                        top: `${CEIL_H}%`,
                        width: `${SIDE}%`,
                        height: `${WALL_REGION_H}%`,
                        clipPath: "polygon(0 0, 100% 11%, 100% 89%, 0 100%)",
                        background:
                          "linear-gradient(90deg, rgb(249 244 236) 0%, rgb(226 217 205) 100%)",
                      }}
                    >
                      {/* Oclusión de esquina hacia la pared central */}
                      <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-charcoal/14 to-transparent" />
                    </div>
                    {/* ── Pared lateral derecha (retorno ~1 m, luz de relleno) */}
                    <div
                      className="absolute"
                      style={{
                        right: 0,
                        top: `${CEIL_H}%`,
                        width: `${SIDE}%`,
                        height: `${WALL_REGION_H}%`,
                        clipPath: "polygon(0 11%, 100% 0, 100% 100%, 0 89%)",
                        background:
                          "linear-gradient(90deg, rgb(210 201 188) 0%, rgb(230 222 210) 100%)",
                      }}
                    >
                      <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-charcoal/16 to-transparent" />
                    </div>

                    {/* ── Pared central (azulejo o yeso) ─────────────────── */}
                    <div
                      className="absolute overflow-hidden"
                      style={{
                        left: `${SIDE}%`,
                        top: `${CEIL_H}%`,
                        width: `${WALL_W}%`,
                        height: `${WALL_REGION_H}%`,
                        ...wallBg,
                      }}
                    >
                      {/* Foco de estudio cálido detrás del producto */}
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "radial-gradient(70% 65% at 50% 24%, rgba(255,252,244,0.34), transparent 72%)",
                        }}
                      />
                      {/* Caída de luz vertical (arriba luz, abajo sombra) */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/18 via-transparent to-charcoal/12" />
                      {/* Oclusión en las esquinas contra las paredes laterales */}
                      <div className="pointer-events-none absolute inset-y-0 left-0 w-[9%] bg-gradient-to-r from-charcoal/14 to-transparent" />
                      <div className="pointer-events-none absolute inset-y-0 right-0 w-[9%] bg-gradient-to-l from-charcoal/16 to-transparent" />
                      {/* Sombra de contacto sobre la línea del suelo */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[7%] bg-gradient-to-t from-charcoal/22 to-transparent" />
                      {/* Zócalo (solo con pared en yeso) */}
                      {!wallTile && (
                        <div
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3.4%]"
                          style={{
                            background:
                              "linear-gradient(180deg, rgb(236 229 218), rgb(224 216 204))",
                            boxShadow: "0 -1px 2px rgba(43,39,36,0.18)",
                          }}
                        />
                      )}
                      <FurnitureSilhouette kind={roomKind} />
                    </div>

                    {/* ── Suelo (en fuga hacia el espectador) ────────────── */}
                    <div
                      className="absolute inset-x-0 overflow-hidden"
                      style={{
                        top: `${WALL_H}%`,
                        height: "900px",
                        transformOrigin: "top center",
                        transform: "rotateX(90deg)",
                        ...floorBg,
                      }}
                    >
                      {/* Oclusión fuerte en la unión con la pared */}
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-[24%] bg-gradient-to-b from-charcoal/26 to-transparent" />
                      {/* Charco de luz cálido central (bajo los focos) */}
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "radial-gradient(45% 60% at 50% 12%, rgba(255,251,240,0.30), transparent 70%)",
                        }}
                      />
                      {/* Viñeteado lateral del suelo (profundidad) */}
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(90deg, rgba(43,39,36,0.16), transparent 22%, transparent 78%, rgba(43,39,36,0.16))",
                        }}
                      />
                      {glossy && floorTile && (
                        <div
                          className="pointer-events-none absolute inset-x-0 top-0 h-[65%]"
                          style={{
                            backgroundImage:
                              "linear-gradient(190deg, rgba(255,255,255,0.26) 0%, transparent 42%)",
                          }}
                        />
                      )}
                    </div>
                  </motion.div>

                  {/* Viñeteado fotográfico del conjunto (marco suave) */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(120% 90% at 50% 42%, transparent 62%, rgba(43,39,36,0.16) 100%)",
                    }}
                  />

                  {/* ── Huecos interactivos del baño ──────────────────────
                      Overlay 2D proyectado sobre la pared del fondo: texto
                      nítido y clics fiables, alineado con pared y suelo. */}
                  {isBathroom &&
                    SLOTS.map((slot) => {
                      const chosen = placed[slot.key];
                      return (
                        <div
                          key={slot.key}
                          className="absolute"
                          style={wallRectToScreen(slot.wall)}
                        >
                          <AnimatePresence mode="wait">
                            {chosen ? (
                              <motion.div
                                key={chosen.id}
                                initial={
                                  reduceMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: 18 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{
                                  type: "spring",
                                  stiffness: 240,
                                  damping: 24,
                                }}
                                className="group relative flex h-full w-full items-end justify-center"
                              >
                                {/* Producto OPACO (mantiene su color) + sombra
                                    difusa para asentarlo sin efecto plano. */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={encodeURI(chosen.image)}
                                  alt={pTitle(chosen.title)}
                                  className="max-h-full max-w-full object-contain object-bottom"
                                  style={{
                                    filter:
                                      "drop-shadow(0 8px 10px rgba(43,39,36,0.28)) drop-shadow(0 2px 3px rgba(43,39,36,0.22))",
                                  }}
                                />
                                {/* Sombra de contacto en la base */}
                                <span className="pointer-events-none absolute -bottom-1 left-1/2 h-2.5 w-[70%] -translate-x-1/2 rounded-[100%] bg-charcoal/30 blur-[5px]" />
                                {/* Reflejo del producto sobre el suelo */}
                                <span
                                  className="pointer-events-none absolute inset-x-0 top-full h-[24%] overflow-hidden opacity-20"
                                  style={{
                                    maskImage:
                                      "linear-gradient(to bottom, rgba(0,0,0,0.6), transparent 75%)",
                                    WebkitMaskImage:
                                      "linear-gradient(to bottom, rgba(0,0,0,0.6), transparent 75%)",
                                  }}
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={encodeURI(chosen.image)}
                                    alt=""
                                    className="mx-auto max-w-full -scale-y-100 object-contain"
                                  />
                                </span>
                                <span className="absolute bottom-2 left-1/2 max-w-[92%] -translate-x-1/2 truncate whitespace-nowrap rounded-full bg-charcoal/70 px-2.5 py-1 text-[11px] font-medium text-ivory backdrop-blur">
                                  {pTitle(chosen.title)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPlaced((p) => {
                                      const n = { ...p };
                                      delete n[slot.key];
                                      return n;
                                    })
                                  }
                                  aria-label={d.visualizer.remove}
                                  title={d.visualizer.remove}
                                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-charcoal/80 text-xs text-ivory opacity-0 shadow transition-opacity group-hover:opacity-100"
                                >
                                  ✕
                                </button>
                              </motion.div>
                            ) : (
                              <motion.button
                                key="empty"
                                type="button"
                                onClick={() => setPicking(slot.key)}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                aria-label={`${d.visualizer.addTo}: ${slotLabel(slot.key)}`}
                                className="group relative flex h-full w-full items-center justify-center"
                              >
                                {/* La zona solo se insinúa al pasar el cursor */}
                                <span className="absolute inset-0 rounded-t-xl border border-ivory/0 bg-ivory/0 transition-all duration-300 group-hover:border-ivory/80 group-hover:bg-ivory/20 group-hover:shadow-[inset_0_0_30px_rgba(255,255,255,0.25)]" />
                                <span className="relative flex flex-col items-center gap-1.5 sm:gap-2">
                                  <span className="relative flex h-8 w-8 items-center justify-center sm:h-9 sm:w-9">
                                    <span className="absolute inset-0 animate-[hotspot-ping_2.4s_ease-out_infinite] rounded-full bg-charcoal/40" />
                                    <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-charcoal/85 text-lg font-light text-ivory shadow-soft ring-2 ring-ivory/80 backdrop-blur transition-colors group-hover:bg-terracotta sm:h-9 sm:w-9">
                                      +
                                    </span>
                                  </span>
                                  <span className="whitespace-nowrap rounded-full bg-charcoal/55 px-2 py-0.5 text-[10px] font-medium text-ivory backdrop-blur sm:px-2.5 sm:py-1 sm:text-[11px]">
                                    {slotLabel(slot.key)}
                                  </span>
                                </span>
                              </motion.button>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                  )}

                  {/* ── Selector de producto (hoja inferior) ─────────────── */}
                  <AnimatePresence>
                    {picking && (
                      <>
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 z-10 bg-charcoal/45"
                          onClick={() => setPicking(null)}
                        />
                        <motion.div
                          dir="auto"
                          initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
                          animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
                          exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute inset-x-0 bottom-0 z-20 max-h-[78%] overflow-y-auto rounded-t-3xl bg-ivory p-5 shadow-card"
                        >
                          <div className="mb-4 flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-charcoal">
                              {d.visualizer.choosePrefix} · {pickerTitle}
                            </p>
                            <button
                              type="button"
                              onClick={() => setPicking(null)}
                              aria-label="✕"
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-charcoal transition-colors hover:bg-stone"
                            >
                              ✕
                            </button>
                          </div>

                          {pickerProducts.length === 0 ? (
                            <p className="py-8 text-center text-sm text-graphite">
                              {d.visualizer.emptyType}
                            </p>
                          ) : (
                            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                              {/* Opción "yeso" (sin azulejo) para la pared */}
                              {picking === "wall" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setWallTile(null);
                                    setPicking(null);
                                  }}
                                  className="group overflow-hidden rounded-xl border border-stone/70 bg-ivory text-start shadow-soft transition-all hover:-translate-y-0.5 hover:border-charcoal hover:shadow-card"
                                >
                                  <span
                                    className="block aspect-square w-full"
                                    style={PLASTER}
                                  />
                                  <span className="block px-2.5 py-2">
                                    <span className="block truncate text-xs font-semibold text-charcoal">
                                      {d.visualizer.plaster}
                                    </span>
                                    <span className="block truncate text-[11px] text-graphite">
                                      —
                                    </span>
                                  </span>
                                </button>
                              )}
                              {pickerProducts.map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    if (picking === "floor") setFloorTile(p);
                                    else if (picking === "wall") setWallTile(p);
                                    else if (pickerSlot)
                                      setPlaced((prev) => ({
                                        ...prev,
                                        [pickerSlot.key]: p,
                                      }));
                                    setPicking(null);
                                  }}
                                  className="group overflow-hidden rounded-xl border border-stone/70 bg-ivory text-start shadow-soft transition-all hover:-translate-y-0.5 hover:border-charcoal hover:shadow-card"
                                >
                                  <span className="block aspect-square w-full overflow-hidden bg-sand">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={encodeURI(p.image)}
                                      alt={pTitle(p.title)}
                                      loading="lazy"
                                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                  </span>
                                  <span className="block px-2.5 py-2">
                                    <span className="block truncate text-xs font-semibold text-charcoal">
                                      {pTitle(p.title)}
                                    </span>
                                    <span className="block truncate text-[11px] text-graphite">
                                      {pType(p.brand)}
                                      {p.size ? ` · ${p.size}` : ""}
                                    </span>
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Controles */}
              <div className="flex flex-col gap-3.5 px-4 py-4 md:gap-4 md:px-8 md:py-6">
                {/* Escenas: fotos reales (recorte) + estudio */}
                {activeScenes.length + (visibleRooms.length > 0 ? 1 : 0) > 1 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {activeScenes.map((s) => (
                      <button
                        key={s.slug}
                        type="button"
                        onClick={() => setScene(s.slug)}
                        aria-pressed={currentScene?.slug === s.slug}
                        className={`flex items-center gap-2 rounded-full border p-1 pe-3.5 text-xs font-medium transition-all ${
                          currentScene?.slug === s.slug
                            ? "border-charcoal bg-charcoal text-ivory shadow-soft"
                            : "border-stone bg-ivory text-charcoal hover:border-charcoal"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={encodeURI(s.photo!)}
                          alt=""
                          className="h-7 w-10 rounded-full object-cover"
                        />
                        {localize(s.title, lang)}
                      </button>
                    ))}
                    {visibleRooms.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setScene("studio")}
                        aria-pressed={isStudio}
                        className={`flex items-center gap-2 rounded-full border p-1 pe-3.5 text-xs font-medium transition-all ${
                          isStudio
                            ? "border-charcoal bg-charcoal text-ivory shadow-soft"
                            : "border-stone bg-ivory text-charcoal hover:border-charcoal"
                        }`}
                      >
                        <span
                          className="h-7 w-10 rounded-full border border-stone/60"
                          style={PLASTER}
                        />
                        {d.visualizer.studio}
                      </button>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Superficies: cada una con su propio azulejo */}
                  <div className="flex flex-wrap gap-2">
                    {surfaces.map((surf) => {
                      const tile = surf === "floor" ? floorTile : wallTile;
                      const landscape =
                        surf === "floor" ? floorLandscape : wallLandscape;
                      const setLandscape =
                        surf === "floor" ? setFloorLandscape : setWallLandscape;
                      const label =
                        surf === "floor" ? d.visualizer.floor : d.visualizer.wall;
                      return (
                        <div key={surf} className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPicking(surf)}
                            className="group flex items-center gap-2.5 rounded-full border border-stone bg-ivory py-1.5 pe-4 ps-1.5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-charcoal"
                          >
                            {tile ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={encodeURI(tile.image)}
                                alt=""
                                className="h-8 w-8 rounded-full border border-stone/60 object-cover"
                              />
                            ) : (
                              <span
                                className="h-8 w-8 rounded-full border border-stone/60"
                                style={PLASTER}
                              />
                            )}
                            <span className="text-start">
                              <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-graphite">
                                {label}
                              </span>
                              <span className="block text-sm font-medium leading-tight text-charcoal">
                                {tile
                                  ? `${pTitle(tile.title)} · ${tile.size}`
                                  : d.visualizer.plaster}
                              </span>
                            </span>
                            <span className="ms-1 text-graphite transition-transform group-hover:translate-y-0.5">
                              ▾
                            </span>
                          </button>
                          {/* Orientación del azulejo: vertical ⇄ horizontal */}
                          {tile && (
                            <button
                              type="button"
                              onClick={() => setLandscape((v) => !v)}
                              aria-pressed={landscape}
                              title={
                                landscape
                                  ? d.visualizer.horizontal
                                  : d.visualizer.vertical
                              }
                              aria-label={
                                landscape
                                  ? d.visualizer.horizontal
                                  : d.visualizer.vertical
                              }
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-soft transition-colors ${
                                landscape
                                  ? "border-charcoal bg-charcoal text-ivory"
                                  : "border-stone bg-ivory text-charcoal hover:border-charcoal"
                              }`}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                className={`h-4 w-4 transition-transform ${landscape ? "rotate-90" : ""}`}
                                aria-hidden
                              >
                                <rect x="8" y="3" width="8" height="18" rx="1.5" />
                              </svg>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {/* Ambiente (solo estudio y si hay más de un preset activo) */}
                  {isStudio && visibleRooms.length > 1 && (
                    <div className="flex gap-1.5 rounded-full bg-sand p-1">
                      {visibleRooms.map((i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setRoomKind(i)}
                          aria-pressed={roomKind === i}
                          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                            roomKind === i
                              ? "bg-charcoal text-ivory"
                              : "text-graphite hover:text-charcoal"
                          }`}
                        >
                          {d.visualizer.rooms[i]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Acabado: escala del azulejo + junta (color y grosor) */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-stone/60 bg-sand/40 px-4 py-3">
                  {/* Escala */}
                  <label className="flex min-w-[190px] flex-1 items-center gap-3 text-xs font-medium text-graphite">
                    <span className="uppercase tracking-[0.14em]">
                      {d.visualizer.scale}
                    </span>
                    <input
                      type="range"
                      min={0.6}
                      max={1.8}
                      step={0.05}
                      value={tileZoom}
                      onChange={(e) => setTileZoom(Number(e.target.value))}
                      className="h-1 flex-1 accent-terracotta"
                      aria-label={d.visualizer.scale}
                    />
                    <span className="w-9 text-end tabular-nums text-charcoal">
                      {Math.round(tileZoom * 100)}%
                    </span>
                  </label>

                  {/* Junta: color */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium uppercase tracking-[0.14em] text-graphite">
                      {d.visualizer.grout}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {GROUT_PRESETS.map((g, i) => (
                        <button
                          key={g.key}
                          type="button"
                          onClick={() => setGroutIdx(i)}
                          aria-pressed={groutIdx === i}
                          title={g.label}
                          aria-label={g.label}
                          className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 ${
                            groutIdx === i
                              ? "border-charcoal ring-2 ring-charcoal ring-offset-1 ring-offset-sand"
                              : "border-stone/70"
                          }`}
                          style={{ backgroundColor: `rgb(${g.color})` }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Junta: grosor */}
                  <label className="flex min-w-[150px] items-center gap-3 text-xs font-medium text-graphite">
                    <span className="uppercase tracking-[0.14em]">
                      {d.visualizer.groutWidth}
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={6}
                      step={0.5}
                      value={groutWidth}
                      onChange={(e) => setGroutWidth(Number(e.target.value))}
                      className="h-1 w-24 accent-terracotta"
                      aria-label={d.visualizer.groutWidth}
                    />
                    <span className="w-10 text-end tabular-nums text-charcoal">
                      {groutWidth.toFixed(1)}mm
                    </span>
                  </label>
                </div>

                {/* Resumen de productos colocados (solo estudio) */}
                {isStudio && isBathroom && placedList.length > 0 && (
                  <div className="rounded-2xl border border-stone/60 bg-sand/50 p-4">
                    <p className="mb-2.5 text-xs font-medium uppercase tracking-[0.16em] text-graphite">
                      {d.visualizer.selectedTitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {placedList.map((s) => (
                        <span
                          key={s.key}
                          className="inline-flex items-center gap-2 rounded-full bg-ivory px-3 py-1.5 text-xs font-medium text-charcoal shadow-soft"
                        >
                          {slotLabel(s.key)}: {pTitle(placed[s.key]!.title)}
                          <button
                            type="button"
                            onClick={() =>
                              setPlaced((p) => {
                                const n = { ...p };
                                delete n[s.key];
                                return n;
                              })
                            }
                            aria-label={d.visualizer.remove}
                            className="text-graphite transition-colors hover:text-terracotta"
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                      <a
                        href={`/catalogo?ids=${selectionIds
                          .map(encodeURIComponent)
                          .join(",")}`}
                        onClick={onClose}
                        className="ms-auto text-xs font-semibold text-terracotta underline-offset-2 hover:underline"
                      >
                        {d.visualizer.viewSelection} →
                      </a>
                    </div>
                  </div>
                )}

                <p className="text-xs text-graphite/80">
                  {d.visualizer.disclaimer}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
