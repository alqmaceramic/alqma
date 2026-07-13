/**
 * Fachada tipada del catálogo generado desde carpetas.
 *
 * La DATA proviene de `src/generated/catalog.ts` (generado por
 * `scripts/generate-catalog.ts` al escanear /public/catalog). Aquí solo añadimos
 * tipos y utilidades (filtros, búsqueda, emparejado). NO edites el archivo
 * generado a mano: cambia las carpetas y ejecuta `npm run generate:catalog`.
 */

import {
  catalogProducts as _products,
  roomPhotos as _rooms,
  siteBrands as _brands,
  siteCategories as _categories,
  siteTypes as _types,
  siteFinishes as _finishes,
  siteFilterLayout as _filterLayout,
  siteVisualizer as _visualizer,
  siteVisualizerScenes as _visualizerScenes,
} from "@/src/generated/catalog";
import type { Lang } from "@/lib/i18n";
import type { CSSProperties } from "react";

export interface CatalogProduct {
  id: string;
  brand: string;
  brandSlug: string;
  title: string;
  productSlug: string;
  collection: string;
  category: string;
  finish: string;
  size: string;
  image: string;
  images: string[];
  alt: string;
}

export interface UsedTile {
  brand: string;
  product: string;
  size: string;
  brandSlug: string;
  productSlug: string;
  /** id del producto del catálogo si existe; null si no se encontró. */
  matchedProductId: string | null;
}

/** Encuadre por imagen: punto focal (x,y en %) + zoom (escala ≥ 1). */
export interface ImageCrop {
  x: number;
  y: number;
  zoom: number;
}

/** Tour virtual 3D/360º del ambiente (embebido de Panoee). */
export interface Tour3D {
  /** Si se muestra el botón "3D" y la página /3d del ambiente. */
  enabled: boolean;
  /** Código embed pegado (iframe de Panoee) o URL del tour. */
  embed: string;
}

export interface RoomPhoto {
  id: string;
  /** Texto traducible: cadena o {en,es,ar}. Usar `localize()` al mostrar. */
  title: Localized;
  slug: string;
  description: Localized;
  /** Categorías (etiquetas) a las que pertenece el ambiente. */
  categories: string[];
  images: string[];
  /** Encuadre/zoom por imagen (clave = nombre de archivo). Opcional. */
  imageSettings?: Record<string, ImageCrop>;
  /** Tour 3D/360º opcional (Panoee). */
  tour3d?: Tour3D;
  /** Panorámicas 360º propias (equirectangulares, subcarpeta `pano/`). */
  panoramas?: string[];
  usedTiles: UsedTile[];
  hasUsedTilesFile: boolean;
}

/** Extrae la URL del visor: el `src` del iframe pegado, o la propia URL si se
 *  pegó solo el enlace. Devuelve null si no hay una URL http(s) válida. */
export function tourSrc(embed: string | undefined | null): string | null {
  if (!embed) return null;
  const m = embed.match(/src\s*=\s*["']([^"']+)["']/i);
  const url = m ? m[1] : embed.trim();
  return /^https?:\/\//i.test(url) ? url : null;
}

/**
 * Modo de tour del ambiente: visor 360º PROPIO si hay panorámicas subidas
 * (prioridad), embed de Panoee si no, o null si no hay tour.
 */
export function roomTourMode(room: RoomPhoto): "pano" | "embed" | null {
  if (room.panoramas && room.panoramas.length > 0) return "pano";
  if (room.tour3d?.enabled && tourSrc(room.tour3d.embed)) return "embed";
  return null;
}

/** ¿El ambiente tiene un tour 3D activo (propio o embebido)? */
export function roomHasTour(room: RoomPhoto): boolean {
  return roomTourMode(room) !== null;
}

const DEFAULT_CROP: ImageCrop = { x: 50, y: 50, zoom: 1 };

/** Devuelve el encuadre guardado para una imagen del ambiente (o el de por defecto). */
export function roomImageCrop(room: RoomPhoto, imageUrl: string): ImageCrop {
  const name = decodeURIComponent(imageUrl.split("/").pop() ?? imageUrl);
  const s = room.imageSettings?.[name];
  if (!s) return DEFAULT_CROP;
  return {
    x: typeof s.x === "number" ? s.x : 50,
    y: typeof s.y === "number" ? s.y : 50,
    zoom: typeof s.zoom === "number" ? s.zoom : 1,
  };
}

/** Estilo CSS (object-position + scale) para aplicar el encuadre a un <img object-cover>. */
export function roomImageStyle(room: RoomPhoto, imageUrl: string): CSSProperties {
  return cropToStyle(roomImageCrop(room, imageUrl));
}

