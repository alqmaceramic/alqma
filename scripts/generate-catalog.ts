/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  generate-catalog.ts
 *  Escanea las carpetas de catálogo y genera src/generated/catalog.ts.
 *  LAS CARPETAS SON LA ÚNICA FUENTE DE VERDAD.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Escanea (cada "pestaña" tiene su propia carpeta):
 *    /public/catalog/active-products/{Marca}/{Producto}/{Tamaño}/*.webp   → Galería
 *    /public/catalog/room-photos/{Ambiente}/*.webp (+ used-tiles.json)    → Ambientes
 *    /public/catalog/brands/{Marca}/ (imagen + info.json)                 → Marcas
 *    /public/catalog/categories/{Categoría}/ (imagen + info.json)         → Categorías
 *
 *  Genera:
 *    /src/generated/catalog.ts
 *      export const catalogProducts, roomPhotos, siteBrands, siteCategories
 *
 *  El NOMBRE DE LA CARPETA es el nombre que se muestra en la web (renómbrala y
 *  cambia en el sitio). `info.json` es opcional y añade descripción/categoría/etc.
 *
 *  USO:  npm run generate:catalog  (también antes de dev/build)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const CATALOG_DIR = path.join(ROOT, "public", "catalog");
const ACTIVE_DIR = path.join(CATALOG_DIR, "active-products");
const ROOMS_DIR = path.join(CATALOG_DIR, "room-photos");
const BRANDS_DIR = path.join(CATALOG_DIR, "brands");
const CATEGORIES_DIR = path.join(CATALOG_DIR, "categories");
const OUT_FILE = path.join(ROOT, "src", "generated", "catalog.ts");

const IMAGE_EXT = new Set([".webp", ".jpg", ".jpeg", ".png", ".avif", ".svg"]);
const CATEGORY = "Cerámica / Porcelánico";

// ── Utilidades ───────────────────────────────────────────────────────────────
const slugify = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const normalizeSize = (raw: string): string =>
  raw.trim().replace(/\s+/g, "").replace(/[*X×]/g, "x");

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
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, "es"));
  } catch {
    return [];
  }
}

async function readFiles(dir: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile())
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, "es"));
  } catch {
    return [];
  }
}

/** Lee y parsea un .json; devuelve null si no existe o es inválido. */
async function readJson<T = Record<string, unknown>>(
  file: string,
): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return null;
  }
}

// ── Tipos del manifest ───────────────────────────────────────────────────────
type Localized = string | Record<string, string> | null;

type CatalogProduct = {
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
};

type UsedTile = {
  brand: string;
  product: string;
  size: string;
  matchedProductId: string | null;
  brandSlug: string;
  productSlug: string;
};

type ImageCrop = { x: number; y: number; zoom: number };
type Tour3D = { enabled: boolean; embed: string };

type RoomPhoto = {
  id: string;
  title: Localized;
  slug: string;
  description: Localized;
  categories: string[];
  images: string[];
  imageSettings?: Record<string, ImageCrop>;
  tour3d?: Tour3D;
  /** Panorámicas 360º equirectangulares (subcarpeta `pano/`) → visor propio. */
  panoramas?: string[];
  usedTiles: UsedTile[];
  hasUsedTilesFile: boolean;
};

type SiteBrand = {
  name: string;
  slug: string;
  image: string | null;
  category: Localized;
  description: Localized;
  url: string | null;
  status: string;
  active: boolean;
  order: number;
};

type SiteCategory = {
  title: string;
  titleLocalized: Localized;
  slug: string;
  image: string | null;
  description: Localized;
  active: boolean;
  order: number;
};

type SiteType = {
  name: string;
  slug: string;
  active: boolean;
  order: number;
  count: number;
};

type SiteFinish = {
  name: string;
  active: boolean;
  order: number;
};

type SiteFilterRow = { key: string; active: boolean; order: number };

type FiltersConfig = {
  types?: Record<string, { active?: boolean; order?: number }>;
  finishes?: { name: string; active?: boolean; order?: number }[];
  filterRows?: Record<string, Record<string, { active?: boolean; order?: number }>>;
};

