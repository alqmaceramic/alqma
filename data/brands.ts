/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CATÁLOGO DE MARCAS
 * ─────────────────────────────────────────────────────────────────────────────
 *  Nota de estructura: el proyecto NO usa carpeta `src/`. Por coherencia con la
 *  estructura existente, los datos viven en `data/` (alias `@/data/...`).
 *
 *  Cada marca define su visual principal. Mientras no haya imágenes reales,
 *  `visual` apunta a un placeholder local en /public/placeholders.
 *
 *  Cuando ejecutes el scraper + optimizador, sustituye:
 *    visual: "/placeholders/xxx.svg"  ->  visual: "/brands/{slug}/{slug}-hero-01.webp"
 *  (o edítalo a mano). Ver /asset-report/brand-assets-report.md
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type BrandStatus = "active" | "needs-url-confirmation";

export interface Brand {
  /** Identificador en kebab-case. Define también la carpeta /public/brands/{slug}/ */
  slug: string;
  name: string;
  /** Categoría corta mostrada en la tarjeta */
  category: string;
  /** Texto de marketing en español (sin inventar datos específicos) */
  description: string;
  /** Web oficial. `null` si está pendiente de verificar */
  officialUrl: string | null;
  status: BrandStatus;
  /**
   * Visual principal de la marca (hero/tarjeta).
   * TODO: reemplazar por imagen real -> "/brands/{slug}/{slug}-hero-01.webp"
   */
  visual: string;
  /** Aviso interno para el equipo (no se muestra en la web) */
  note?: string;
}

export const brands: Brand[] = [
  {
    slug: "new-tiles",
    name: "New Tiles",
    category: "Cerámica · Porcelánico",
    description:
      "Pavimentos, revestimientos y porcelánico de líneas actuales para proyectos contemporáneos y versátiles.",
    officialUrl: "https://new-tiles.com/",
    status: "active",
    visual: "/placeholders/minimal.svg",
  },
  {
    slug: "geotiles",
    name: "GeoTiles",
    category: "Pavimento y revestimiento · Gran formato",
    description:
      "Cerámica de pared y suelo en porcelánico y gran formato, con carácter arquitectónico y acabados naturales.",
    officialUrl: "https://www.geotiles.com/",
    status: "active",
    visual: "/placeholders/piedra.svg",
  },
  {
    slug: "ecoceramic",
    name: "Ecoceramic",
    category: "Porcelánico · Colecciones",
    description:
      "Colecciones de porcelánico para suelo y pared, con gran formato y acabados que combinan diseño y durabilidad.",
    officialUrl: "https://www.ecoceramic.es/",
    status: "active",
    visual: "/placeholders/marmol.svg",
  },
  {
    slug: "ktl-ceramica",
    name: "KTL Cerámica",
    category: "Porcelánico · Slabs y gran formato",
    description:
      "Porcelánico técnico, revestimientos y grandes formatos (slabs) para superficies continuas de alto rendimiento.",
    officialUrl: "https://ktlceramica.com/",
    status: "active",
    visual: "/placeholders/cemento.svg",
  },
  {
    slug: "coycama",
    name: "Coycama",
    category: "Muebles de baño",
    description:
      "Mobiliario de baño, lavabos, espejos y armarios con un enfoque funcional y de diseño cuidado.",
    officialUrl: "https://coycama.com/",
    status: "active",
    visual: "/placeholders/bano.svg",
  },
  {
    slug: "schmidt",
    name: "Schmidt",
    category: "Cocinas y mobiliario a medida",
    description:
      "Cocinas, armarios y mobiliario interior a medida, con un diseño integral y personalizado para cada espacio.",
    officialUrl: "https://intl.home-design.schmidt/en",
    status: "active",
    visual: "/placeholders/cocina.svg",
  },
  {
    slug: "gaboli-luigi",
    name: "Gaboli Luigi",
    category: "Grifería y accesorios de baño",
    description:
      "Grifería y accesorios de baño de fabricación italiana, complemento de diseño para baños contemporáneos.",
    officialUrl: "https://gl-gaboliluigi.it/",
    status: "active",
    visual: "/placeholders/bano.svg",
    note: "Producto complementario (grifería/accesorios), no cerámica.",
  },

  // ───────────────────────────────────────────────────────────────────────────
  //  MARCAS PENDIENTES DE CONFIRMAR  (se muestran como tarjeta, sin productos)
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: "montana-sl",
    name: "Montana SL",
    category: "Pendiente de confirmar",
    description:
      "Marca colaboradora pendiente de verificación. Añade la web oficial para activar su catálogo.",
    officialUrl: null, // TODO: AÑADE AQUÍ LA URL OFICIAL DE MONTANA SL
    status: "needs-url-confirmation",
    visual: "/placeholders/minimal.svg",
    note: "URL desconocida. El usuario debe indicar la web oficial antes de recopilar imágenes.",
  },
  {
    slug: "dugres-ceramicas",
    name: "Dugres Cerámicas",
    category: "Pendiente de confirmar",
    description:
      "Posible confusión con «Dual Gres» (https://dualgres.com/). Confirma la marca y web correctas antes de descargar.",
    officialUrl: null, // TODO: CONFIRMA -> ¿Dugres? ¿Dual Gres (https://dualgres.com/)? ¿Otra?
    status: "needs-url-confirmation",
    visual: "/placeholders/cemento.svg",
    note: "Verificar identidad: Dugres vs Dual Gres (dualgres.com) u otra marca.",
  },
];

/** Marcas con web confirmada y listas para recopilar imágenes. */
export const activeBrands = brands.filter((b) => b.status === "active");

/** Marcas que requieren confirmación manual de URL. */
export const pendingBrands = brands.filter(
  (b) => b.status === "needs-url-confirmation",
);

/** Búsqueda rápida por slug. */
export const brandBySlug = (slug: string) =>
  brands.find((b) => b.slug === slug);
