/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  Admin store (LOCAL only) — lee y escribe directamente en /public/catalog.
 *  Solo debe importarse desde rutas de servidor (app/api/admin/*). Los
 *  componentes cliente solo importan sus TIPOS con `import type`.
 *  Es la capa de servidor del panel /admin: las CARPETAS siguen siendo la fuente
 *  de verdad; aquí solo añadimos lectura enriquecida y escritura segura, además
 *  de regenerar el manifest y publicar (git) tras los cambios.
 *
 *  Pensado para ejecutarse en local (`npm run dev`). Las rutas de API que lo usan
 *  devuelven 403 en producción.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { existsSync, promises as fs } from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

// ── Resolución robusta de rutas ──────────────────────────────────────────────
// El dev server puede arrancarse con cwd = raíz del proyecto o con cwd = carpeta
// padre (p. ej. `npm --prefix ceramica-premium run dev`). Probamos candidatos.
function resolveCatalogDir(): string {
  const candidates = [
    path.join(process.cwd(), "public", "catalog"),
    path.join(process.cwd(), "ceramica-premium", "public", "catalog"),
  ];
  for (const c of candidates) if (existsSync(c)) return c;
  return candidates[0];
}

export const CATALOG_DIR = resolveCatalogDir();
export const PROJECT_ROOT = path.resolve(CATALOG_DIR, "..", "..");
const ACTIVE_DIR = path.join(CATALOG_DIR, "active-products");
const ROOMS_DIR = path.join(CATALOG_DIR, "room-photos");
const CATEGORIES_DIR = path.join(CATALOG_DIR, "categories");

// ── Stock interno PRIVADO ─────────────────────────────────────────────────────
// Mapa { "tipo::nombre" → {reference,quantity,supplier,price} } guardado FUERA de
// /public, así que NUNCA se sirve en la web ni entra en el manifest. Solo se ve
// en el panel /admin.
const STOCK_FILE = path.join(PROJECT_ROOT, "private", "stock.json");
const SUPPLIERS_FILE = path.join(PROJECT_ROOT, "private", "suppliers.json");
// Tema de color activo del sitio (estacional). Se publica con la web.
const THEME_FILE = path.join(PROJECT_ROOT, "data", "theme.json");
// Clave por VARIANTE (tipo + nombre + tamaño): cada tamaño tiene su propia
// referencia, cantidad y precio.
const stockKey = (type: string, name: string, size: string) =>
  `${slugify(type)}::${slugify(name)}::${slugify(size)}`;
const modelPrefix = (type: string, name: string) =>
  `${slugify(type)}::${slugify(name)}::`;

const IMAGE_EXT = new Set([".webp", ".jpg", ".jpeg", ".png", ".avif", ".svg"]);

// ── Utilidades (espejo del generador, para que los slugs coincidan) ──────────
export const slugify = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const normalizeSize = (raw: string): string =>
  raw.trim().replace(/\s+/g, "").replace(/[*X×]/g, "x");

/** Acabado inferido del nombre de colección (espejo de generate-catalog.ts). */
const inferFinish = (collection: string): string => {
  const c = collection.toLowerCase();
  if (["calacatta", "marmi", "nino"].includes(c)) return "Mármol";
  if (c === "concrete") return "Cemento";
  if (["carcassone", "coliseum", "etna"].includes(c)) return "Piedra";
  if (["dinamarca", "noruega"].includes(c)) return "Madera";
  if (c === "kuta") return "Color / Exterior";
  return "General";
};

const isImage = (f: string) => IMAGE_EXT.has(path.extname(f).toLowerCase());

async function readDirs(dir: string): Promise<string[]> {
  try {
    const e = await fs.readdir(dir, { withFileTypes: true });
    return e
      .filter((x) => x.isDirectory())
      .map((x) => x.name)
      .sort((a, b) => a.localeCompare(b, "es"));
  } catch {
    return [];
  }
}
async function readFiles(dir: string): Promise<string[]> {
  try {
    const e = await fs.readdir(dir, { withFileTypes: true });
    return e
      .filter((x) => x.isFile())
      .map((x) => x.name)
      .sort((a, b) => a.localeCompare(b, "es"));
  } catch {
    return [];
  }
}
async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return null;
  }
}

// ── Seguridad de rutas: nunca escribir fuera de /public/catalog ──────────────
function safeJoin(...segs: string[]): string {
  const target = path.resolve(CATALOG_DIR, ...segs);
  const rel = path.relative(CATALOG_DIR, target);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error("Ruta fuera del catálogo");
  }
  return target;
}

/** Sanea un nombre de archivo conservando la extensión de imagen. */
function safeFileName(name: string): string {
  const ext = path.extname(name).toLowerCase();
  const base = slugify(path.basename(name, ext)) || "imagen";
  const finalExt = IMAGE_EXT.has(ext) ? ext : ".webp";
  return `${base}${finalExt}`;
}