const GALLERY_FILTER_KEYS = ["category", "product"];
const CATALOGUE_FILTER_KEYS = ["type", "collection", "finish", "size"];

/** Config del visualizador de ambientes (qué presets de estancia se ofrecen). */
type VisualizerConfig = {
  /** Interruptor maestro: si es false, el visualizador se oculta del sitio. */
  enabled: boolean;
  rooms: { bathroom: boolean; living: boolean; kitchen: boolean };
};

// ── Escenas de recorte del visualizador ──────────────────────────────────────
//  /public/catalog/visualizer-templates/{Escena}/foto.png + template.json
//  La foto tiene las zonas de azulejo BORRADAS a transparencia; el azulejo se
//  dibuja debajo y asoma por los huecos. `floorLine` separa pared/suelo y el
//  suelo se inclina `floorTilt` grados. Se edita en /admin (pestaña Visualizer).
type VisualizerCutout = {
  floorLine: number;
  floorTilt: number;
  floorScale: number;
  wallScale: number;
  floorLandscape: boolean;
  wallLandscape: boolean;
  hasFloor: boolean;
  hasWall: boolean;
};

type VisualizerScene = {
  folder: string;
  slug: string;
  title: Localized;
  order: number;
  active: boolean;
  photo: string | null;
  cutout: VisualizerCutout;
};

const TEMPLATES_DIR = path.join(CATALOG_DIR, "visualizer-templates");

const clamp = (n: unknown, lo: number, hi: number, dflt: number): number => {
  const v = typeof n === "number" && isFinite(n) ? n : dflt;
  return Math.min(hi, Math.max(lo, v));
};

/** Sanea la configuración de recorte del JSON (con valores por defecto). */
function sanitizeCutout(raw: unknown): VisualizerCutout {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    floorLine: clamp(o.floorLine, 5, 98, 62),
    floorTilt: clamp(o.floorTilt, 0, 85, 60),
    floorScale: clamp(o.floorScale, 0.2, 8, 1.7),
    wallScale: clamp(o.wallScale, 0.2, 8, 1.7),
    floorLandscape: o.floorLandscape === true,
    wallLandscape: o.wallLandscape === true,
    hasFloor: o.hasFloor !== false,
    hasWall: o.hasWall !== false,
  };
}

async function scanVisualizerTemplates(): Promise<VisualizerScene[]> {
  const out: VisualizerScene[] = [];
  for (const folder of await readDirs(TEMPLATES_DIR)) {
    const dir = path.join(TEMPLATES_DIR, folder);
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
      photo: imgs[0] ? `/catalog/visualizer-templates/${folder}/${imgs[0]}` : null,
      cutout: sanitizeCutout(json?.cutout),
    });
  }
  return out.sort((a, b) => a.order - b.order || a.folder.localeCompare(b.folder));
}

async function buildVisualizer(): Promise<VisualizerConfig> {
  const cfg = await readJson<{
    enabled?: boolean;
    rooms?: Partial<Record<"bathroom" | "living" | "kitchen", boolean>>;
  }>(path.join(CATALOG_DIR, "visualizer.json"));
  return {
    enabled: cfg?.enabled !== false,
    rooms: {
      bathroom: cfg?.rooms?.bathroom !== false,
      living: cfg?.rooms?.living !== false,
      kitchen: cfg?.rooms?.kitchen !== false,
    },
  };
}

async function buildFilterLayout(): Promise<{
  gallery: SiteFilterRow[];
  catalogue: SiteFilterRow[];
}> {
  const cfg =
    (await readJson<FiltersConfig>(path.join(CATALOG_DIR, "filters.json"))) ?? {};
  const rows = cfg.filterRows ?? {};
  const build = (scope: string, keys: string[]): SiteFilterRow[] => {
    const meta = rows[scope] ?? {};
    return keys
      .map((key, i) => {
        const m = meta[key] ?? {};
        return { key, active: m.active !== false, order: m.order ?? i + 1 };
      })
      .sort((a, b) => a.order - b.order);
  };
  return {
    gallery: build("gallery", GALLERY_FILTER_KEYS),
    catalogue: build("catalogue", CATALOGUE_FILTER_KEYS),
  };
}

