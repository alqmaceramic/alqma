"use client";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  i18n — Internacionalización ligera (ES / EN / AR) con soporte RTL para árabe.
 * ─────────────────────────────────────────────────────────────────────────────
 *  - Sin dependencias externas: contexto de React + diccionarios.
 *  - Persiste el idioma en localStorage y aplica lang/dir al <html>.
 *  - Los textos de UI están tipados (paridad entre idiomas garantizada).
 *  - Los mapas de datos (títulos de producto, categorías, acabados, marcas) usan
 *    la cadena en español como clave; si falta traducción, se muestra el español.
 *
 *  Para añadir/editar traducciones: edita los objetos `es`, `en`, `ar` de abajo.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

export type Lang = "es" | "en" | "ar";
export const LANGS: { code: Lang; label: string; native: string }[] = [
  { code: "es", label: "ES", native: "Español" },
  { code: "en", label: "EN", native: "English" },
  { code: "ar", label: "AR", native: "العربية" },
];

// ── Español (idioma base) ────────────────────────────────────────────────────
const es = {
  navLabels: ["Categorías", "Galería", "Catálogo", "Nosotros", "Contacto"],
  cta: {
    contactar: "Contactar",
    verColecciones: "Ver colecciones",
    verProductos: "Ver productos",
    solicitarInfo: "Solicitar información",
    enviarConsulta: "Enviar consulta",
    restablecer: "Restablecer filtros",
  },
  hero: {
    eyebrow: "Cerámica de autor · Diseño mediterráneo",
    title: "Cerámica, baños y mobiliario para espacios que inspiran",
    subtitle:
      "Trabajamos con marcas seleccionadas como New Tiles, GeoTiles, Ecoceramic, KTL Cerámica, Coycama, Schmidt y Gaboli Luigi para ofrecer soluciones elegantes, duraderas y contemporáneas.",
  },
  brandsSection: {
    eyebrow: "Partners de confianza",
    title: "Marcas con las que trabajamos",
    subtitle:
      "Cerámica, baños, cocinas y grifería de fabricantes seleccionados por su diseño, calidad y fiabilidad.",
    webPendiente: "Web pendiente",
  },
  categoriesSection: {
    eyebrow: "Catálogo",
    title: "Categorías de producto",
    subtitle:
      "Desde pavimentos técnicos hasta revestimientos de gran formato: soluciones para cada superficie y ambiente.",
  },
  gallery: {
    eyebrow: "Galería de colecciones",
    title: "Explora por tipo, colección y acabado",
    subtitle:
      "Elige un tipo de producto y descubre la solución ideal para cada espacio.",
    filterMarca: "Tipo",
    filterCategoria: "Categoría",
    filterAcabado: "Acabado",
    filterTamano: "Tamaño",
    filterColeccion: "Colección",
    todas: "Todas",
    todos: "Todos",
    noResults: "No hay resultados para esta combinación de filtros.",
    demoBadge: "Imagen demo",
    searchPlaceholder: "Buscar por marca, producto, colección…",
    filters: "Filtros",
    selectionTitle: "Materiales del ambiente",
    selectionHint: "Mostrando solo los materiales de este ambiente.",
    viewAll: "Ver todo el catálogo",
  },
  brandPage: {
    eyebrow: "Catálogo de marca",
    products: "productos",
    subtitle:
      "Explora el catálogo porcelánico de New Tiles por colección, tamaño y acabado.",
    backHome: "Volver al inicio",
  },
  inspiration: {
    eyebrow: "Galería",
    title: "Ambientes con nuestras cerámicas",
    subtitle:
      "Proyectos reales donde puedes ver los azulejos del catálogo aplicados en cada espacio.",
    usedTilesTitle: "Productos utilizados",
    usedTile: "Producto utilizado",
    notSpecified: "Productos utilizados no especificados",
    filterBrand: "Marca usada",
    filterProduct: "Producto usado",
    viewMaterials: "Ver materiales",
    inThisSpace: "Materiales de este ambiente",
    viewInCatalog: "Ver ficha en el catálogo",
    findInCatalog: "Buscar estos materiales en el catálogo",
    swipeHint: "Desliza",
  },
  tour: {
    dragHint: "Arrastra para explorar el espacio",
    loading: "Cargando panorámica…",
    scenes: "Vistas",
    gyroOn: "Activar movimiento",
    gyroOff: "Desactivar movimiento",
    fullscreen: "Pantalla completa",
    exitFullscreen: "Salir de pantalla completa",
    badge: "Visor 360º",
  },
  visualizer: {
    open: "Ver en un ambiente",
    title: "Visualizador de ambientes",
    subtitle: "Así se ve este material aplicado en un espacio real.",
    floor: "Suelo",
    wall: "Pared",
    both: "Suelo y pared",
    rooms: ["Baño", "Salón", "Cocina"],
    disclaimer: "Vista orientativa — el tono y la junta reales pueden variar.",
    slots: {
      vanity: "Mueble y espejo",
      toilet: "Inodoro",
      shower: "Ducha",
    },
    addTo: "Añadir",
    plaster: "Yeso (sin azulejo)",
    studio: "Estudio",
    vertical: "Vertical",
    horizontal: "Horizontal",
    scale: "Escala",
    grout: "Junta",
    groutWidth: "Grosor",
    choosePrefix: "Elige del catálogo",
    emptyType: "Aún no hay productos de este tipo en el catálogo.",
    remove: "Quitar",
    selectedTitle: "Seleccionado para este ambiente",
    viewSelection: "Ver la selección en el catálogo",
  },
  catalogPage: {
    eyebrow: "Área profesional",
    title: "Catálogo completo de productos",
    subtitle:
      "Todas las referencias por tipo, colección, acabado y tamaño. Pensado para arquitectos, interioristas y profesionales del proyecto.",
    back: "Volver al inicio",
  },
  modal: {
    categoria: "Categoría",
    coleccion: "Colección",
    tamano: "Tamaño",
    acabado: "Acabado",
    usoSugerido: "Uso sugerido",
    demo: "Imagen de muestra · pendiente de material oficial",
  },
  about: {
    eyebrow: "Quiénes somos",
    title: "Diseño, durabilidad y asesoramiento personalizado",
    body:
      "Seleccionamos cerámica de alta calidad para proyectos residenciales, comerciales y arquitectónicos. Nuestro enfoque combina diseño, durabilidad y asesoramiento personalizado.",
    stat1: "Marcas seleccionadas",
    stat2: "Categorías de producto",
    stat3: "Asesoramiento a medida",
  },
  why: {
    eyebrow: "Nuestro valor",
    title: "¿Por qué elegirnos?",
    subtitle:
      "Una propuesta integral que une producto, criterio estético y acompañamiento en cada fase del proyecto.",
    items: [
      {
        title: "Calidad seleccionada",
        description:
          "Trabajamos únicamente con materiales y marcas que cumplen nuestros estándares de durabilidad y diseño.",
      },
      {
        title: "Asesoramiento profesional",
        description:
          "Acompañamos cada proyecto con orientación técnica y estética personalizada de principio a fin.",
      },
      {
        title: "Estilo mediterráneo y contemporáneo",
        description:
          "Una estética cálida y atemporal que combina la tradición del sur con el diseño actual.",
      },
      {
        title: "Soluciones para interior y exterior",
        description:
          "Cerámica versátil pensada para responder a cualquier ambiente y condición de uso.",
      },
      {
        title: "Marcas de confianza",
        description:
          "New Tiles, GeoTiles, Ecoceramic, KTL Cerámica, Coycama, Schmidt y Gaboli Luigi respaldan nuestro catálogo.",
      },
    ],
  },
  contact: {
    eyebrow: "Contacto",
    title: "Hablemos de tu próximo proyecto",
    subtitle:
      "¿Buscas una colección concreta? Envíanos una consulta y te ayudamos a encontrar la mejor solución para tu proyecto.",
    nombre: "Nombre",
    email: "Email",
    telefono: "Teléfono",
    mensaje: "Mensaje",
    phNombre: "Tu nombre",
    phEmail: "tu@email.com",
    phTelefono: "+218 91-3147701",
    phMensaje: "Cuéntanos sobre tu proyecto",
    successTitle: "¡Gracias por tu consulta!",
    successBody:
      "Hemos recibido tu mensaje y te responderemos lo antes posible.",
    direccion: "Dirección",
  },
  footer: {
    tagline:
      "Cerámica premium para espacios que inspiran. Diseño mediterráneo y contemporáneo para proyectos con carácter.",
    navHeading: "Navegación",
    marcasHeading: "Marcas",
    contactoHeading: "Contacto",
    rights: "Todos los derechos reservados.",
    legal: "Aviso legal",
    privacy: "Privacidad",
  },
  // Lista de la sección "Categorías" (orden = lib/content.ts → categories)
  categoriesList: [
    { title: "Pavimentos", description: "Suelos resistentes con acabados naturales para cada estancia." },
    { title: "Revestimientos", description: "Paredes con textura, color y profundidad arquitectónica." },
    { title: "Porcelánico", description: "Máxima durabilidad técnica con apariencia premium." },
    { title: "Gran formato", description: "Superficies continuas que amplían visualmente el espacio." },
    { title: "Baños", description: "Ambientes de baño completos, elegantes y funcionales." },
    { title: "Cocinas", description: "Cocinas a medida con materiales sofisticados y duraderos." },
    { title: "Muebles de baño", description: "Mobiliario, lavabos y espejos para equipar el baño." },
    { title: "Grifería y accesorios", description: "Grifería y complementos de diseño para el baño." },
    { title: "Exterior y terrazas", description: "Antideslizante y resistente para espacios al aire libre." },
  ],
  // ── Mapas de datos (clave = español). Tipados laxos: fallback al español. ──
  categoryLabels: {
    Pavimentos: "Pavimentos",
    Revestimientos: "Revestimientos",
    "Porcelánico": "Porcelánico",
    "Gran formato": "Gran formato",
    "Baños": "Baños",
    Cocinas: "Cocinas",
    "Muebles de baño": "Muebles de baño",
    "Grifería y accesorios": "Grifería y accesorios",
    "Fixtures and Accessories": "Grifería y accesorios",
    "Exterior y terrazas": "Exterior y terrazas",
  } as Record<string, string>,
  finishLabels: {
    "Mármol": "Mármol",
    Piedra: "Piedra",
    Cemento: "Cemento",
    Madera: "Madera",
    Minimal: "Minimal",
    "Mediterráneo": "Mediterráneo",
    "Baño": "Baño",
    Cocina: "Cocina",
    Exterior: "Exterior",
    Color: "Color",
    "Color / Exterior": "Color / Exterior",
    General: "General",
  } as Record<string, string>,
  // Tipos de producto (carpetas de primer nivel de /active-products).
  typeLabels: {
    "Cerámica": "Cerámica",
    "Grifería": "Grifería",
    "Muebles de baño": "Muebles de baño",
  } as Record<string, string>,
  suggestedUse: {
    Pavimentos: "Recomendado para suelos de interior de alto tránsito.",
    Revestimientos: "Ideal para paredes de salón, baño o zonas de diseño.",
    "Porcelánico": "Apto para suelo y pared, residencial y comercial.",
    "Gran formato": "Perfecto para superficies continuas y encimeras.",
    "Baños": "Pensado para ambientes de baño completos.",
    Cocinas: "Diseño a medida para cocinas y zonas de office.",
    "Muebles de baño": "Mobiliario funcional para equipar el baño.",
    "Grifería y accesorios": "Complemento de diseño para baño y lavabo.",
    "Exterior y terrazas": "Antideslizante y resistente para espacios exteriores.",
  } as Record<string, string>,
  productTitles: {} as Record<string, string>, // español = identidad
  brandMeta: {} as Record<string, { category: string; description: string }>,
};