/** Convierte una URL pública (/catalog/...) a ruta absoluta dentro del catálogo. */
function urlToPath(url: string): string {
  const rel = decodeURI(url).replace(/^\/catalog\//, "");
  return safeJoin(rel);
}

// ── Tipos del estado del admin ───────────────────────────────────────────────
/** Texto traducible: cadena (heredado) o {en,es,ar}. */
export type Localized =
  | string
  | { en?: string; es?: string; ar?: string }
  | null;

export type AdminUsedTile = {
  brand: string;
  product: string;
  size: string;
  matched: boolean;
};
export type ImageCrop = { x: number; y: number; zoom: number };
export type Tour3D = { enabled: boolean; embed: string };

export type AdminRoom = {
  folder: string;
  slug: string;
  title: Localized;
  description: Localized;
  categories: string[];
  images: string[];
  /** Encuadre/zoom por imagen (clave = nombre de archivo). */
  imageSettings: Record<string, ImageCrop>;
  /** Tour 3D/360º opcional (Panoee). */
  tour3d: Tour3D | null;
  /** Panorámicas 360º propias (subcarpeta `pano/`) → visor propio. */
  panoramas: string[];
  usedTiles: AdminUsedTile[];
  hasUsedTilesFile: boolean;
};
export type AdminProduct = {
  id: string;
  type: string;
  name: string;
  size: string;
  image: string | null;
  /** Acabado fijado por producto (info.json); "" = automático. */
  finishOverride: string;
  /** Datos PRIVADOS de stock (no se publican en la web). */
  reference: string;
  /** Por proveedor (id → {quantity, price, code}); `code` = su SKU para el producto. */
  bySupplier: Record<string, { quantity: number | null; price: string; code: string }>;
  /** Suma de cantidades de todos los proveedores de este modelo. */
  totalQuantity: number;
};

/** Stock de un proveedor concreto: cantidad, precio y SU código de producto. */
export type SupplierStock = { quantity?: number; price?: string; code?: string };
/** Entrada privada de stock por modelo (tipo + nombre). */
export type StockEntry = {
  reference?: string;
  /** id de proveedor → {quantity, price}. */
  suppliers?: Record<string, SupplierStock>;
};
/** Proveedor: `id` es el sufijo/código corto (p. ej. "NT"); `name` el completo. */
export type Supplier = { id: string; name: string };
export type AdminCategory = {
  folder: string;
  title: Localized;
  description: Localized;
  active: boolean;
  order: number;
  image: string | null;
  /** Nº de ambientes etiquetados con esta categoría (0 = no sale en el filtro). */
  roomCount: number;
};
/** Etiqueta usada por ambientes pero sin carpeta de categoría (huérfana). */
export type OrphanCategoryTag = { name: string; roomCount: number };
export type AdminBrand = {
  folder: string;
  container: string;
  category: Localized;
  description: Localized;
  url: string;
  status: string;
  active: boolean;
  order: number;
  image: string | null;
};
export type AdminFilterType = {
  name: string;
  active: boolean;
  order: number;
  count: number;
};
export type AdminFinish = { name: string; active: boolean; order: number };
export type AdminFilterRow = {
  key: string;
  label: string;
  active: boolean;
  order: number;
};
export type FiltersConfig = {
  types?: Record<string, { active?: boolean; order?: number }>;
  finishes?: { name: string; active?: boolean; order?: number }[];
  filterRows?: Record<string, Record<string, { active?: boolean; order?: number }>>;
};
export type AdminState = {
  rooms: AdminRoom[];
  products: AdminProduct[];
  types: string[];
  filterTypes: AdminFilterType[];
  finishes: AdminFinish[];
  filterLayout: { gallery: AdminFilterRow[]; catalogue: AdminFilterRow[] };
  categories: AdminCategory[];
  /** Etiquetas de categoría usadas por ambientes sin carpeta propia. */
  orphanCategoryTags: OrphanCategoryTag[];
  brands: AdminBrand[];
  brandsContainer: string;
  /** Lista privada de proveedores (para el dropdown del Stock). */
  suppliers: Supplier[];
  /** Tema de color activo del sitio (id de lib/themes). */
  activeTheme: string;
  /** Presets de estancia activos en el visualizador de ambientes. */
  visualizerRooms: VisualizerRooms;
  /** Plantillas fotográficas del visualizador (fotos + zonas de azulejo). */
  templates: AdminTemplate[];
};

export type VisualizerRooms = {
  /** Interruptor maestro: oculta TODO el visualizador de ambientes del sitio. */
  enabled: boolean;
  bathroom: boolean;
  living: boolean;
  kitchen: boolean;
};

/** Config de recorte de una escena fotográfica del visualizador. La foto tiene
 *  las zonas de azulejo borradas a transparencia; el azulejo asoma por debajo. */
export type AdminCutout = {
  /** Línea suelo–pared en % de alto de la foto. */
  floorLine: number;
  /** Inclinación del plano de suelo (grados). */
  floorTilt: number;
  floorScale: number;
  wallScale: number;
  floorLandscape: boolean;
  wallLandscape: boolean;
  hasFloor: boolean;
  hasWall: boolean;
};

export type AdminTemplate = {
  folder: string;
  slug: string;
  title: Localized;
  order: number;
  active: boolean;
  photo: string | null;
  cutout: AdminCutout;
};

const GALLERY_FILTER_DEFS = [
  { key: "category", label: "Category" },
  { key: "product", label: "Product used" },
];
const CATALOGUE_FILTER_DEFS = [
  { key: "type", label: "Type" },
  { key: "collection", label: "Collection" },
  { key: "finish", label: "Finish" },
  { key: "size", label: "Size" },
];

async function detectBrandsContainer(): Promise<string> {
  for (const name of ["brands", "types"]) {
    if ((await readDirs(path.join(CATALOG_DIR, name))).length > 0) return name;
  }
  return "brands";
}

// ── Proveedores privados (lista editable) ────────────────────────────────────
export async function readSuppliers(): Promise<Supplier[]> {
  const raw = (await readJson<unknown>(SUPPLIERS_FILE)) ?? [];
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s): s is Supplier => !!s && typeof s.id === "string")
    .map((s) => ({ id: s.id, name: typeof s.name === "string" ? s.name : s.id }));
}
async function writeSuppliers(list: Supplier[]): Promise<void> {
  await fs.mkdir(path.dirname(SUPPLIERS_FILE), { recursive: true });
  await fs.writeFile(SUPPLIERS_FILE, JSON.stringify(list, null, 2) + "\n", "utf8");
}
/** Crea o renombra un proveedor (clave = id/sufijo, en mayúsculas). */
export async function upsertSupplier(id: string, name: string): Promise<void> {
  const code = id.trim().toUpperCase();
  if (!code) throw new Error("El código del proveedor no puede estar vacío.");
  const list = await readSuppliers();
  const i = list.findIndex((s) => s.id === code);
  if (i >= 0) list[i] = { id: code, name: name.trim() || code };
  else list.push({ id: code, name: name.trim() || code });
  await writeSuppliers(list);
}
/** Elimina un proveedor y su stock asociado en todos los modelos. */
export async function deleteSupplier(id: string): Promise<void> {
  const code = id.trim().toUpperCase();
  await writeSuppliers((await readSuppliers()).filter((s) => s.id !== code));
  const stock = await readStock();
  let changed = false;
  for (const [k, entry] of Object.entries(stock)) {
    if (entry.suppliers && entry.suppliers[code]) {
      delete entry.suppliers[code];
      changed = true;
    }
    if (entry.suppliers && Object.keys(entry.suppliers).length === 0) {
      delete entry.suppliers;
      changed = true;
    }
    if (Object.keys(entry).length === 0) {
      delete stock[k];
      changed = true;
    }
  }
  if (changed) await writeStock(stock);
}

// ── Stock privado: lectura / escritura ───────────────────────────────────────
export async function readStock(): Promise<Record<string, StockEntry>> {
  const raw = (await readJson<Record<string, unknown>>(STOCK_FILE)) ?? {};
  const out: Record<string, StockEntry> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string") {
      out[k] = { reference: v }; // formato muy antiguo (solo referencia)
    } else if (v && typeof v === "object") {
      out[k] = v as StockEntry;
    }
  }
  return out;
}
async function writeStock(map: Record<string, StockEntry>): Promise<void> {
  await fs.mkdir(path.dirname(STOCK_FILE), { recursive: true });
  await fs.writeFile(STOCK_FILE, JSON.stringify(map, null, 2) + "\n", "utf8");
}
/** Actualiza el stock de una VARIANTE (tipo+nombre+tamaño). `suppliers`, si
 *  viene, reemplaza el mapa. */