// ── Productos activos (Galería) ──────────────────────────────────────────────
//  El PRIMER nivel de carpeta es el TIPO de producto (Cerámica, Grifería,
//  Muebles de baño…). Soporta dos formas dentro de cada producto:
//    {Tipo}/{Producto}/{Tamaño}/imagen   → azulejos con tamaño
//    {Tipo}/{Producto}/imagen            → grifería/muebles (sin tamaño)
async function scanProducts(): Promise<CatalogProduct[]> {
  const products: CatalogProduct[] = [];
  for (const type of await readDirs(ACTIVE_DIR)) {
    const typeSlug = slugify(type);
    for (const product of await readDirs(path.join(ACTIVE_DIR, type))) {
      const productSlug = slugify(product);
      const collection = product.trim().split(/\s+/)[0] || product;
      const productDir = path.join(ACTIVE_DIR, type, product);
      // Acabado: override por producto (info.json) o inferido del nombre.
      const finishOverride = (
        await readJson<{ finish?: string }>(path.join(productDir, "info.json"))
      )?.finish;
      const finish = finishOverride?.trim() || inferFinish(collection);

      const addVariant = (
        size: string,
        sizeSeg: string | null,
        files: string[],
      ) => {
        if (files.length === 0) return;
        const primary = files.find((f) => !/detail/i.test(f)) ?? files[0];
        const ordered = [primary, ...files.filter((f) => f !== primary)];
        const seg = sizeSeg ? `/${sizeSeg}` : "";
        const toUrl = (f: string) =>
          `/catalog/active-products/${type}/${product}${seg}/${f}`;
        const idSize = size ? `-${slugify(size)}` : "";
        const altSize = size ? ` ${size}` : "";
        products.push({
          id: `${typeSlug}-${productSlug}${idSize}`,
          brand: type, // el "brand" del catálogo es ahora el TIPO de producto
          brandSlug: typeSlug,
          title: product,
          productSlug,
          collection,
          category: CATEGORY,
          finish,
          size,
          image: toUrl(primary),
          images: ordered.map(toUrl),
          alt: `${product}${altSize} — ${type}`,
        });
      };

      // (1) imágenes directas en la carpeta de producto (sin tamaño)
      addVariant("", null, (await readFiles(productDir)).filter(isImage));
      // (2) subcarpetas de tamaño
      for (const sizeRaw of await readDirs(productDir)) {
        const files = (await readFiles(path.join(productDir, sizeRaw))).filter(
          isImage,
        );
        addVariant(normalizeSize(sizeRaw), sizeRaw, files);
      }
    }
  }
  return products;
}

