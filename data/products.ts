/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CATÁLOGO DE PRODUCTOS / COLECCIONES (imágenes)
 * ─────────────────────────────────────────────────────────────────────────────
 *  Cada item representa una imagen de producto/ambiente que se muestra en la
 *  galería filtrable y en el detalle.
 *
 *  ESTADO ACTUAL: todas las imágenes son PLACEHOLDERS locales (no se ha
 *  descargado material de marca). Para incorporar imágenes reales:
 *    1) Confirma derechos de uso como distribuidor/partner.
 *    2) Ejecuta el scraper:    npm run collect:assets -- --download
 *    3) Optimiza a webp:        npm run optimize:images
 *    4) Cambia en cada item:
 *         image: "/placeholders/piedra.svg"   ->  image: item.targetPath
 *         isPlaceholder: true                 ->  isPlaceholder: false
 *       (o deja que el scraper regenere/this anexe los items desde el manifest)
 *
 *  No inventes nombres de colección reales: usa títulos genéricos en español
 *  («Pavimento porcelánico», «Ambiente baño»…) hasta tener los nombres oficiales.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** Categorías de producto (también usadas como filtro de la galería). */
export type ProductCategory =
  | "Pavimentos"
  | "Revestimientos"
  | "Porcelánico"
  | "Gran formato"
  | "Baños"
  | "Cocinas"
  | "Muebles de baño"
  | "Grifería y accesorios"
  | "Exterior y terrazas";

/** Acabado / "look" (filtro de la galería). */
export type Finish =
  | "Mármol"
  | "Piedra"
  | "Cemento"
  | "Madera"
  | "Minimal"
  | "Mediterráneo"
  | "Baño"
  | "Cocina"
  | "Exterior"
  | "Color";

export interface Product {
  id: string;
  brand: string;
  brandSlug: string;
  title: string;
  category: ProductCategory;
  finish: Finish;
  /** Ruta usada actualmente (placeholder local o imagen real ya optimizada). */
  image: string;
  /** Ruta destino donde el optimizador colocará la imagen real (.webp). */
  targetPath: string;
  /** Texto alternativo descriptivo en español (accesibilidad + SEO). */
  alt: string;
  /** Página/origen oficial de la imagen. */
  sourceUrl: string;
  /** Aviso de uso (revisar derechos antes de producción). */
  usageNote: string;
  /** true mientras se use un placeholder; false cuando la imagen sea real. */
  isPlaceholder: boolean;
  // ── Campos opcionales para productos de catálogo (p. ej. New Tiles) ──────────
  /** Colección comercial (CALACATTA, CONCRETE, ETNA…). */
  collection?: string;
  /** Formato/tamaño tomado del nombre (60x120, 100x100…). */
  size?: string;
  /** Nombre completo tal cual aparece en el catálogo del fabricante. */
  fullName?: string;
}

/**
 * Mapa id-de-producto → imagen real optimizada (.webp), generado por el pipeline
 * (scraper + optimizador). Si un producto tiene entrada aquí, se usa la foto real;
 * si no, se mantiene el placeholder local.
 *
 * Para sustituir/curar una imagen manualmente: edita data/real-images.json
 * (o reemplaza el archivo .webp en /public/brands/{slug}/ conservando el nombre).
 */
import realImagesJson from "./real-images.json";
const realImages = realImagesJson as Record<string, string>;

const USAGE_NOTE =
  "Imagen oficial de marca descargada (uso como distribuidor). Verificar derechos de uso antes de producción.";

const PLACEHOLDER_USAGE_NOTE =
  "Imagen de muestra (placeholder). Pendiente de material oficial autorizado.";

/** Mapea cada acabado a su placeholder local. */
export const placeholderForFinish: Record<Finish, string> = {
  Mármol: "/placeholders/marmol.svg",
  Piedra: "/placeholders/piedra.svg",
  Cemento: "/placeholders/cemento.svg",
  Madera: "/placeholders/madera.svg",
  Minimal: "/placeholders/minimal.svg",
  Mediterráneo: "/placeholders/mediterraneo.svg",
  Baño: "/placeholders/bano.svg",
  Cocina: "/placeholders/cocina.svg",
  Exterior: "/placeholders/exterior.svg",
  Color: "/placeholders/color.svg",
};

/**
 * Pequeño helper para construir items con placeholder de forma consistente.
 * `n` es el número correlativo dentro de la marca.
 */