/** Convierte un encuadre en estilo inline. Mismo cálculo en sitio y en el admin (WYSIWYG). */
export function cropToStyle(c: ImageCrop): CSSProperties {
  return {
    objectPosition: `${c.x}% ${c.y}%`,
    transform: `scale(${c.zoom})`,
    transformOrigin: `${c.x}% ${c.y}%`,
  };
}

export const catalogProducts: CatalogProduct[] = _products as CatalogProduct[];
export const roomPhotos: RoomPhoto[] = _rooms as RoomPhoto[];

// ── Pestañas Marcas y Categorías (también basadas en carpetas) ───────────────
/** Texto que puede ser una cadena simple o estar traducido por idioma. */
export type Localized = string | Partial<Record<Lang, string>> | null;

export interface SiteBrand {
  name: string;
  slug: string;
  image: string | null;
  category: Localized;
  description: Localized;
  /** Enlace al hacer clic (p. ej. "/marcas/new-tiles"); si no, se filtra la galería. */
  url: string | null;
  /** "active" | "pending" (pendiente de confirmar). */
  status: string;
  /** Visible en el sitio (false = oculta). */
  active: boolean;
  order: number;
}

export interface SiteCategory {
  /** Nombre de la carpeta (slug/ruta). */
  title: string;
  /** Título traducible opcional desde info.json; si falta, se usa `title`. */
  titleLocalized: Localized;
  slug: string;
  image: string | null;
  description: Localized;
  /** Visible en el sitio (false = oculta). */
  active: boolean;
  order: number;
}

export interface SiteType {
  name: string;
  slug: string;
  active: boolean;
  order: number;
  count: number;
}

export const siteBrands: SiteBrand[] = _brands as SiteBrand[];
export const siteCategories: SiteCategory[] = _categories as SiteCategory[];
export const siteTypes: SiteType[] = _types as SiteType[];

export interface SiteFinish {
  name: string;
  active: boolean;
  order: number;
}
export const siteFinishes: SiteFinish[] = _finishes as SiteFinish[];

/** Índice de orden de cada acabado, para ordenar los chips del filtro. */
export const finishOrderIndex = (): Map<string, number> =>
  new Map(siteFinishes.map((f, i) => [f.name, i]));

export interface SiteFilterRow {
  key: string;
  active: boolean;
  order: number;
}
export const siteFilterLayout = _filterLayout as {
  gallery: SiteFilterRow[];
  catalogue: SiteFilterRow[];
};

/** Claves de filtro activas, en orden, para una sección ("gallery"|"catalogue"). */
export const activeFilterKeys = (scope: "gallery" | "catalogue"): string[] =>
  siteFilterLayout[scope].filter((r) => r.active).map((r) => r.key);

/** Config del visualizador de ambientes (presets de estancia activos). */
export interface VisualizerConfig {
  /** Interruptor maestro: si es false, el visualizador se oculta del sitio. */
  enabled: boolean;
  rooms: { bathroom: boolean; living: boolean; kitchen: boolean };
}
export const siteVisualizer = _visualizer as VisualizerConfig;

/**
 * Escena de RECORTE: una foto real de un ambiente con las zonas de azulejo
 * borradas a transparencia (PNG). El azulejo se dibuja DEBAJO de la foto y
 * asoma por los huecos. `floorLine` separa pared (arriba) de suelo (abajo);
 * el suelo se inclina `floorTilt` grados para ganar perspectiva. Se ajusta
 * todo en /admin → Visualizer (WYSIWYG).
 */
export interface VisualizerCutout {
  /** Línea suelo–pared en % de alto de la foto (0 = arriba, 100 = abajo). */
  floorLine: number;
  /** Inclinación del plano de suelo en grados (0 = plano, ~60 = en fuga). */
  floorTilt: number;
  /** Escala del patrón de suelo (px por cm). */
  floorScale: number;
  /** Escala del patrón de pared (px por cm). */
  wallScale: number;
  floorLandscape: boolean;
  wallLandscape: boolean;
  /** La foto tiene huecos de suelo / de pared (controla los selectores). */
  hasFloor: boolean;
  hasWall: boolean;
}

export interface VisualizerScene {
  folder: string;
  slug: string;
  title: Localized;
  order: number;
  active: boolean;
  /** Foto PNG con transparencia en las zonas de azulejo. */
  photo: string | null;
  cutout: VisualizerCutout;
}

export const siteVisualizerScenes = _visualizerScenes as VisualizerScene[];

/** Tipos activos con productos, en orden — para el filtro "Tipo" del catálogo. */
export const activeCatalogTypes = (): string[] =>
  siteTypes.filter((t) => t.active && t.count > 0).map((t) => t.name);