// ── Ambientes (Inspiración) ──────────────────────────────────────────────────
async function scanRooms(products: CatalogProduct[]): Promise<RoomPhoto[]> {
  const rooms: RoomPhoto[] = [];
  const index = new Map<string, string>();
  for (const p of products)
    index.set(`${p.brandSlug}|${p.productSlug}|${p.size}`, p.id);

  for (const room of await readDirs(ROOMS_DIR)) {
    const dir = path.join(ROOMS_DIR, room);
    const files = await readFiles(dir);
    const images = files
      .filter(isImage)
      .map((f) => `/catalog/room-photos/${room}/${f}`);

    // Panorámicas 360º propias: subcarpeta `pano/` (imágenes equirectangulares).
    const panoramas = (await readFiles(path.join(dir, "pano")))
      .filter(isImage)
      .map((f) => `/catalog/room-photos/${room}/pano/${f}`);

    let title: Localized = room;
    let description: Localized = null;
    let categories: string[] = [];
    let usedTiles: UsedTile[] = [];
    let imageSettings: Record<string, ImageCrop> | undefined;
    let tour3d: Tour3D | undefined;
    let hasUsedTilesFile = false;

    if (files.includes("used-tiles.json")) {
      hasUsedTilesFile = true;
      const json = await readJson<{
        title?: Localized;
        description?: Localized;
        categories?: string[];
        imageSettings?: Record<string, ImageCrop>;
        tour3d?: Tour3D;
        usedTiles?: { brand: string; product: string; size: string }[];
      }>(path.join(dir, "used-tiles.json"));
      if (json) {
        if (json.title) title = json.title;
        if (json.description) description = json.description;
        if (Array.isArray(json.categories)) categories = json.categories;
        if (json.imageSettings && typeof json.imageSettings === "object")
          imageSettings = json.imageSettings;
        if (json.tour3d && typeof json.tour3d === "object" && json.tour3d.embed)
          tour3d = { enabled: !!json.tour3d.enabled, embed: String(json.tour3d.embed) };
        usedTiles = (json.usedTiles ?? []).map((t) => {
          const brandSlug = slugify(t.brand);
          const productSlug = slugify(t.product);
          const size = normalizeSize(t.size);
          return {
            brand: t.brand,
            product: t.product,
            size,
            brandSlug,
            productSlug,
            matchedProductId:
              index.get(`${brandSlug}|${productSlug}|${size}`) ?? null,
          };
        });
      } else {
        console.warn(`  ⚠ used-tiles.json inválido en "${room}"`);
      }
    }

    rooms.push({
      id: slugify(room),
      title,
      slug: slugify(room),
      description,
      categories,
      images,
      ...(imageSettings ? { imageSettings } : {}),
      ...(tour3d ? { tour3d } : {}),
      ...(panoramas.length ? { panoramas } : {}),
      usedTiles,
      hasUsedTilesFile,
    });
  }
  return rooms;
}

/**
 * Carpeta contenedora de marcas. Acepta "brands" o "types" (lo que exista),
 * para no romperse si se renombra el contenedor. Las marquesinas usan el nombre
 * real para construir las rutas de imagen.
 */
async function brandsContainer(): Promise<{ dir: string; name: string }> {
  for (const name of ["brands", "types"]) {
    const dir = path.join(CATALOG_DIR, name);
    if ((await readDirs(dir)).length > 0) return { dir, name };
  }
  return { dir: BRANDS_DIR, name: "brands" };
}