function placeholder(
  brand: string,
  brandSlug: string,
  n: number,
  title: string,
  category: ProductCategory,
  finish: Finish,
  alt: string,
  sourceUrl: string,
): Product {
  const num = String(n).padStart(3, "0");
  const slugTitle = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // elimina acentos
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const id = `${brandSlug}-${num}`;
  const realImage = realImages[id]; // imagen oficial descargada, si existe
  return {
    id,
    brand,
    brandSlug,
    title,
    category,
    finish,
    // Imagen real optimizada si está disponible; si no, placeholder local.
    image: realImage ?? placeholderForFinish[finish],
    targetPath: `/brands/${brandSlug}/${brandSlug}-${slugTitle}-${num}.webp`,
    alt,
    sourceUrl,
    usageNote: realImage ? USAGE_NOTE : PLACEHOLDER_USAGE_NOTE,
    isPlaceholder: !realImage,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
//  NEW TILES — catálogo de productos (porcelánico)
// ─────────────────────────────────────────────────────────────────────────────
//  Los nombres se conservan EXACTAMENTE como los facilita el fabricante.
//  El acabado/look se infiere de la colección (primera palabra del nombre).
//  Las imágenes son placeholders en /brands/new-tiles/placeholders/{id}.webp.
//  Para usar fotos reales: deja un .webp con ESE mismo nombre en esa carpeta y
//  se mostrará automáticamente (ver components/TileBackground.tsx).
// ─────────────────────────────────────────────────────────────────────────────

/** Acabado/look según la colección (primera palabra del nombre). */
const NEW_TILES_FINISH: Record<string, Finish> = {
  CALACATTA: "Mármol",
  MARMI: "Mármol",
  NINO: "Mármol",
  CONCRETE: "Cemento",
  CARCASSONE: "Piedra",
  COLISEUM: "Piedra",
  ETNA: "Piedra",
  DINAMARCA: "Madera",
  NORUEGA: "Madera",
  KUTA: "Color",
};

/** Palabra del acabado para el texto alternativo en español. */
const FINISH_WORD: Record<Finish, string> = {
  Mármol: "mármol",
  Piedra: "piedra",
  Cemento: "cemento",
  Madera: "madera",
  Minimal: "minimalista",
  Mediterráneo: "mediterráneo",
  Baño: "baño",
  Cocina: "cocina",
  Exterior: "exterior",
  Color: "color",
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Construye un Product de New Tiles a partir del nombre completo del catálogo. */
function newTile(fullName: string): Product {
  // Quita el sufijo "NEW TILES SPAIN".
  const core = fullName.replace(/\s*NEW TILES SPAIN\s*$/i, "").trim();
  // Extrae el tamaño (60*120, 33.3*33.3…) y lo normaliza a 60x120.
  const sizeMatch = core.match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/);
  const size = sizeMatch ? `${sizeMatch[1]}x${sizeMatch[2]}` : "";
  // El título es el nombre sin el tamaño.
  const title = core
    .replace(/\s*\d+(?:\.\d+)?\s*\*\s*\d+(?:\.\d+)?\s*/, " ")
    .replace(/\s+/g, " ")
    .trim();
  const collection = title.split(/\s+/)[0];
  const finish = NEW_TILES_FINISH[collection] ?? "Piedra";
  const id = `new-tiles-${slugify(`${title} ${size}`)}`;
  const image = `/brands/new-tiles/placeholders/${id}.webp`;
  return {
    id,
    brand: "New Tiles",
    brandSlug: "new-tiles",
    title,
    fullName,
    collection,
    category: "Porcelánico",
    finish,
    size,
    image, // placeholder por ruta; si existe un .webp real ahí, se mostrará
    targetPath: image,
    alt: `Azulejo ${title} ${size} de New Tiles con acabado estilo ${FINISH_WORD[finish]}`,
    sourceUrl: "https://new-tiles.com/",
    usageNote: PLACEHOLDER_USAGE_NOTE,
    isPlaceholder: true,
  };
}

/** Listado oficial de productos New Tiles (nombres exactos). */
const NEW_TILES_NAMES: string[] = [
  "CALACATTA BRILLO RECT 60*120 NEW TILES SPAIN",
  "CARCASSONE CENIZA C1 60*120 NEW TILES SPAIN",
  "CARCASSONE CENIZA MIRADOR C1 60*120 NEW TILES SPAIN",
  "CARCASSONE NACAR C1 60*120 NEW TILES SPAIN",
  "CARCASSONE NACAR MIRADOR C1 60*120 NEW TILES SPAIN",
  "CARCASSONE TABACO C1 60*120 NEW TILES SPAIN",
  "CARCASSONE TABACO MIRADOR C1 60*120 NEW TILES SPAIN",
  "COLISEUM AVORIO RECT 100*100 NEW TILES SPAIN",
  "COLISEUM AVORIO RECT 60*120 NEW TILES SPAIN",
  "COLISEUM MIELE RECT 60*120 NEW TILES SPAIN",
  "COLISEUM SABBIA RECT 100*100 NEW TILES SPAIN",
  "COLISEUM SABBIA RECT 60*120 NEW TILES SPAIN",
  "CONCRETE DESERT RECT 100*100 NEW TILES SPAIN",
  "CONCRETE DESERT RECT 60*120 NEW TILES SPAIN",
  "CONCRETE GREY RECT 100*100 NEW TILES SPAIN",
  "CONCRETE GREY RECT 60*120 NEW TILES SPAIN",
  "CONCRETE MARENGO RECT 100*100 NEW TILES SPAIN",
  "CONCRETE MARENGO RECT 60*120 NEW TILES SPAIN",
  "CONCRETE MOKA RECT 60*120 NEW TILES SPAIN",
  "CONCRETE SNOW RECT 100*100 NEW TILES SPAIN",
  "CONCRETE SNOW RECT 60*120 NEW TILES SPAIN",
  "DINAMARCA ACACIA 60*120 NEW TILES SPAIN",
  "DINAMARCA ARCE 60*120 NEW TILES SPAIN",
  "ETNA BEIGE SAT RECT 120*120 NEW TILES SPAIN",
  "ETNA CREMA SAT RECT 120*120 NEW TILES SPAIN",
  "ETNA GRIS SAT RECT 120*120 NEW TILES SPAIN",
  "ETNA PERLA SAT RECT 120*120 NEW TILES SPAIN",
  "KUTA TURQUESA 33.3*33.3 NEW TILES SPAIN",
  "KUTA VERDE 33.3*33.3 NEW TILES SPAIN",
  "MARMI PERLA SAT RECT 60*120 NEW TILES SPAIN",
  "MARMI ALMOND SAT RECT 100*100 NEW TILES SPAIN",
  "MARMI ALMOND SAT RECT 60*120 NEW TILES SPAIN",
  "MARMI GRAFITO SAT RECT 100*100 NEW TILES SPAIN",
  "MARMI GRAFITO SAT RECT 60*120 NEW TILES SPAIN",
  "MARMI GRIS SAT RECT 100*100 NEW TILES SPAIN",
  "MARMI GRIS SAT RECT 60*120 NEW TILES SPAIN",
  "MARMI PERLA SAT RECT 100*100 NEW TILES SPAIN",
  "NINO BRILLO RECT 60*120 NEW TILES SPAIN",
  "NORUEGA ACACIA 60*120 NEW TILES SPAIN",
  "NORUEGA NUEZ 60*120 NEW TILES SPAIN",
];

/** Productos New Tiles generados a partir de los nombres oficiales. */
export const newTilesProducts: Product[] = NEW_TILES_NAMES.map(newTile);

export const products: Product[] = [
  // ── New Tiles ──────────────────────────────────────────────────────────────
  placeholder("New Tiles", "new-tiles", 1, "Pavimento porcelánico", "Pavimentos", "Piedra", "Ambiente con pavimento porcelánico de New Tiles en acabado piedra natural", "https://new-tiles.com/"),
  placeholder("New Tiles", "new-tiles", 2, "Porcelánico efecto mármol", "Porcelánico", "Mármol", "Salón con porcelánico de New Tiles en efecto mármol pulido", "https://new-tiles.com/"),
  placeholder("New Tiles", "new-tiles", 3, "Revestimiento cerámico", "Revestimientos", "Cemento", "Pared revestida con cerámica de New Tiles en acabado cemento mate", "https://new-tiles.com/"),
  placeholder("New Tiles", "new-tiles", 4, "Pavimento efecto madera", "Pavimentos", "Madera", "Estancia con pavimento cerámico de New Tiles en efecto madera cálido", "https://new-tiles.com/"),
  placeholder("New Tiles", "new-tiles", 5, "Colección minimal", "Revestimientos", "Minimal", "Espacio minimalista con revestimiento cerámico claro de New Tiles", "https://new-tiles.com/"),

  // Catálogo New Tiles (40 referencias generadas desde NEW_TILES_NAMES)
  ...newTilesProducts,

  // ── GeoTiles ───────────────────────────────────────────────────────────────
  placeholder("GeoTiles", "geotiles", 1, "Porcelánico gran formato", "Gran formato", "Mármol", "Pared continua en gran formato de GeoTiles con efecto mármol veteado", "https://www.geotiles.com/"),
  placeholder("GeoTiles", "geotiles", 2, "Pavimento gran formato", "Gran formato", "Piedra", "Suelo en gran formato de GeoTiles con acabado piedra natural", "https://www.geotiles.com/"),
  placeholder("GeoTiles", "geotiles", 3, "Revestimiento cemento", "Revestimientos", "Cemento", "Revestimiento cerámico de GeoTiles en acabado cemento industrial", "https://www.geotiles.com/"),
  placeholder("GeoTiles", "geotiles", 4, "Colección porcelánica", "Porcelánico", "Minimal", "Ambiente neutro con porcelánico minimalista de GeoTiles", "https://www.geotiles.com/"),
  placeholder("GeoTiles", "geotiles", 5, "Porcelánico para exterior", "Exterior y terrazas", "Exterior", "Terraza exterior con porcelánico antideslizante de GeoTiles", "https://www.geotiles.com/"),

  // ── Ecoceramic ─────────────────────────────────────────────────────────────
  placeholder("Ecoceramic", "ecoceramic", 1, "Porcelánico efecto mármol", "Porcelánico", "Mármol", "Estancia elegante con porcelánico de Ecoceramic en efecto mármol", "https://www.ecoceramic.es/"),
  placeholder("Ecoceramic", "ecoceramic", 2, "Pavimento efecto madera", "Pavimentos", "Madera", "Pavimento cerámico de Ecoceramic en efecto madera natural", "https://www.ecoceramic.es/"),
  placeholder("Ecoceramic", "ecoceramic", 3, "Colección cemento", "Revestimientos", "Cemento", "Revestimiento de Ecoceramic en acabado cemento contemporáneo", "https://www.ecoceramic.es/"),
  placeholder("Ecoceramic", "ecoceramic", 4, "Ambiente mediterráneo", "Revestimientos", "Mediterráneo", "Pared cerámica de Ecoceramic con carácter mediterráneo cálido", "https://www.ecoceramic.es/"),
  placeholder("Ecoceramic", "ecoceramic", 5, "Gran formato continuo", "Gran formato", "Minimal", "Superficie continua en gran formato de Ecoceramic, estilo minimal", "https://www.ecoceramic.es/"),

  // ── KTL Cerámica ───────────────────────────────────────────────────────────
  placeholder("KTL Cerámica", "ktl-ceramica", 1, "Slab efecto mármol", "Gran formato", "Mármol", "Slab de gran formato de KTL Cerámica con efecto mármol pulido", "https://ktlceramica.com/"),
  placeholder("KTL Cerámica", "ktl-ceramica", 2, "Porcelánico cemento", "Porcelánico", "Cemento", "Porcelánico de KTL Cerámica en acabado cemento mate", "https://ktlceramica.com/"),
  placeholder("KTL Cerámica", "ktl-ceramica", 3, "Revestimiento minimal", "Revestimientos", "Minimal", "Revestimiento claro y minimalista de KTL Cerámica", "https://ktlceramica.com/"),
  placeholder("KTL Cerámica", "ktl-ceramica", 4, "Pavimento efecto piedra", "Pavimentos", "Piedra", "Pavimento porcelánico de KTL Cerámica en efecto piedra natural", "https://ktlceramica.com/"),
  placeholder("KTL Cerámica", "ktl-ceramica", 5, "Gran formato arquitectónico", "Gran formato", "Cemento", "Gran formato de KTL Cerámica para proyectos arquitectónicos", "https://ktlceramica.com/"),

  // ── Coycama (muebles de baño) ──────────────────────────────────────────────
  placeholder("Coycama", "coycama", 1, "Mueble de baño", "Muebles de baño", "Baño", "Mueble de baño suspendido de Coycama con lavabo integrado", "https://coycama.com/"),
  placeholder("Coycama", "coycama", 2, "Conjunto de lavabo", "Muebles de baño", "Baño", "Conjunto de lavabo y mueble de Coycama en baño contemporáneo", "https://coycama.com/"),
  placeholder("Coycama", "coycama", 3, "Espejo de baño", "Muebles de baño", "Baño", "Espejo de baño de Coycama con iluminación integrada", "https://coycama.com/"),
  placeholder("Coycama", "coycama", 4, "Ambiente baño", "Baños", "Baño", "Ambiente de baño completo equipado con mobiliario de Coycama", "https://coycama.com/"),

  // ── Schmidt (cocinas y mobiliario) ─────────────────────────────────────────
  placeholder("Schmidt", "schmidt", 1, "Cocina a medida", "Cocinas", "Cocina", "Cocina a medida de Schmidt con diseño integral y líneas limpias", "https://intl.home-design.schmidt/en"),
  placeholder("Schmidt", "schmidt", 2, "Ambiente cocina", "Cocinas", "Cocina", "Ambiente de cocina contemporánea diseñada por Schmidt", "https://intl.home-design.schmidt/en"),
  placeholder("Schmidt", "schmidt", 3, "Mobiliario a medida", "Cocinas", "Cocina", "Mobiliario interior a medida de Schmidt para espacios de vida", "https://intl.home-design.schmidt/en"),
  placeholder("Schmidt", "schmidt", 4, "Armario a medida", "Cocinas", "Cocina", "Armario a medida de Schmidt con acabado cálido y funcional", "https://intl.home-design.schmidt/en"),

  // ── Gaboli Luigi (grifería y accesorios) ───────────────────────────────────
  placeholder("Gaboli Luigi", "gaboli-luigi", 1, "Grifería de baño", "Grifería y accesorios", "Baño", "Grifería de baño italiana de Gaboli Luigi sobre lavabo de diseño", "https://gl-gaboliluigi.it/"),
  placeholder("Gaboli Luigi", "gaboli-luigi", 2, "Mezclador monomando", "Grifería y accesorios", "Baño", "Mezclador monomando de Gaboli Luigi en acabado cromado", "https://gl-gaboliluigi.it/"),
  placeholder("Gaboli Luigi", "gaboli-luigi", 3, "Conjunto de ducha", "Grifería y accesorios", "Baño", "Conjunto de grifería de ducha de Gaboli Luigi en baño contemporáneo", "https://gl-gaboliluigi.it/"),
  placeholder("Gaboli Luigi", "gaboli-luigi", 4, "Accesorios de baño", "Grifería y accesorios", "Baño", "Accesorios de baño de Gaboli Luigi con acabado de diseño italiano", "https://gl-gaboliluigi.it/"),
];

// Filtros disponibles para la galería (orden de aparición en la UI).
export const categoryFilters: ProductCategory[] = [
  "Pavimentos",
  "Revestimientos",
  "Porcelánico",
  "Gran formato",
  "Baños",
  "Cocinas",
  "Muebles de baño",
  "Grifería y accesorios",
  "Exterior y terrazas",
];

export const finishFilters: Finish[] = [
  "Mármol",
  "Piedra",
  "Cemento",
  "Madera",
  "Color",
  "Minimal",
  "Mediterráneo",
  "Baño",
  "Cocina",
  "Exterior",
];

/** Tamaños/formatos disponibles (orden preferente; solo los que existen). */
const SIZE_ORDER = ["60x120", "100x100", "120x120", "33.3x33.3"];
export const sizeFilters: string[] = SIZE_ORDER.filter((s) =>
  products.some((p) => p.size === s),
);

/** Colecciones de una marca (orden de aparición), sin duplicados. */
export const collectionsByBrand = (brandSlug: string): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of products) {
    if (p.brandSlug === brandSlug && p.collection && !seen.has(p.collection)) {
      seen.add(p.collection);
      out.push(p.collection);
    }
  }
  return out;
};

/**
 * ¿El producto usa un placeholder GENERADO (tarjeta de diseño) en vez de una
 * imagen real? Cierto cuando la ruta apunta a /brands/{slug}/placeholders/…
 * (si más adelante se coloca un .webp real en esa ruta, se mostrará solo).
 */
export const isGeneratedPlaceholder = (p: Product): boolean =>
  p.image.startsWith("/brands/") && p.image.includes("/placeholders/");

/** Productos de una marca concreta. */
export const productsByBrand = (brandSlug: string) =>
  products.filter((p) => p.brandSlug === brandSlug);