/** Conjunto de acabados ocultos (active=false) para excluirlos del filtro. */
export const hiddenFinishes = (): Set<string> =>
  new Set(siteFinishes.filter((f) => !f.active).map((f) => f.name));

/**
 * Devuelve el texto en el idioma actual. El contenido se introduce en inglés y
 * se traduce después; por eso el respaldo es: idioma pedido → inglés → español →
 * árabe → primer valor no vacío. Las cadenas vacías se tratan como ausentes.
 */
export const localize = (value: Localized, lang: Lang): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  const nonEmpty = (v: string | undefined): v is string => !!v && v.trim() !== "";
  for (const key of [lang, "en", "es", "ar"] as Lang[]) {
    const v = value[key];
    if (nonEmpty(v)) return v;
  }
  return Object.values(value).find(nonEmpty) ?? "";
};

export const siteBrandBySlug = (slug: string): SiteBrand | undefined =>
  siteBrands.find((b) => b.slug === slug);

// ── Utilidades ───────────────────────────────────────────────────────────────
const uniq = (arr: string[]) => Array.from(new Set(arr.filter(Boolean)));

/** Ordena tamaños numéricamente (60x120, 100x100, …). */
const sizeSort = (a: string, b: string) => {
  const parse = (s: string) => s.split("x").map((n) => parseFloat(n) || 0);
  const [aw, ah] = parse(a);
  const [bw, bh] = parse(b);
  return aw - bw || ah - bh;
};

export const catalogBrands = (): string[] =>
  uniq(catalogProducts.map((p) => p.brand)).sort((a, b) => a.localeCompare(b));

export const catalogCollections = (): string[] =>
  uniq(catalogProducts.map((p) => p.collection)).sort((a, b) =>
    a.localeCompare(b),
  );

export const catalogFinishes = (): string[] =>
  uniq(catalogProducts.map((p) => p.finish));

export const catalogSizes = (): string[] =>
  uniq(catalogProducts.map((p) => p.size)).sort(sizeSort);

export const productsByBrandSlug = (brandSlug: string): CatalogProduct[] =>
  catalogProducts.filter((p) => p.brandSlug === brandSlug);

export const collectionsByBrandSlug = (brandSlug: string): string[] =>
  uniq(productsByBrandSlug(brandSlug).map((p) => p.collection));

export const sizesByBrandSlug = (brandSlug: string): string[] =>
  uniq(productsByBrandSlug(brandSlug).map((p) => p.size)).sort(sizeSort);

export const finishesByBrandSlug = (brandSlug: string): string[] =>
  uniq(productsByBrandSlug(brandSlug).map((p) => p.finish));

export const productById = (id: string): CatalogProduct | undefined =>
  catalogProducts.find((p) => p.id === id);

/** Busca en marca, producto, colección, acabado y tamaño. */
export const matchesSearch = (p: CatalogProduct, query: string): boolean => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [p.brand, p.title, p.collection, p.finish, p.size]
    .join(" ")
    .toLowerCase()
    .includes(q);
};

// ── Facetas para los filtros de Ambientes ────────────────────────────────────
/** Marca / colección / acabado usados en los ambientes (para filtros). */
export const roomFacets = () => {
  const brands = new Set<string>();
  const products = new Set<string>();
  const collections = new Set<string>();
  const finishes = new Set<string>();
  for (const room of roomPhotos) {
    for (const t of room.usedTiles) {
      brands.add(t.brand);
      products.add(t.product);
      const matched = t.matchedProductId
        ? productById(t.matchedProductId)
        : undefined;
      if (matched) {
        collections.add(matched.collection);
        finishes.add(matched.finish);
      }
    }
  }
  return {
    brands: Array.from(brands).sort(),
    products: Array.from(products).sort(),
    collections: Array.from(collections).sort(),
    finishes: Array.from(finishes),
  };
};

/**
 * Categorías (etiquetas) usadas en los ambientes, en el orden de las categorías.
 * Se omiten las categorías ocultas (active=false) para que "Ocultar" en el panel
 * también las quite del filtro de la galería. Una etiqueta sin carpeta de
 * categoría (no está en siteCategories) se mantiene visible.
 */
export const roomCategories = (): string[] => {
  const orderOf = new Map(siteCategories.map((c) => [c.title, c.order ?? 999]));
  const hidden = new Set(
    siteCategories.filter((c) => !c.active).map((c) => c.title),
  );
  return uniq(roomPhotos.flatMap((r) => r.categories))
    .filter((c) => !hidden.has(c))
    .sort(
      (a, b) =>
        (orderOf.get(a) ?? 999) - (orderOf.get(b) ?? 999) ||
        a.localeCompare(b, "es"),
    );
};