// ── Marcas (franja "brand motion") ───────────────────────────────────────────
async function scanBrands(): Promise<SiteBrand[]> {
  const out: SiteBrand[] = [];
  const { dir: base, name: container } = await brandsContainer();
  for (const brand of await readDirs(base)) {
    const dir = path.join(base, brand);
    const imgs = (await readFiles(dir)).filter(isImage);
    const info = await readJson<{
      category?: Localized;
      description?: Localized;
      url?: string;
      status?: string;
      active?: boolean;
      order?: number;
    }>(path.join(dir, "info.json"));
    out.push({
      name: brand,
      slug: slugify(brand),
      image: imgs.length ? `/catalog/${container}/${brand}/${imgs[0]}` : null,
      category: info?.category ?? null,
      description: info?.description ?? null,
      url: info?.url ?? null,
      status: info?.status ?? "active",
      active: info?.active !== false,
      order: info?.order ?? 999,
    });
  }
  return out.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

// ── Categorías (pestaña Categorías) ──────────────────────────────────────────
async function scanCategories(): Promise<SiteCategory[]> {
  const out: SiteCategory[] = [];
  for (const cat of await readDirs(CATEGORIES_DIR)) {
    const dir = path.join(CATEGORIES_DIR, cat);
    const imgs = (await readFiles(dir)).filter(isImage);
    const info = await readJson<{
      title?: Localized;
      description?: Localized;
      active?: boolean;
      order?: number;
    }>(path.join(dir, "info.json"));
    out.push({
      title: cat,
      titleLocalized: info?.title ?? null,
      slug: slugify(cat),
      image: imgs.length ? `/catalog/categories/${cat}/${imgs[0]}` : null,
      description: info?.description ?? null,
      active: info?.active !== false,
      order: info?.order ?? 999,
    });
  }
  return out.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

// ── Tipos de producto (filtro "Tipo" del catálogo) ───────────────────────────
//  Carpetas de primer nivel de active-products + metadatos (activo/orden) de
//  filters.json. La pestaña Filtros del admin gestiona esto.
async function scanTypes(products: CatalogProduct[]): Promise<SiteType[]> {
  const cfg =
    (await readJson<FiltersConfig>(path.join(CATALOG_DIR, "filters.json"))) ?? {};
  const meta = cfg.types ?? {};
  const out: SiteType[] = [];
  for (const name of await readDirs(ACTIVE_DIR)) {
    const m = meta[name] ?? {};
    out.push({
      name,
      slug: slugify(name),
      active: m.active !== false,
      order: m.order ?? 999,
      count: products.filter((p) => p.brand === name).length,
    });
  }
  return out.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

// ── Acabados (filtro "Acabado" del catálogo) ─────────────────────────────────
//  Vocabulario = finishes de filters.json + los acabados que ya usan los
//  productos (para que el admin vea todos). active por defecto true.
async function scanFinishes(products: CatalogProduct[]): Promise<SiteFinish[]> {
  const cfg =
    (await readJson<FiltersConfig>(path.join(CATALOG_DIR, "filters.json"))) ?? {};
  const cfgFinishes = cfg.finishes ?? [];
  const metaMap = new Map(
    cfgFinishes.map((f, i) => [
      f.name,
      { active: f.active !== false, order: f.order ?? i + 1 },
    ]),
  );
  const used = Array.from(new Set(products.map((p) => p.finish)));
  const names = [...cfgFinishes.map((f) => f.name), ...used];
  const seen = new Set<string>();
  const out: SiteFinish[] = [];
  let auto = cfgFinishes.length + 1;
  for (const name of names) {
    if (!name || seen.has(name)) continue;
    seen.add(name);
    const m = metaMap.get(name);
    out.push({ name, active: m ? m.active : true, order: m ? m.order : auto++ });
  }
  return out.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

// ── Escritura del archivo generado ───────────────────────────────────────────
async function main() {
  console.log("\n=== Generando catálogo desde carpetas ===");
  const products = await scanProducts();
  const rooms = await scanRooms(products);
  const brands = await scanBrands();
  const categories = await scanCategories();
  const types = await scanTypes(products);
  const finishes = await scanFinishes(products);
  const filterLayout = await buildFilterLayout();
  const visualizer = await buildVisualizer();
  const visualizerTemplates = await scanVisualizerTemplates();

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  const banner =
    "// ARCHIVO GENERADO AUTOMÁTICAMENTE por scripts/generate-catalog.ts\n" +
    "// NO EDITAR A MANO. La fuente de verdad son las carpetas de /public/catalog.\n" +
    "// Regenera con: npm run generate:catalog\n\n";
  const body =
    `export const catalogProducts = ${JSON.stringify(products, null, 2)};\n\n` +
    `export const roomPhotos = ${JSON.stringify(rooms, null, 2)};\n\n` +
    `export const siteBrands = ${JSON.stringify(brands, null, 2)};\n\n` +
    `export const siteCategories = ${JSON.stringify(categories, null, 2)};\n\n` +
    `export const siteTypes = ${JSON.stringify(types, null, 2)};\n\n` +
    `export const siteFinishes = ${JSON.stringify(finishes, null, 2)};\n\n` +
    `export const siteFilterLayout = ${JSON.stringify(filterLayout, null, 2)};\n\n` +
    `export const siteVisualizer = ${JSON.stringify(visualizer, null, 2)};\n\n` +
    `export const siteVisualizerScenes = ${JSON.stringify(visualizerTemplates, null, 2)};\n`;

  await fs.writeFile(OUT_FILE, banner + body, "utf8");

  console.log(`  ✓ ${products.length} productos · ${rooms.length} ambientes`);
  console.log(`  ✓ ${brands.length} marcas · ${categories.length} categorías · ${types.length} tipos · ${finishes.length} acabados`);
  console.log(`  ✓ Escrito: ${path.relative(ROOT, OUT_FILE)}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