export async function setStock(
  type: string,
  name: string,
  size: string,
  patch: { reference?: string; suppliers?: Record<string, SupplierStock> },
): Promise<void> {
  const map = await readStock();
  const key = stockKey(type, name, size);
  const entry: StockEntry = { ...map[key] };
  if ("reference" in patch) {
    const r = (patch.reference ?? "").trim();
    if (r) entry.reference = r;
    else delete entry.reference;
  }
  if ("suppliers" in patch && patch.suppliers) {
    const clean: Record<string, SupplierStock> = {};
    for (const [sid, val] of Object.entries(patch.suppliers)) {
      const e: SupplierStock = {};
      if (val.quantity !== undefined && val.quantity !== null && !Number.isNaN(val.quantity))
        e.quantity = val.quantity;
      const p = (val.price ?? "").trim();
      if (p) e.price = p;
      const c = (val.code ?? "").trim();
      if (c) e.code = c;
      if (Object.keys(e).length > 0) clean[sid] = e;
    }
    if (Object.keys(clean).length > 0) entry.suppliers = clean;
    else delete entry.suppliers;
  }
  // Limpia un mapa de proveedores vacío que pudiera quedar de antes.
  if (entry.suppliers && Object.keys(entry.suppliers).length === 0)
    delete entry.suppliers;
  if (Object.keys(entry).length === 0) delete map[key];
  else map[key] = entry;
  await writeStock(map);
}
/** Mueve el stock de TODAS las tallas al renombrar/mover un modelo. */
async function moveStock(
  oldType: string,
  oldName: string,
  newType: string,
  newName: string,
): Promise<void> {
  const oldPre = modelPrefix(oldType, oldName);
  const newPre = modelPrefix(newType, newName);
  if (oldPre === newPre) return;
  const map = await readStock();
  let changed = false;
  for (const key of Object.keys(map)) {
    if (key.startsWith(oldPre)) {
      map[newPre + key.slice(oldPre.length)] = map[key];
      delete map[key];
      changed = true;
    }
  }
  if (changed) await writeStock(map);
}
/** Borra el stock de TODAS las tallas de un modelo. */
async function clearStock(type: string, name: string): Promise<void> {
  const pre = modelPrefix(type, name);
  const map = await readStock();
  let changed = false;
  for (const key of Object.keys(map)) {
    if (key.startsWith(pre)) {
      delete map[key];
      changed = true;
    }
  }
  if (changed) await writeStock(map);
}

// ── Tema de color (estacional) ───────────────────────────────────────────────
export async function readActiveTheme(): Promise<string> {
  const t = await readJson<{ active?: string }>(THEME_FILE);
  return (t?.active || "original").trim();
}
export async function setTheme(id: string): Promise<void> {
  const clean = (id || "original").trim();
  await fs.mkdir(path.dirname(THEME_FILE), { recursive: true });
  await fs.writeFile(
    THEME_FILE,
    JSON.stringify({ active: clean }, null, 2) + "\n",
    "utf8",
  );
}

// ── Contenido de la one-page de Alqma (data/alqma-content.json) ──────────────
// Textos trilingües de la portada (alqmaceramic.com). El panel /admin los edita
// completos: se valida que existan los tres idiomas antes de escribir.
const ALQMA_CONTENT_FILE = path.join(PROJECT_ROOT, "data", "alqma-content.json");

export async function readAlqmaContent(): Promise<Record<string, unknown>> {
  const c = await readJson<Record<string, unknown>>(ALQMA_CONTENT_FILE);
  if (!c) throw new Error("data/alqma-content.json no encontrado");
  return c;
}

export async function setAlqmaContent(content: unknown): Promise<void> {
  if (!content || typeof content !== "object") {
    throw new Error("Contenido inválido: se esperaba un objeto {es,en,ar}");
  }
  const langs = ["es", "en", "ar"] as const;
  for (const l of langs) {
    const c = (content as Record<string, unknown>)[l];
    if (!c || typeof c !== "object") {
      throw new Error(`Contenido inválido: falta el idioma "${l}"`);
    }
  }
  await fs.writeFile(
    ALQMA_CONTENT_FILE,
    JSON.stringify(content, null, 2) + "\n",
    "utf8",
  );
}

// ── Visualizador de ambientes (presets de estancia activos) ──────────────────
export async function readVisualizerRooms(): Promise<VisualizerRooms> {
  const cfg = await readJson<{
    enabled?: boolean;
    rooms?: Partial<VisualizerRooms>;
  }>(path.join(CATALOG_DIR, "visualizer.json"));
  return {
    enabled: cfg?.enabled !== false,
    bathroom: cfg?.rooms?.bathroom !== false,
    living: cfg?.rooms?.living !== false,
    kitchen: cfg?.rooms?.kitchen !== false,
  };
}

// ── Plantillas fotográficas del visualizador ─────────────────────────────────
const TEMPLATES_DIR_NAME = "visualizer-templates";

const clampNum = (n: unknown, lo: number, hi: number, dflt: number): number => {
  const v = typeof n === "number" && isFinite(n) ? n : dflt;
  return Math.min(hi, Math.max(lo, v));
};

/** Sanea la configuración de recorte (con valores por defecto sensatos). */
function sanitizeCutout(raw: unknown): AdminCutout {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    floorLine: clampNum(o.floorLine, 5, 98, 62),
    floorTilt: clampNum(o.floorTilt, 0, 85, 60),
    floorScale: clampNum(o.floorScale, 0.2, 8, 1.7),
    wallScale: clampNum(o.wallScale, 0.2, 8, 1.7),
    floorLandscape: o.floorLandscape === true,
    wallLandscape: o.wallLandscape === true,
    hasFloor: o.hasFloor !== false,
    hasWall: o.hasWall !== false,
  };
}

export async function readTemplates(): Promise<AdminTemplate[]> {
  const base = path.join(CATALOG_DIR, TEMPLATES_DIR_NAME);
  const out: AdminTemplate[] = [];
  for (const folder of await readDirs(base)) {
    const dir = path.join(base, folder);
    const imgs = (await readFiles(dir)).filter(isImage);
    const json = await readJson<{
      title?: Localized;
      order?: number;
      active?: boolean;
      cutout?: unknown;
    }>(path.join(dir, "template.json"));
    out.push({
      folder,
      slug: slugify(folder),
      title: json?.title ?? folder,
      order: json?.order ?? 999,
      active: json?.active !== false,
      photo: imgs[0]
        ? `/catalog/${TEMPLATES_DIR_NAME}/${folder}/${imgs[0]}`
        : null,
      cutout: sanitizeCutout(json?.cutout),
    });
  }
  return out.sort((a, b) => a.order - b.order || a.folder.localeCompare(b.folder));
}