export type Dict = typeof es;

// ── English ──────────────────────────────────────────────────────────────────
const en: Dict = {
  navLabels: ["Categories", "Gallery", "Catalogue", "About", "Contact"],
  cta: {
    contactar: "Contact",
    verColecciones: "View collections",
    verProductos: "View products",
    solicitarInfo: "Request information",
    enviarConsulta: "Send inquiry",
    restablecer: "Reset filters",
  },
  hero: {
    eyebrow: "Designer ceramics · Mediterranean design",
    title: "Ceramics, bathrooms and furniture for spaces that inspire",
    subtitle:
      "We work with selected brands such as New Tiles, GeoTiles, Ecoceramic, KTL Cerámica, Coycama, Schmidt and Gaboli Luigi to offer elegant, durable and contemporary solutions.",
  },
  brandsSection: {
    eyebrow: "Trusted partners",
    title: "Brands we work with",
    subtitle:
      "Ceramics, bathrooms, kitchens and taps from manufacturers selected for their design, quality and reliability.",
    webPendiente: "URL pending",
  },
  categoriesSection: {
    eyebrow: "Catalogue",
    title: "Product categories",
    subtitle:
      "From technical flooring to large-format wall tiles: solutions for every surface and space.",
  },
  gallery: {
    eyebrow: "Collections gallery",
    title: "Explore by type, collection and finish",
    subtitle:
      "Pick a product type and find the ideal solution for each space.",
    filterMarca: "Type",
    filterCategoria: "Category",
    filterAcabado: "Finish",
    filterTamano: "Size",
    filterColeccion: "Collection",
    todas: "All",
    todos: "All",
    noResults: "No results for this filter combination.",
    demoBadge: "Demo image",
    searchPlaceholder: "Search by brand, product, collection…",
    filters: "Filters",
    selectionTitle: "Materials from this space",
    selectionHint: "Showing only the materials from this space.",
    viewAll: "View full catalogue",
  },
  brandPage: {
    eyebrow: "Brand catalogue",
    products: "products",
    subtitle:
      "Explore the New Tiles porcelain catalogue by collection, size and finish.",
    backHome: "Back to home",
  },
  inspiration: {
    eyebrow: "Gallery",
    title: "Spaces with our ceramics",
    subtitle:
      "Real projects where you can see the catalogue tiles applied in each space.",
    usedTilesTitle: "Tiles used",
    usedTile: "Tile used",
    notSpecified: "Tiles used not specified",
    filterBrand: "Brand used",
    filterProduct: "Product used",
    viewMaterials: "View materials",
    inThisSpace: "Materials in this space",
    viewInCatalog: "View in catalogue",
    findInCatalog: "Find these materials in the catalogue",
    swipeHint: "Swipe",
  },
  tour: {
    dragHint: "Drag to explore the space",
    loading: "Loading panorama…",
    scenes: "Views",
    gyroOn: "Enable motion",
    gyroOff: "Disable motion",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    badge: "360° viewer",
  },
  visualizer: {
    open: "See it in a room",
    title: "Room visualizer",
    subtitle: "This is how the material looks applied in a real space.",
    floor: "Floor",
    wall: "Wall",
    both: "Floor & wall",
    rooms: ["Bathroom", "Living room", "Kitchen"],
    disclaimer: "Indicative preview — real tone and grout may vary.",
    slots: {
      vanity: "Vanity & mirror",
      toilet: "Toilet",
      shower: "Shower",
    },
    addTo: "Add",
    plaster: "Plaster (no tile)",
    studio: "Studio",
    vertical: "Vertical",
    horizontal: "Horizontal",
    scale: "Scale",
    grout: "Grout",
    groutWidth: "Width",
    choosePrefix: "Choose from the catalogue",
    emptyType: "No products of this type in the catalogue yet.",
    remove: "Remove",
    selectedTitle: "Selected for this space",
    viewSelection: "View selection in the catalogue",
  },
  catalogPage: {
    eyebrow: "Professional area",
    title: "Full product catalogue",
    subtitle:
      "Every reference by type, collection, finish and size. Built for architects, interior designers and project professionals.",
    back: "Back to home",
  },
  modal: {
    categoria: "Category",
    coleccion: "Collection",
    tamano: "Size",
    acabado: "Finish",
    usoSugerido: "Suggested use",
    demo: "Sample image · awaiting official material",
  },
  about: {
    eyebrow: "Who we are",
    title: "Design, durability and personalised advice",
    body:
      "We select high-quality ceramics for residential, commercial and architectural projects. Our approach combines design, durability and personalised advice.",
    stat1: "Selected brands",
    stat2: "Product categories",
    stat3: "Tailored advice",
  },
  why: {
    eyebrow: "Our value",
    title: "Why choose us?",
    subtitle:
      "A complete proposition uniting product, aesthetic judgement and support at every project phase.",
    items: [
      {
        title: "Selected quality",
        description:
          "We work only with materials and brands that meet our durability and design standards.",
      },
      {
        title: "Professional advice",
        description:
          "We support each project with personalised technical and aesthetic guidance from start to finish.",
      },
      {
        title: "Mediterranean and contemporary style",
        description:
          "A warm, timeless aesthetic that blends southern tradition with modern design.",
      },
      {
        title: "Indoor and outdoor solutions",
        description:
          "Versatile ceramics designed for any setting and condition of use.",
      },
      {
        title: "Trusted brands",
        description:
          "New Tiles, GeoTiles, Ecoceramic, KTL Cerámica, Coycama, Schmidt and Gaboli Luigi back our catalogue.",
      },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Let's talk about your next project",
    subtitle:
      "Looking for a specific collection? Send us an inquiry and we'll help you find the best solution for your project.",
    nombre: "Name",
    email: "Email",
    telefono: "Phone",
    mensaje: "Message",
    phNombre: "Your name",
    phEmail: "you@email.com",
    phTelefono: "+218 91-3147701",
    phMensaje: "Tell us about your project",
    successTitle: "Thanks for your inquiry!",
    successBody: "We've received your message and will reply as soon as possible.",
    direccion: "Address",
  },
  footer: {
    tagline:
      "Premium ceramics for spaces that inspire. Mediterranean and contemporary design for projects with character.",
    navHeading: "Navigation",
    marcasHeading: "Brands",
    contactoHeading: "Contact",
    rights: "All rights reserved.",
    legal: "Legal notice",
    privacy: "Privacy",
  },
  categoriesList: [
    { title: "Flooring", description: "Durable floors with natural finishes for every room." },
    { title: "Wall tiles", description: "Walls with texture, colour and architectural depth." },
    { title: "Porcelain", description: "Maximum technical durability with a premium look." },
    { title: "Large format", description: "Continuous surfaces that visually expand the space." },
    { title: "Bathrooms", description: "Complete bathroom spaces, elegant and functional." },
    { title: "Kitchens", description: "Custom kitchens with sophisticated, durable materials." },
    { title: "Bathroom furniture", description: "Furniture, washbasins and mirrors to fit out the bathroom." },
    { title: "Taps & accessories", description: "Taps and design complements for the bathroom." },
    { title: "Outdoor & terraces", description: "Slip-resistant and durable for outdoor spaces." },
  ],
  categoryLabels: {
    Pavimentos: "Flooring",
    Revestimientos: "Wall tiles",
    "Porcelánico": "Porcelain",
    "Gran formato": "Large format",
    "Baños": "Bathrooms",
    Cocinas: "Kitchens",
    "Muebles de baño": "Bathroom furniture",
    "Grifería y accesorios": "Taps & accessories",
    "Fixtures and Accessories": "Fixtures and Accessories",
    "Exterior y terrazas": "Outdoor & terraces",
    "Cerámica / Porcelánico": "Ceramic / Porcelain",
  },
  finishLabels: {
    "Mármol": "Marble",
    Piedra: "Stone",
    Cemento: "Cement",
    Madera: "Wood",
    Minimal: "Minimal",
    "Mediterráneo": "Mediterranean",
    "Baño": "Bathroom",
    Cocina: "Kitchen",
    Exterior: "Outdoor",
    Color: "Color",
    "Color / Exterior": "Color / Outdoor",
    General: "General",
  },
  typeLabels: {
    "Cerámica": "Ceramic",
    "Grifería": "Fixtures",
    "Muebles de baño": "Bathroom vanities",
  },
  suggestedUse: {
    Pavimentos: "Recommended for high-traffic indoor floors.",
    Revestimientos: "Ideal for living room, bathroom or feature walls.",
    "Porcelánico": "Suitable for floor and wall, residential and commercial.",
    "Gran formato": "Perfect for continuous surfaces and countertops.",
    "Baños": "Designed for complete bathroom spaces.",
    Cocinas: "Custom design for kitchens and dining areas.",
    "Muebles de baño": "Functional furniture to fit out the bathroom.",
    "Grifería y accesorios": "Design complement for bathroom and washbasin.",
    "Exterior y terrazas": "Slip-resistant and durable for outdoor spaces.",
  },
  productTitles: {
    "Pavimento porcelánico": "Porcelain flooring",
    "Porcelánico efecto mármol": "Marble-effect porcelain",
    "Revestimiento cerámico": "Ceramic wall tile",
    "Pavimento efecto madera": "Wood-effect flooring",
    "Colección minimal": "Minimal collection",
    "Porcelánico gran formato": "Large-format porcelain",
    "Pavimento gran formato": "Large-format flooring",
    "Revestimiento cemento": "Cement wall tile",
    "Colección porcelánica": "Porcelain collection",
    "Porcelánico para exterior": "Outdoor porcelain",
    "Colección cemento": "Cement collection",
    "Ambiente mediterráneo": "Mediterranean setting",
    "Gran formato continuo": "Continuous large format",
    "Slab efecto mármol": "Marble-effect slab",
    "Porcelánico cemento": "Cement porcelain",
    "Revestimiento minimal": "Minimal wall tile",
    "Pavimento efecto piedra": "Stone-effect flooring",
    "Gran formato arquitectónico": "Architectural large format",
    "Mueble de baño": "Bathroom cabinet",
    "Conjunto de lavabo": "Washbasin set",
    "Espejo de baño": "Bathroom mirror",
    "Ambiente baño": "Bathroom setting",
    "Cocina a medida": "Custom kitchen",
    "Ambiente cocina": "Kitchen setting",
    "Mobiliario a medida": "Custom furniture",
    "Armario a medida": "Custom wardrobe",
    "Grifería de baño": "Bathroom tap",
    "Mezclador monomando": "Single-lever mixer",
    "Conjunto de ducha": "Shower set",
    "Accesorios de baño": "Bathroom accessories",
    "Mezclador de lavabo": "Basin mixer",
    "Grifería monomando": "Single-lever tap",
    "Mueble suspendido": "Wall-hung unit",
  },
  brandMeta: {
    "new-tiles": { category: "Ceramics · Porcelain", description: "Flooring, wall tiles and porcelain with contemporary lines for versatile, modern projects." },
    geotiles: { category: "Floor & wall · Large format", description: "Wall and floor ceramics in porcelain and large format, with architectural character and natural finishes." },
    ecoceramic: { category: "Porcelain · Collections", description: "Porcelain collections for floor and wall, with large formats and finishes that combine design and durability." },
    "ktl-ceramica": { category: "Porcelain · Slabs & large format", description: "Technical porcelain, wall tiles and large slabs for high-performance continuous surfaces." },
    coycama: { category: "Bathroom furniture", description: "Bathroom furniture, washbasins, mirrors and cabinets with a functional, carefully designed approach." },
    schmidt: { category: "Kitchens & custom furniture", description: "Custom kitchens, wardrobes and interior furniture, with integral, personalised design for each space." },
    "gaboli-luigi": { category: "Bathroom taps & accessories", description: "Italian-made bathroom taps and accessories, a design complement for contemporary bathrooms." },
    "montana-sl": { category: "Pending confirmation", description: "Partner brand pending verification. Add the official website to activate its catalogue." },
    "dugres-ceramicas": { category: "Pending confirmation", description: "Possible confusion with 'Dual Gres' (https://dualgres.com/). Confirm the correct brand and website before downloading." },
  },
};

// ── العربية (Arabic — RTL) ───────────────────────────────────────────────────
const ar: Dict = {
  navLabels: ["الفئات", "المعرض", "الكتالوج", "من نحن", "اتصل"],
  cta: {
    contactar: "تواصل معنا",
    verColecciones: "استعرض المجموعات",
    verProductos: "عرض المنتجات",
    solicitarInfo: "اطلب معلومات",
    enviarConsulta: "إرسال الطلب",
    restablecer: "إعادة ضبط الفلاتر",
  },
  hero: {
    eyebrow: "سيراميك إسباني فاخر · طرابلس، ليبيا",
    title: "سيراميك إسباني فاخر لمساحاتٍ مُلهِمة في طرابلس",
    subtitle:
      "سيراميك وبورسلان إسباني وبلاط فاخر في طرابلس — أرضيات، وكسوات جدران، وحمّامات، ومطابخ. نعمل مع علاماتٍ إسبانية مختارة مثل New Tiles وGeoTiles وEcoceramic وKTL Cerámica وCoycama وSchmidt وGaboli Luigi لتقديم حلولٍ أنيقة ومتينة وعصرية لكل ليبيا.",
  },
  brandsSection: {
    eyebrow: "شركاء موثوقون",
    title: "العلامات التي نعمل معها",
    subtitle:
      "سيراميك وحمّامات ومطابخ وحنفيات من مصنّعين مختارين لتصميمهم وجودتهم وموثوقيتهم.",
    webPendiente: "الموقع قيد التأكيد",
  },
  categoriesSection: {
    eyebrow: "الكتالوج",
    title: "فئات السيراميك والبورسلان",
    subtitle:
      "من الأرضيات التقنية إلى الكسوات كبيرة الحجم: سيراميك وبلاط لكل سطح ومساحة في ليبيا.",
  },
  gallery: {
    eyebrow: "معرض المجموعات",
    title: "استكشف حسب النوع والمجموعة والتشطيب",
    subtitle: "اختر نوع المنتج واكتشف الحل المثالي لكل مساحة.",
    filterMarca: "النوع",
    filterCategoria: "الفئة",
    filterAcabado: "التشطيب",
    filterTamano: "المقاس",
    filterColeccion: "المجموعة",
    todas: "الكل",
    todos: "الكل",
    noResults: "لا توجد نتائج لهذه الفلاتر.",
    demoBadge: "صورة توضيحية",
    searchPlaceholder: "ابحث حسب العلامة أو المنتج أو المجموعة…",
    filters: "الفلاتر",
    selectionTitle: "مواد هذا الفضاء",
    selectionHint: "عرض مواد هذا الفضاء فقط.",
    viewAll: "عرض الكتالوج كامل",
  },
  brandPage: {
    eyebrow: "كتالوج العلامة",
    products: "منتجات",
    subtitle: "استكشف كتالوج بورسلان New Tiles حسب المجموعة والمقاس والتشطيب.",
    backHome: "العودة للرئيسية",
  },
  inspiration: {
    eyebrow: "المعرض",
    title: "أجواء مع سيراميكنا",
    subtitle: "مشاريع حقيقية ترى فيها بلاط الكتالوج مطبَّقًا في كل مساحة.",
    usedTilesTitle: "البلاط المستخدم",
    usedTile: "بلاط مستخدم",
    notSpecified: "البلاط المستخدم غير محدّد",
    filterBrand: "العلامة المستخدمة",
    filterProduct: "المنتج المستخدم",
    viewMaterials: "عرض المواد",
    inThisSpace: "مواد هذا الفضاء",
    viewInCatalog: "عرض في الكتالوج",
    findInCatalog: "ابحث عن هذه المواد في الكتالوج",
    swipeHint: "اسحب",
  },
  tour: {
    dragHint: "اسحب لاستكشاف المساحة",
    loading: "جارٍ تحميل البانوراما…",
    scenes: "الإطلالات",
    gyroOn: "تفعيل الحركة",
    gyroOff: "إيقاف الحركة",
    fullscreen: "ملء الشاشة",
    exitFullscreen: "الخروج من ملء الشاشة",
    badge: "عارض 360°",
  },
  visualizer: {
    open: "شاهده في مساحة",
    title: "محاكي المساحات",
    subtitle: "هكذا يبدو هذا المنتج مطبَّقًا في مساحة حقيقية.",
    floor: "الأرضية",
    wall: "الجدار",
    both: "الأرضية والجدار",
    rooms: ["حمّام", "صالة", "مطبخ"],
    disclaimer: "معاينة تقريبية — قد يختلف اللون والفواصل الفعلية.",
    slots: {
      vanity: "وحدة المغسلة والمرآة",
      toilet: "المرحاض",
      shower: "الدش",
    },
    addTo: "إضافة",
    plaster: "جبس (بدون بلاط)",
    studio: "استوديو",
    vertical: "عمودي",
    horizontal: "أفقي",
    scale: "المقياس",
    grout: "الجَبّانة",
    groutWidth: "السُّمك",
    choosePrefix: "اختر من الكتالوج",
    emptyType: "لا توجد منتجات من هذا النوع في الكتالوج بعد.",
    remove: "إزالة",
    selectedTitle: "المختار لهذه المساحة",
    viewSelection: "عرض الاختيار في الكتالوج",
  },
  catalogPage: {
    eyebrow: "منطقة المحترفين",
    title: "كتالوج المنتجات الكامل",
    subtitle:
      "كل المراجع حسب النوع والمجموعة والتشطيب والمقاس. مُعدّ للمعماريين ومصممي الديكور ومحترفي المشاريع.",
    back: "العودة للرئيسية",
  },
  modal: {
    categoria: "الفئة",
    coleccion: "المجموعة",
    tamano: "المقاس",
    acabado: "التشطيب",
    usoSugerido: "الاستخدام المقترح",
    demo: "صورة توضيحية · بانتظار المواد الرسمية",
  },
  about: {
    eyebrow: "من نحن",
    title: "تصميم ومتانة واستشارة مخصّصة",
    body:
      "نختار سيراميك عالي الجودة للمشاريع السكنية والتجارية والمعمارية. يجمع نهجنا بين التصميم والمتانة والاستشارة المخصّصة.",
    stat1: "علامات مختارة",
    stat2: "فئات المنتجات",
    stat3: "استشارة مخصّصة",
  },
  why: {
    eyebrow: "قيمتنا",
    title: "لماذا تختارنا؟",
    subtitle:
      "عرض متكامل يجمع المنتج والذوق الجمالي والمرافقة في كل مرحلة من المشروع.",
    items: [
      {
        title: "جودة مختارة",
        description:
          "نعمل فقط مع المواد والعلامات التي تلبّي معايير المتانة والتصميم لدينا.",
      },
      {
        title: "استشارة احترافية",
        description:
          "نرافق كل مشروع بإرشاد تقني وجمالي مخصّص من البداية إلى النهاية.",
      },
      {
        title: "أسلوب متوسطي وعصري",
        description:
          "جمالية دافئة وخالدة تمزج بين تقاليد الجنوب والتصميم الحديث.",
      },
      {
        title: "حلول للداخل والخارج",
        description:
          "سيراميك متعدد الاستخدامات مصمّم لأي بيئة وظرف استخدام.",
      },
      {
        title: "علامات موثوقة",
        description:
          "New Tiles وGeoTiles وEcoceramic وKTL Cerámica وCoycama وSchmidt وGaboli Luigi تدعم كتالوجنا.",
      },
    ],
  },
  contact: {
    eyebrow: "اتصل",
    title: "لنتحدّث عن مشروعك القادم",
    subtitle:
      "تبحث عن مجموعة معيّنة؟ أرسل لنا طلبك وسنساعدك في إيجاد أفضل حل لمشروعك.",
    nombre: "الاسم",
    email: "البريد الإلكتروني",
    telefono: "الهاتف",
    mensaje: "الرسالة",
    phNombre: "اسمك",
    phEmail: "you@email.com",
    phTelefono: "+218 91-3147701",
    phMensaje: "أخبرنا عن مشروعك",
    successTitle: "شكرًا على طلبك!",
    successBody: "لقد استلمنا رسالتك وسنرد في أقرب وقت ممكن.",
    direccion: "العنوان",
  },
  footer: {
    tagline:
      "سيراميك فاخر لمساحات مُلهِمة. تصميم متوسطي وعصري لمشاريع ذات طابع.",
    navHeading: "التنقّل",
    marcasHeading: "العلامات",
    contactoHeading: "اتصل",
    rights: "جميع الحقوق محفوظة.",
    legal: "إشعار قانوني",
    privacy: "الخصوصية",
  },
  categoriesList: [
    { title: "الأرضيات", description: "أرضيات متينة بتشطيبات طبيعية لكل غرفة." },
    { title: "كسوات الجدران", description: "جدران بملمس ولون وعمق معماري." },
    { title: "البورسلان", description: "أقصى متانة تقنية بمظهر فاخر." },
    { title: "الحجم الكبير", description: "أسطح متصلة توسّع المساحة بصريًا." },
    { title: "الحمّامات", description: "مساحات حمّام متكاملة، أنيقة وعملية." },
    { title: "المطابخ", description: "مطابخ حسب الطلب بمواد راقية ومتينة." },
    { title: "أثاث الحمّام", description: "أثاث ومغاسل ومرايا لتجهيز الحمّام." },
    { title: "الحنفيات والإكسسوارات", description: "حنفيات وإضافات تصميمية للحمّام." },
    { title: "الخارج والتراسات", description: "مقاوم للانزلاق ومتين للمساحات الخارجية." },
  ],
  categoryLabels: {
    Pavimentos: "الأرضيات",
    Revestimientos: "كسوات الجدران",
    "Porcelánico": "البورسلان",
    "Gran formato": "الحجم الكبير",
    "Baños": "الحمّامات",
    Cocinas: "المطابخ",
    "Muebles de baño": "أثاث الحمّام",
    "Grifería y accesorios": "الحنفيات والإكسسوارات",
    "Fixtures and Accessories": "الحنفيات والإكسسوارات",
    "Exterior y terrazas": "الخارج والتراسات",
    "Cerámica / Porcelánico": "سيراميك / بورسلان",
  },
  finishLabels: {
    "Mármol": "رخام",
    Piedra: "حجر",
    Cemento: "إسمنت",
    Madera: "خشب",
    Minimal: "مينيمال",
    "Mediterráneo": "متوسطي",
    "Baño": "حمّام",
    Cocina: "مطبخ",
    Exterior: "خارجي",
    Color: "ألوان",
    "Color / Exterior": "لون / خارجي",
    General: "عام",
  },
  typeLabels: {
    "Cerámica": "سيراميك",
    "Grifería": "حنفيات",
    "Muebles de baño": "أثاث الحمّام",
  },
  suggestedUse: {
    Pavimentos: "موصى به للأرضيات الداخلية كثيرة الاستخدام.",
    Revestimientos: "مثالي لجدران الصالة أو الحمّام أو المناطق المميّزة.",
    "Porcelánico": "مناسب للأرضيات والجدران، للمنازل والمحلات.",
    "Gran formato": "مثالي للأسطح المتصلة وأسطح العمل.",
    "Baños": "مصمَّم لمساحات حمّام متكاملة.",
    Cocinas: "تصميم حسب الطلب للمطابخ ومناطق الطعام.",
    "Muebles de baño": "أثاث عملي لتجهيز الحمّام.",
    "Grifería y accesorios": "إضافة تصميمية للحمّام والمغسلة.",
    "Exterior y terrazas": "مقاوم للانزلاق ومتين للمساحات الخارجية.",
  },
  productTitles: {
    "Pavimento porcelánico": "أرضية بورسلان",
    "Porcelánico efecto mármol": "بورسلان بتأثير الرخام",
    "Revestimiento cerámico": "كسوة سيراميك",
    "Pavimento efecto madera": "أرضية بتأثير الخشب",
    "Colección minimal": "مجموعة مينيمال",
    "Porcelánico gran formato": "بورسلان كبير الحجم",
    "Pavimento gran formato": "أرضية كبيرة الحجم",
    "Revestimiento cemento": "كسوة إسمنتية",
    "Colección porcelánica": "مجموعة بورسلان",
    "Porcelánico para exterior": "بورسلان خارجي",
    "Colección cemento": "مجموعة إسمنتية",
    "Ambiente mediterráneo": "أجواء متوسطية",
    "Gran formato continuo": "حجم كبير متصل",
    "Slab efecto mármol": "لوح بتأثير الرخام",
    "Porcelánico cemento": "بورسلان إسمنتي",
    "Revestimiento minimal": "كسوة مينيمال",
    "Pavimento efecto piedra": "أرضية بتأثير الحجر",
    "Gran formato arquitectónico": "حجم كبير معماري",
    "Mueble de baño": "خزانة حمّام",
    "Conjunto de lavabo": "طقم مغسلة",
    "Espejo de baño": "مرآة حمّام",
    "Ambiente baño": "أجواء حمّام",
    "Cocina a medida": "مطبخ حسب الطلب",
    "Ambiente cocina": "أجواء مطبخ",
    "Mobiliario a medida": "أثاث حسب الطلب",
    "Armario a medida": "خزانة حسب الطلب",
    "Grifería de baño": "حنفية حمّام",
    "Mezclador monomando": "خلّاط أحادي",
    "Conjunto de ducha": "طقم دش",
    "Accesorios de baño": "إكسسوارات حمّام",
    "Mezclador de lavabo": "خلّاط مغسلة",
    "Grifería monomando": "حنفية أحادية",
    "Mueble suspendido": "وحدة معلّقة",
  },
  brandMeta: {
    "new-tiles": { category: "سيراميك · بورسلان", description: "أرضيات وكسوات وبورسلان بخطوط عصرية لمشاريع حديثة ومتعددة الاستخدامات." },
    geotiles: { category: "أرضيات وجدران · حجم كبير", description: "سيراميك للجدران والأرضيات بالبورسلان والحجم الكبير، بطابع معماري وتشطيبات طبيعية." },
    ecoceramic: { category: "بورسلان · مجموعات", description: "مجموعات بورسلان للأرضيات والجدران، بأحجام كبيرة وتشطيبات تجمع بين التصميم والمتانة." },
    "ktl-ceramica": { category: "بورسلان · ألواح وحجم كبير", description: "بورسلان تقني وكسوات وألواح كبيرة لأسطح متصلة عالية الأداء." },
    coycama: { category: "أثاث الحمّام", description: "أثاث حمّام ومغاسل ومرايا وخزائن بنهج عملي وتصميم متقن." },
    schmidt: { category: "مطابخ وأثاث حسب الطلب", description: "مطابخ وخزائن وأثاث داخلي حسب الطلب، بتصميم متكامل ومخصّص لكل مساحة." },
    "gaboli-luigi": { category: "حنفيات وإكسسوارات الحمّام", description: "حنفيات وإكسسوارات حمّام إيطالية الصنع، إضافة تصميمية للحمّامات العصرية." },
    "montana-sl": { category: "قيد التأكيد", description: "علامة شريكة قيد التحقق. أضف الموقع الرسمي لتفعيل كتالوجها." },
    "dugres-ceramicas": { category: "قيد التأكيد", description: "احتمال خلط مع «Dual Gres» (https://dualgres.com/). أكّد العلامة والموقع الصحيحين قبل التنزيل." },
  },
};

const dictionaries: Record<Lang, Dict> = { es, en, ar };

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  dir: "ltr" | "rtl";
  d: Dict;
  /** Traduce un título de producto (clave en español). */
  pTitle: (es: string) => string;
  /** Traduce una categoría (clave en español). */
  pCat: (es: string) => string;
  /** Traduce un acabado (clave en español). */
  pFin: (es: string) => string;
  /** Traduce un tipo de producto (Cerámica, Grifería…). */
  pType: (es: string) => string;
  /** Devuelve {category, description} traducidos de una marca por slug. */
  brandMeta: (slug: string) => { category: string; description: string };
  /** Uso sugerido traducido según la categoría. */
  suggestUse: (cat: string) => string;
};

const LangContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Idioma por defecto: árabe (RTL) SIEMPRE que se abre la web. La elección del
  // usuario se recuerda solo durante la sesión (sessionStorage): se mantiene al
  // cambiar de pestaña/recargar, pero al abrir de nuevo vuelve a árabe.
  const [lang, setLangState] = useState<Lang>("ar");

  // Recupera el idioma elegido en esta sesión al montar.
  useEffect(() => {
    try {
      // Limpia la preferencia permanente antigua para no anular el árabe.
      localStorage.removeItem("lang");
    } catch {
      /* almacenamiento no disponible */
    }
    const saved = sessionStorage.getItem("lang") as Lang | null;
    if (saved && (["es", "en", "ar"] as Lang[]).includes(saved)) {
      setLangState(saved);
    }
  }, []);

  const dir: "ltr" | "rtl" = lang === "ar" ? "rtl" : "ltr";

  // El panel /admin es siempre inglés/LTR (su UI no se traduce); el resto del
  // sitio usa el idioma elegido. Así el árabe (RTL) no invierte el admin.
  const pathname = usePathname();
  const isAdmin = !!pathname && pathname.startsWith("/admin");
  const htmlLang = isAdmin ? "en" : lang;
  const htmlDir: "ltr" | "rtl" = isAdmin ? "ltr" : dir;

  // Aplica lang/dir al <html>. NO persiste aquí: guardar el valor por defecto
  // en este efecto sobrescribía la elección del usuario al montar (StrictMode
  // ejecuta los efectos dos veces). La persistencia ocurre solo en `setLang`.
  useEffect(() => {
    document.documentElement.lang = htmlLang;
    document.documentElement.dir = htmlDir;
  }, [htmlLang, htmlDir]);

  // Cambiar idioma: actualiza el estado y lo recuerda durante la sesión.
  const setLang = useCallback((value: Lang) => {
    setLangState(value);
    try {
      sessionStorage.setItem("lang", value);
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);

  const d = dictionaries[lang];

  const value: Ctx = {
    lang,
    setLang,
    dir,
    d,
    pTitle: (s) => d.productTitles[s] ?? s,
    pCat: (s) => d.categoryLabels[s] ?? s,
    pFin: (s) => d.finishLabels[s] ?? s,
    pType: (s) => d.typeLabels[s] ?? s,
    brandMeta: (slug) =>
      d.brandMeta[slug] ?? { category: "", description: "" },
    suggestUse: (cat) => d.suggestedUse[cat] ?? "",
  };

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useI18n debe usarse dentro de <LanguageProvider>");
  return ctx;
}