export async function createTemplate(name: string): Promise<void> {
  const clean = name.trim();
  if (!clean) throw new Error("Falta el nombre de la escena.");
  const dir = safeJoin(TEMPLATES_DIR_NAME, clean);
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "template.json");
  if (!existsSync(file)) {
    await fs.writeFile(
      file,
      JSON.stringify(
        {
          title: { en: clean },
          active: true,
          order: 999,
          cutout: sanitizeCutout(null),
        },
        null,
        2,
      ) + "\n",
      "utf8",
    );
  }
}

export async function saveTemplate(
  folder: string,
  data: {
    title?: Localized;
    order?: number;
    active?: boolean;
    cutout?: unknown;
  },
): Promise<void> {
  const dir = safeJoin(TEMPLATES_DIR_NAME, folder);
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "template.json");
  const current =
    (await readJson<Record<string, unknown>>(file).catch(() => null)) ?? {};
  const merged: Record<string, unknown> = { ...current };
  if (data.title !== undefined) merged.title = data.title;
  if (data.order !== undefined) merged.order = data.order;
  if (data.active !== undefined) merged.active = data.active;
  if (data.cutout !== undefined) merged.cutout = sanitizeCutout(data.cutout);
  // Limpia el esquema antiguo de zonas (homografía) si existiera.
  delete merged.zones;
  await fs.writeFile(file, JSON.stringify(merged, null, 2) + "\n", "utf8");
}

export async function deleteTemplate(folder: string): Promise<void> {
  await fs.rm(safeJoin(TEMPLATES_DIR_NAME, folder), {
    recursive: true,
    force: true,
  });
}

export async function setVisualizerRooms(rooms: VisualizerRooms): Promise<void> {
  await fs.writeFile(
    path.join(CATALOG_DIR, "visualizer.json"),
    JSON.stringify(
      {
        enabled: rooms.enabled !== false,
        rooms: {
          bathroom: !!rooms.bathroom,
          living: !!rooms.living,
          kitchen: !!rooms.kitchen,
        },
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );
}

// ── Lectura del estado completo ──────────────────────────────────────────────
export async function readState(): Promise<AdminState> {
  const stock = await readStock();
  const suppliers = await readSuppliers();
  const activeTheme = await readActiveTheme();
  const visualizerRooms = await readVisualizerRooms();
  const templates = await readTemplates();
  // Productos (variantes planas) + índice para saber qué enlaces "matchean".
  const products: AdminProduct[] = [];
  const matchIndex = new Set<string>();
  const usedFinishes = new Set<string>();
  const types = await readDirs(ACTIVE_DIR);
  for (const type of types) {
    for (const product of await readDirs(path.join(ACTIVE_DIR, type))) {
      const productDir = path.join(ACTIVE_DIR, type, product);
      const direct = (await readFiles(productDir)).filter(isImage);
      const sizeDirs = await readDirs(productDir);
      const finishOverride =
        (
          await readJson<{ finish?: string }>(path.join(productDir, "info.json"))
        )?.finish?.trim() ?? "";
      const collection = product.trim().split(/\s+/)[0] || product;
      usedFinishes.add(finishOverride || inferFinish(collection));

      const push = (size: string, seg: string | null, files: string[]) => {
        const img = files[0]
          ? `/catalog/active-products/${type}/${product}${seg ? `/${seg}` : ""}/${files[0]}`
          : null;
        const st = stock[stockKey(type, product, size)] ?? {};
        const bySupplier: Record<string, { quantity: number | null; price: string; code: string }> = {};
        let totalQuantity = 0;
        for (const [sid, val] of Object.entries(st.suppliers ?? {})) {
          const q = typeof val.quantity === "number" ? val.quantity : null;
          bySupplier[sid] = { quantity: q, price: val.price ?? "", code: val.code ?? "" };
          if (q) totalQuantity += q;
        }
        products.push({
          id: `${slugify(type)}-${slugify(product)}${size ? `-${slugify(size)}` : ""}`,
          type,
          name: product,
          size,
          image: img,
          finishOverride,
          reference: st.reference ?? "",
          bySupplier,
          totalQuantity,
        });
        matchIndex.add(`${slugify(type)}|${slugify(product)}|${size}`);
      };

      if (direct.length) push("", null, direct);
      for (const sd of sizeDirs) {
        const files = (await readFiles(path.join(productDir, sd))).filter(isImage);
        push(normalizeSize(sd), sd, files);
      }
    }
  }

  // Ambientes
  const rooms: AdminRoom[] = [];
  for (const folder of await readDirs(ROOMS_DIR)) {
    const dir = path.join(ROOMS_DIR, folder);
    const files = await readFiles(dir);
    const images = files
      .filter(isImage)
      .map((f) => `/catalog/room-photos/${folder}/${f}`);
    // Panorámicas 360º propias (subcarpeta `pano/`).
    const panoramas = (await readFiles(path.join(dir, "pano")))
      .filter(isImage)
      .map((f) => `/catalog/room-photos/${folder}/pano/${f}`);
    const meta = files.includes("used-tiles.json")
      ? await readJson<{
          title?: Localized;
          description?: Localized;
          categories?: string[];
          imageSettings?: Record<string, ImageCrop>;
          tour3d?: Tour3D;
          usedTiles?: { brand: string; product: string; size: string }[];
        }>(path.join(dir, "used-tiles.json"))
      : null;
    const usedTiles: AdminUsedTile[] = (meta?.usedTiles ?? []).map((t) => ({
      brand: t.brand,
      product: t.product,
      size: normalizeSize(t.size),
      matched: matchIndex.has(
        `${slugify(t.brand)}|${slugify(t.product)}|${normalizeSize(t.size)}`,
      ),
    }));
    rooms.push({
      folder,
      slug: slugify(folder),
      title: meta?.title ?? folder,
      description: meta?.description ?? null,
      categories: Array.isArray(meta?.categories) ? meta!.categories : [],
      images,
      imageSettings:
        meta?.imageSettings && typeof meta.imageSettings === "object"
          ? meta.imageSettings
          : {},
      tour3d:
        meta?.tour3d && typeof meta.tour3d === "object" && meta.tour3d.embed
          ? { enabled: !!meta.tour3d.enabled, embed: String(meta.tour3d.embed) }
          : null,
      panoramas,
      usedTiles,
      hasUsedTilesFile: !!meta,
    });
  }

  // Recuento de etiquetas de categoría usadas por los ambientes (por slug).
  const tagCount = new Map<string, number>();
  const tagDisplay = new Map<string, string>();
  for (const r of rooms) {
    const seen = new Set<string>();
    for (const c of r.categories) {
      const s = slugify(c);
      if (!s || seen.has(s)) continue; // no contar dos veces en el mismo ambiente
      seen.add(s);
      tagCount.set(s, (tagCount.get(s) ?? 0) + 1);
      if (!tagDisplay.has(s)) tagDisplay.set(s, c);
    }
  }

  // Categorías
  const categories: AdminCategory[] = [];
  for (const folder of await readDirs(CATEGORIES_DIR)) {
    const dir = path.join(CATEGORIES_DIR, folder);
    const imgs = (await readFiles(dir)).filter(isImage);
    const info = await readJson<{
      title?: Localized;
      description?: Localized;
      active?: boolean;
      order?: number;
    }>(path.join(dir, "info.json"));
    categories.push({
      folder,
      title: info?.title ?? null,
      description: info?.description ?? null,
      active: info?.active !== false,
      order: info?.order ?? 999,
      image: imgs[0] ? `/catalog/categories/${folder}/${imgs[0]}` : null,
      roomCount: tagCount.get(slugify(folder)) ?? 0,
    });
  }

  // Etiquetas huérfanas: usadas por ambientes pero sin carpeta de categoría.
  const folderSlugs = new Set(categories.map((c) => slugify(c.folder)));
  const orphanCategoryTags: OrphanCategoryTag[] = [...tagCount.entries()]
    .filter(([s]) => !folderSlugs.has(s))
    .map(([s, n]) => ({ name: tagDisplay.get(s) ?? s, roomCount: n }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  // Marcas (franja)
  const container = await detectBrandsContainer();
  const brands: AdminBrand[] = [];
  for (const folder of await readDirs(path.join(CATALOG_DIR, container))) {
    const dir = path.join(CATALOG_DIR, container, folder);
    const imgs = (await readFiles(dir)).filter(isImage);
    const info = await readJson<{
      category?: Localized;
      description?: Localized;
      url?: string;
      status?: string;
      active?: boolean;
      order?: number;
    }>(path.join(dir, "info.json"));
    brands.push({
      folder,
      container,
      category: info?.category ?? null,
      description: info?.description ?? null,
      url: info?.url ?? "",
      status: info?.status ?? "active",
      active: info?.active !== false,
      order: info?.order ?? 999,
      image: imgs[0] ? `/catalog/${container}/${folder}/${imgs[0]}` : null,
    });
  }

  // Tipos con metadatos (activo/orden) de filters.json + recuento de productos.
  const filtersCfg =
    (await readJson<FiltersConfig>(path.join(CATALOG_DIR, "filters.json"))) ?? {};
  const typeMeta = filtersCfg.types ?? {};
  const filterTypes: AdminFilterType[] = types
    .map((name) => {
      const m = typeMeta[name] ?? {};
      return {
        name,
        active: m.active !== false,
        order: m.order ?? 999,
        count: products.filter((p) => p.type === name).length,
      };
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

  // Vocabulario de acabados = filters.json + los acabados en uso.
  const cfgFinishes = filtersCfg.finishes ?? [];
  const cfgMeta = new Map(
    cfgFinishes.map((f, i) => [
      f.name,
      { active: f.active !== false, order: f.order ?? i + 1 },
    ]),
  );
  const finishNames = [...cfgFinishes.map((f) => f.name), ...Array.from(usedFinishes)];
  const seenF = new Set<string>();
  const finishes: AdminFinish[] = [];
  let autoF = cfgFinishes.length + 1;
  for (const name of finishNames) {
    if (!name || seenF.has(name)) continue;
    seenF.add(name);
    const m = cfgMeta.get(name);
    finishes.push({ name, active: m ? m.active : true, order: m ? m.order : autoF++ });
  }
  finishes.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

  // Disposición de filtros (qué filas se muestran y en qué orden) por sección.
  const filterRowsCfg = filtersCfg.filterRows ?? {};
  const buildLayout = (
    scope: string,
    defs: { key: string; label: string }[],
  ): AdminFilterRow[] => {
    const meta = filterRowsCfg[scope] ?? {};
    return defs
      .map((d, i) => {
        const m = meta[d.key] ?? {};
        return {
          key: d.key,
          label: d.label,
          active: m.active !== false,
          order: m.order ?? i + 1,
        };
      })
      .sort((a, b) => a.order - b.order);
  };
  const filterLayout = {
    gallery: buildLayout("gallery", GALLERY_FILTER_DEFS),
    catalogue: buildLayout("catalogue", CATALOGUE_FILTER_DEFS),
  };

  return {
    rooms,
    products: products.sort(
      (a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name),
    ),
    types,
    filterTypes,
    finishes,
    filterLayout,
    categories: categories.sort((a, b) => a.order - b.order),
    orphanCategoryTags,
    brands: brands.sort((a, b) => a.order - b.order),
    brandsContainer: container,
    suppliers,
    activeTheme,
    visualizerRooms,
    templates,
  };
}

// ── Escrituras ───────────────────────────────────────────────────────────────
export async function writeRoomMeta(
  folder: string,
  data: {
    title?: Localized;
    description?: Localized;
    categories?: string[];
    imageSettings?: Record<string, ImageCrop>;
    usedTiles: { brand: string; product: string; size: string }[];
  },
): Promise<void> {
  const dir = safeJoin("room-photos", folder);
  await fs.mkdir(dir, { recursive: true });
  // Limpia el encuadre: solo entradas con valores válidos y distintas del defecto.
  const cleanSettings: Record<string, ImageCrop> = {};
  for (const [name, c] of Object.entries(data.imageSettings ?? {})) {
    if (!c) continue;
    const x = Number(c.x), y = Number(c.y), zoom = Number(c.zoom);
    if (x === 50 && y === 50 && zoom === 1) continue; // por defecto → no guardar
    cleanSettings[name] = {
      x: isNaN(x) ? 50 : x,
      y: isNaN(y) ? 50 : y,
      zoom: isNaN(zoom) ? 1 : zoom,
    };
  }
  // Conserva el tour 3D existente (lo gestiona la pestaña "3D Tours", no ésta).
  const existing = await readJson<{ tour3d?: Tour3D }>(
    path.join(dir, "used-tiles.json"),
  ).catch(() => null);
  const keepTour =
    existing?.tour3d && existing.tour3d.embed ? existing.tour3d : undefined;
  const payload = {
    title: data.title ?? folder,
    description: data.description ?? "",
    categories: data.categories ?? [],
    ...(Object.keys(cleanSettings).length ? { imageSettings: cleanSettings } : {}),
    ...(keepTour ? { tour3d: keepTour } : {}),
    usedTiles: data.usedTiles.map((t) => ({
      brand: t.brand,
      product: t.product,
      size: t.size,
    })),
  };
  await fs.writeFile(
    path.join(dir, "used-tiles.json"),
    JSON.stringify(payload, null, 2) + "\n",
    "utf8",
  );
}

/**
 * Guarda el tour 3D de un ambiente (pestaña "3D Tours") SIN tocar el resto de
 * campos: lee el used-tiles.json existente, actualiza solo `tour3d` y reescribe.
 */
export async function setRoomTour(
  folder: string,
  tour: { enabled: boolean; embed: string },
): Promise<void> {
  const dir = safeJoin("room-photos", folder);
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "used-tiles.json");
  const current =
    (await readJson<Record<string, unknown>>(file).catch(() => null)) ?? {};
  const embed = (tour.embed ?? "").trim();
  if (embed) {
    current.tour3d = { enabled: !!tour.enabled, embed };
  } else {
    delete current.tour3d; // sin código → quitar el tour
  }
  if (!("usedTiles" in current)) current.usedTiles = [];
  await fs.writeFile(file, JSON.stringify(current, null, 2) + "\n", "utf8");
}

/** Crea una carpeta de ambiente (+ used-tiles.json mínimo) para empezar. */
export async function createRoom(name: string): Promise<void> {
  const clean = name.trim();
  if (!clean) throw new Error("El nombre del ambiente no puede estar vacío.");
  const dir = safeJoin("room-photos", clean);
  if (existsSync(dir)) throw new Error("Ya existe un ambiente con ese nombre.");
  await fs.mkdir(dir, { recursive: true });
  await writeRoomMeta(clean, { title: clean, description: "", categories: [], usedTiles: [] });
}

/** Elimina por completo un ambiente (carpeta + fotos). */
export async function deleteRoom(folder: string): Promise<void> {
  await fs.rm(safeJoin("room-photos", folder), { recursive: true, force: true });
}

// ── Categorías y marcas: crear / renombrar / eliminar ────────────────────────
/** Reemplaza una categoría (por slug) en las etiquetas de los ambientes. */
async function remapRoomCategory(oldName: string, newName: string): Promise<void> {
  for (const room of await readDirs(ROOMS_DIR)) {
    const file = path.join(ROOMS_DIR, room, "used-tiles.json");
    const json = await readJson<Record<string, unknown>>(file);
    const cats = json?.categories;
    if (!Array.isArray(cats)) continue;
    let changed = false;
    const next = cats.map((c) => {
      if (typeof c === "string" && slugify(c) === slugify(oldName)) {
        changed = true;
        return newName;
      }
      return c;
    });
    if (changed) {
      (json as Record<string, unknown>).categories = next;
      await fs.writeFile(file, JSON.stringify(json, null, 2) + "\n", "utf8");
    }
  }
}

export async function createCategory(name: string): Promise<void> {
  const clean = name.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const dir = safeJoin("categories", clean);
  if (existsSync(dir)) throw new Error("Ya existe esa categoría.");
  await fs.mkdir(dir, { recursive: true });
}

export async function renameCategory(oldName: string, newName: string): Promise<void> {
  const clean = newName.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const from = safeJoin("categories", oldName);
  const to = safeJoin("categories", clean);
  if (from === to) return;
  if (existsSync(to)) throw new Error("Ya existe esa categoría.");
  await fs.rename(from, to);
  await remapRoomCategory(oldName, clean);
}

/** Quita una etiqueta de categoría de TODOS los ambientes (sin tocar carpetas). */
export async function removeRoomCategory(name: string): Promise<void> {
  for (const room of await readDirs(ROOMS_DIR)) {
    const file = path.join(ROOMS_DIR, room, "used-tiles.json");
    const json = await readJson<Record<string, unknown>>(file);
    const cats = json?.categories;
    if (!Array.isArray(cats)) continue;
    const next = cats.filter(
      (c) => !(typeof c === "string" && slugify(c) === slugify(name)),
    );
    if (next.length !== cats.length) {
      (json as Record<string, unknown>).categories = next;
      await fs.writeFile(file, JSON.stringify(json, null, 2) + "\n", "utf8");
    }
  }
}

export async function deleteCategory(folder: string): Promise<void> {
  await fs.rm(safeJoin("categories", folder), { recursive: true, force: true });
  // Quita también la etiqueta de los ambientes para no dejar huérfanas.
  await removeRoomCategory(folder);
}

export async function createBrand(name: string): Promise<void> {
  const clean = name.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const container = await detectBrandsContainer();
  const dir = safeJoin(container, clean);
  if (existsSync(dir)) throw new Error("Ya existe esa marca.");
  await fs.mkdir(dir, { recursive: true });
}

export async function renameBrand(oldName: string, newName: string): Promise<void> {
  const clean = newName.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const container = await detectBrandsContainer();
  const from = safeJoin(container, oldName);
  const to = safeJoin(container, clean);
  if (from === to) return;
  if (existsSync(to)) throw new Error("Ya existe esa marca.");
  await fs.rename(from, to);
}

export async function deleteBrand(folder: string): Promise<void> {
  const container = await detectBrandsContainer();
  await fs.rm(safeJoin(container, folder), { recursive: true, force: true });
}

// ── Filtros: tipos de producto (filters.json + carpetas de active-products) ───
const FILTERS_FILE = () => safeJoin("filters.json");

async function readFiltersConfig(): Promise<FiltersConfig> {
  return (await readJson<FiltersConfig>(FILTERS_FILE())) ?? {};
}
async function writeFiltersConfig(cfg: FiltersConfig): Promise<void> {
  await fs.writeFile(FILTERS_FILE(), JSON.stringify(cfg, null, 2) + "\n", "utf8");
}

export async function createType(name: string): Promise<void> {
  const clean = name.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const dir = safeJoin("active-products", clean);
  if (existsSync(dir)) throw new Error("Ya existe ese tipo.");
  await fs.mkdir(dir, { recursive: true });
}

export async function renameType(oldName: string, newName: string): Promise<void> {
  const clean = newName.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const from = safeJoin("active-products", oldName);
  const to = safeJoin("active-products", clean);
  if (from === to) return;
  if (existsSync(to)) throw new Error("Ya existe ese tipo.");
  await fs.rename(from, to);
  // La "marca" de los azulejos usados es el tipo: remapea los enlaces.
  await remapUsedTiles(
    (t) => slugify(t.brand) === slugify(oldName),
    (t) => {
      t.brand = clean;
    },
  );
  const cfg = await readFiltersConfig();
  if (cfg.types && cfg.types[oldName]) {
    cfg.types[clean] = cfg.types[oldName];
    delete cfg.types[oldName];
    await writeFiltersConfig(cfg);
  }
}

export async function deleteType(name: string): Promise<void> {
  await fs.rm(safeJoin("active-products", name), { recursive: true, force: true });
  const cfg = await readFiltersConfig();
  if (cfg.types && cfg.types[name]) {
    delete cfg.types[name];
    await writeFiltersConfig(cfg);
  }
}

export async function setTypeMeta(
  name: string,
  meta: { active?: boolean; order?: number },
): Promise<void> {
  const cfg = await readFiltersConfig();
  cfg.types = cfg.types ?? {};
  cfg.types[name] = { ...(cfg.types[name] ?? {}), ...meta };
  await writeFiltersConfig(cfg);
}

// ── Filtros: acabados (vocabulario en filters.json) ──────────────────────────
export async function addFinish(name: string): Promise<void> {
  const clean = name.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const cfg = await readFiltersConfig();
  cfg.finishes = cfg.finishes ?? [];
  if (cfg.finishes.some((f) => slugify(f.name) === slugify(clean))) {
    throw new Error("Ya existe ese acabado.");
  }
  const maxOrder = cfg.finishes.reduce((m, f) => Math.max(m, f.order ?? 0), 0);
  cfg.finishes.push({ name: clean, active: true, order: maxOrder + 1 });
  await writeFiltersConfig(cfg);
}

export async function setFinishMeta(
  name: string,
  meta: { active?: boolean; order?: number },
): Promise<void> {
  const cfg = await readFiltersConfig();
  cfg.finishes = cfg.finishes ?? [];
  const existing = cfg.finishes.find((f) => f.name === name);
  if (existing) {
    if (typeof meta.active === "boolean") existing.active = meta.active;
    if (typeof meta.order === "number") existing.order = meta.order;
  } else {
    cfg.finishes.push({ name, active: meta.active !== false, order: meta.order });
  }
  await writeFiltersConfig(cfg);
}

export async function deleteFinish(name: string): Promise<void> {
  const cfg = await readFiltersConfig();
  if (cfg.finishes) {
    cfg.finishes = cfg.finishes.filter((f) => f.name !== name);
    await writeFiltersConfig(cfg);
  }
}

export async function renameFinish(oldName: string, newName: string): Promise<void> {
  const clean = newName.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const cfg = await readFiltersConfig();
  cfg.finishes = cfg.finishes ?? [];
  const existing = cfg.finishes.find((f) => f.name === oldName);
  if (existing) existing.name = clean;
  else cfg.finishes.push({ name: clean, active: true });
  await writeFiltersConfig(cfg);
  // Remapea los acabados fijados por producto que usaban el nombre antiguo.
  for (const type of await readDirs(ACTIVE_DIR)) {
    for (const product of await readDirs(path.join(ACTIVE_DIR, type))) {
      const file = path.join(ACTIVE_DIR, type, product, "info.json");
      const info = await readJson<Record<string, unknown>>(file);
      if (info && info.finish === oldName) {
        info.finish = clean;
        await fs.writeFile(file, JSON.stringify(info, null, 2) + "\n", "utf8");
      }
    }
  }
}

/** Fija (o limpia con "") el acabado de un producto en su info.json. */
export async function setProductFinish(
  type: string,
  name: string,
  finish: string,
): Promise<void> {
  const dir = safeJoin("active-products", type, name);
  const file = path.join(dir, "info.json");
  const info = (await readJson<Record<string, unknown>>(file)) ?? {};
  const clean = finish.trim();
  if (clean) info.finish = clean;
  else delete info.finish;
  if (Object.keys(info).length === 0) {
    await fs.rm(file, { force: true });
  } else {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(file, JSON.stringify(info, null, 2) + "\n", "utf8");
  }
}

/** Guarda qué filas de filtro se muestran y en qué orden, por sección. */
export async function setFilterLayout(
  scope: string,
  rows: { key: string; active: boolean; order: number }[],
): Promise<void> {
  const cfg = await readFiltersConfig();
  cfg.filterRows = cfg.filterRows ?? {};
  const obj: Record<string, { active?: boolean; order?: number }> = {};
  rows.forEach((r, i) => {
    obj[r.key] = { active: r.active, order: r.order ?? i + 1 };
  });
  cfg.filterRows[scope] = obj;
  await writeFiltersConfig(cfg);
}

/** Guarda una imagen subida dentro de un destino relativo del catálogo. */
export async function saveImage(
  relDir: string,
  originalName: string,
  buffer: Buffer,
): Promise<string> {
  const dir = safeJoin(relDir);
  await fs.mkdir(dir, { recursive: true });
  let file = safeFileName(originalName);
  // Evita sobrescribir: añade sufijo si ya existe.
  let i = 1;
  const ext = path.extname(file);
  const base = path.basename(file, ext);
  while (existsSync(path.join(dir, file))) {
    file = `${base}-${i++}${ext}`;
  }
  await fs.writeFile(path.join(dir, file), buffer);
  const relUrl = path
    .relative(CATALOG_DIR, path.join(dir, file))
    .split(path.sep)
    .join("/");
  return `/catalog/${relUrl}`;
}

export async function createProductFolder(
  type: string,
  name: string,
  size: string,
): Promise<string> {
  const rel = size
    ? path.join("active-products", type, name, size)
    : path.join("active-products", type, name);
  const dir = safeJoin(rel);
  await fs.mkdir(dir, { recursive: true });
  return rel.split(path.sep).join("/");
}

export async function writeInfo(
  container: "categories" | "brands" | "types",
  folder: string,
  data: Record<string, unknown>,
): Promise<void> {
  const dir = safeJoin(container, folder);
  await fs.mkdir(dir, { recursive: true });
  // Conserva claves existentes y limpia las vacías.
  const file = path.join(dir, "info.json");
  const current = (await readJson<Record<string, unknown>>(file)) ?? {};
  const merged: Record<string, unknown> = { ...current };
  for (const [k, v] of Object.entries(data)) {
    if (v === "" || v === null || v === undefined) delete merged[k];
    else merged[k] = v;
  }
  await fs.writeFile(file, JSON.stringify(merged, null, 2) + "\n", "utf8");
}

export async function deleteImageByUrl(url: string): Promise<void> {
  const target = urlToPath(url);
  await fs.rm(target, { force: true });
}

// ── Edición de productos existentes (renombrar / mover / tamaño / borrar) ────
//  Al renombrar/mover/redimensionar también remapeamos las referencias en los
//  used-tiles.json de los ambientes para no romper los enlaces de materiales.
const sameType = (a: string, b: string) => slugify(a) === slugify(b);
const sameName = (a: string, b: string) => slugify(a) === slugify(b);
const sameSize = (a: string, b: string) => normalizeSize(a) === normalizeSize(b);

type Tile = { brand: string; product: string; size: string };

async function remapUsedTiles(
  match: (t: Tile) => boolean,
  apply: (t: Tile) => void,
): Promise<void> {
  for (const room of await readDirs(ROOMS_DIR)) {
    const file = path.join(ROOMS_DIR, room, "used-tiles.json");
    const json = await readJson<{ usedTiles?: Tile[] }>(file);
    if (!json?.usedTiles?.length) continue;
    let changed = false;
    for (const t of json.usedTiles) {
      if (match(t)) {
        apply(t);
        changed = true;
      }
    }
    if (changed) {
      await fs.writeFile(file, JSON.stringify(json, null, 2) + "\n", "utf8");
    }
  }
}

/** Mueve los archivos de imagen (no subcarpetas) de un directorio a otro. */
async function moveImageFiles(fromDir: string, toDir: string): Promise<void> {
  await fs.mkdir(toDir, { recursive: true });
  for (const f of (await readFiles(fromDir)).filter(isImage)) {
    await fs.rename(path.join(fromDir, f), path.join(toDir, f));
  }
}

export async function renameProduct(
  type: string,
  oldName: string,
  newName: string,
): Promise<void> {
  const clean = newName.trim();
  if (!clean) throw new Error("El nombre no puede estar vacío.");
  const from = safeJoin("active-products", type, oldName);
  const to = safeJoin("active-products", type, clean);
  if (from === to) return;
  if (existsSync(to)) throw new Error("Ya existe un producto con ese nombre.");
  await fs.rename(from, to);
  await remapUsedTiles(
    (t) => sameType(t.brand, type) && sameName(t.product, oldName),
    (t) => {
      t.product = clean;
    },
  );
  await moveStock(type, oldName, type, clean);
}

export async function moveProductType(
  oldType: string,
  name: string,
  newType: string,
): Promise<void> {
  if (sameType(oldType, newType)) return;
  const from = safeJoin("active-products", oldType, name);
  const to = safeJoin("active-products", newType.trim(), name);
  if (existsSync(to)) throw new Error("Ya existe ese producto en el tipo destino.");
  await fs.mkdir(path.dirname(to), { recursive: true });
  await fs.rename(from, to);
  await remapUsedTiles(
    (t) => sameName(t.product, name) && sameType(t.brand, oldType),
    (t) => {
      t.brand = newType.trim();
    },
  );
  await moveStock(oldType, name, newType.trim(), name);
}

export async function setVariantSize(
  type: string,
  name: string,
  oldSize: string,
  newSize: string,
): Promise<void> {
  const o = normalizeSize(oldSize);
  const n = normalizeSize(newSize);
  if (o === n) return;
  const productDir = safeJoin("active-products", type, name);

  if (o && n) {
    const realOld = (await readDirs(productDir)).find((d) => normalizeSize(d) === o);
    if (!realOld) throw new Error("No se encontró ese tamaño.");
    const to = path.join(productDir, newSize.trim());
    if (existsSync(to)) throw new Error("Ya existe ese tamaño.");
    await fs.rename(path.join(productDir, realOld), to);
  } else if (!o && n) {
    // de "sin tamaño" a tamaño: mover imágenes sueltas a una subcarpeta
    await moveImageFiles(productDir, path.join(productDir, newSize.trim()));
  } else if (o && !n) {
    // de tamaño a "sin tamaño": subir imágenes y eliminar la subcarpeta
    const realOld = (await readDirs(productDir)).find((d) => normalizeSize(d) === o);
    if (realOld) {
      await moveImageFiles(path.join(productDir, realOld), productDir);
      await fs.rm(path.join(productDir, realOld), { recursive: true, force: true });
    }
  }

  await remapUsedTiles(
    (t) =>
      sameType(t.brand, type) && sameName(t.product, name) && sameSize(t.size, oldSize),
    (t) => {
      t.size = newSize.trim();
    },
  );
}

export async function deleteProduct(type: string, name: string): Promise<void> {
  await fs.rm(safeJoin("active-products", type, name), {
    recursive: true,
    force: true,
  });
  await clearStock(type, name); // borra los datos privados de stock asociados
}

export async function deleteVariant(
  type: string,
  name: string,
  size: string,
): Promise<void> {
  const productDir = safeJoin("active-products", type, name);
  if (normalizeSize(size)) {
    const real = (await readDirs(productDir)).find(
      (d) => normalizeSize(d) === normalizeSize(size),
    );
    if (real) await fs.rm(path.join(productDir, real), { recursive: true, force: true });
  } else {
    for (const f of (await readFiles(productDir)).filter(isImage)) {
      await fs.rm(path.join(productDir, f), { force: true });
    }
  }
}

// ── Regenerar manifest + publicar ────────────────────────────────────────────
export function regenerate(): { ok: boolean; output: string } {
  try {
    const out = execSync("npm run generate:catalog", {
      cwd: PROJECT_ROOT,
      stdio: "pipe",
      encoding: "utf8",
    });
    return { ok: true, output: out };
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string; message?: string };
    return { ok: false, output: err.stderr || err.stdout || err.message || "error" };
  }
}

export function publish(message: string): { ok: boolean; output: string } {
  const safeMsg = message.replace(/"/g, "'").slice(0, 200);
  try {
    execSync("git add -A", { cwd: PROJECT_ROOT, stdio: "pipe" });
    // Si no hay nada nuevo que confirmar, `git commit` falla. NO es un error y
    // NO debe abortar la publicación: puede haber commits locales anteriores sin
    // subir. Registramos el resultado pero seguimos SIEMPRE hasta el push.
    let committedNew = true;
    try {
      execSync(`git commit -m "${safeMsg}"`, {
        cwd: PROJECT_ROOT,
        stdio: "pipe",
      });
    } catch {
      committedNew = false;
    }
    // Empuja SIEMPRE (arregla el fallo por el que un commit local sin subir
    // nunca llegaba al repo si el árbol de trabajo estaba limpio). Si el remoto
    // ya está al día, `git push` termina con éxito ("Everything up-to-date").
    const out = execSync("git push origin main", {
      cwd: PROJECT_ROOT,
      stdio: "pipe",
      encoding: "utf8",
    }).trim();
    const detail =
      out ||
      (committedNew
        ? "Published."
        : "No new changes; pending commits pushed (or already up to date).");
    return { ok: true, output: detail };
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string; message?: string };
    return { ok: false, output: err.stderr || err.stdout || err.message || "error" };
  }
}
