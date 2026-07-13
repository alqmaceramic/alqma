/**
 * Contenido centralizado del sitio.
 * Edita aquí los textos, marcas, categorías y colecciones.
 * Sustituye los campos `image` por las rutas reales de tus fotos (p. ej. "/images/colecciones/piedra-natural.jpg").
 */

export type Brand = {
  name: string;
  tagline: string;
  description: string;
  /** TODO: sustituir por el logo real -> "/images/marcas/new-tile.svg" */
  logo?: string;
};

export type Category = {
  title: string;
  description: string;
  /** TODO: imagen representativa de la categoría */
  image: string;
};

export type Collection = {
  name: string;
  finish: string;
  /** TODO: render/foto de la colección */
  image: string;
};

export const brands: Brand[] = [
  {
    name: "New Tile",
    tagline: "Diseño contemporáneo",
    description:
      "Colecciones de líneas limpias y acabados actuales, pensadas para proyectos que buscan modernidad y versatilidad.",
  },
  {
    name: "Geo Tile",
    tagline: "Geometría y carácter",
    description:
      "Texturas y formatos con personalidad arquitectónica, ideales para crear espacios singulares con identidad propia.",
  },
  {
    name: "Cifire Cerámica",
    tagline: "Tradición cerámica",
    description:
      "Cerámica de fabricación cuidada que combina durabilidad y estética cálida para interiores y exteriores.",
  },
];

// Categorías de producto. Las imágenes usan placeholders locales (sin hotlink).
// TODO: sustituir `image` por una foto real -> "/brands/{slug}/...webp" o "/images/categorias/...".
export const categories: Category[] = [
  {
    title: "Pavimentos",
    description: "Suelos resistentes con acabados naturales para cada estancia.",
    image: "/placeholders/piedra.svg",
  },
  {
    title: "Revestimientos",
    description: "Paredes con textura, color y profundidad arquitectónica.",
    image: "/placeholders/cemento.svg",
  },
  {
    title: "Porcelánico",
    description: "Máxima durabilidad técnica con apariencia premium.",
    image: "/placeholders/marmol.svg",
  },
  {
    title: "Gran formato",
    description: "Superficies continuas que amplían visualmente el espacio.",
    image: "/placeholders/minimal.svg",
  },
  {
    title: "Baños",
    description: "Ambientes de baño completos, elegantes y funcionales.",
    image: "/placeholders/bano.svg",
  },
  {
    title: "Cocinas",
    description: "Cocinas a medida con materiales sofisticados y duraderos.",
    image: "/placeholders/cocina.svg",
  },
  {
    title: "Muebles de baño",
    description: "Mobiliario, lavabos y espejos para equipar el baño.",
    image: "/placeholders/bano.svg",
  },
  {
    title: "Grifería y accesorios",
    description: "Grifería y complementos de diseño para el baño.",
    image: "/placeholders/bano.svg",
  },
  {
    title: "Exterior y terrazas",
    description: "Antideslizante y resistente para espacios al aire libre.",
    image: "/placeholders/exterior.svg",
  },
];

export const collections: Collection[] = [
  {
    name: "Piedra Natural",
    finish: "Mate · Texturizado",
    image:
      "https://images.unsplash.com/photo-1604705528621-81b2e1e9d3f2?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "Mármol Contemporáneo",
    finish: "Pulido · Veteado",
    image:
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "Cemento Minimal",
    finish: "Mate · Industrial",
    image:
      "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "Mediterráneo Cálido",
    finish: "Satinado · Artesanal",
    image:
      "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "Madera Cerámica",
    finish: "Natural · Antideslizante",
    image:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=80",
  },
  {
    name: "Gran Formato Arquitectónico",
    finish: "Técnico · Continuo",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
  },
];

export const whyChooseUs = [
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
];

// El texto se traduce vía i18n (navLabels). El orden debe coincidir con navLabels.
// Anclas con ruta raíz ("/#…") para que funcionen también desde /catalogo.
// "Galería" apunta ahora a la sección de ambientes (id="galeria") y el catálogo
// completo de productos vive en su propia página /catalogo (área profesional).
export const navLinks = [
  { label: "Categorías", href: "/#categorias" },
  { label: "Galería", href: "/galeria" },
  { label: "Catálogo", href: "/catalogo" },
  { label: "Nosotros", href: "/#nosotros" },
  { label: "Contacto", href: "/#contacto" },
];

/** Datos de la empresa. */
export const company = {
  name: "Elhadiri Ceramic",
  /** Nombre comercial en árabe (para SEO / structured data). */
  nameAr: "الحضيري للسيراميك الإسباني",
  email: "info@elhadiriceramic.com",
  phone: "+218 91-3147701",
  /** Solo dígitos, para los enlaces wa.me de WhatsApp. */
  whatsapp: "218913147701",
  /** Dirección traducible — se muestra con localize(). */
  address: {
    en: "20 Ramadan St (formerly 11 June St), next to Antakya Pharmacy",
    es: "Calle 20 de Ramadán (antes 11 de Junio), junto a la Farmacia Antakya",
    ar: "شارع 20 رمضان (11 يونيو سابقًا)، بجانب صيدلية أنطاكيا",
  },
  /** Ciudad y país (para SEO local / structured data). */
  city: "Tripoli",
  country: "LY",
  /** Coordenadas GPS exactas del local (para el mapa y structured data). */
  geo: { lat: 32.904635046773286, lng: 13.245679460444906 },
  /** Horario: abierto 9:00–21:00 todos los días excepto el viernes (cerrado). */
  hours: {
    days: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
    opens: "09:00",
    closes: "21:00",
  },
  /** Redes sociales (se enlazan en el footer y en el structured data). */
  socials: {
    facebook: "https://www.facebook.com/elhadiriceramic",
    instagram: "https://www.instagram.com/elhadiriceramic",
    tiktok: "https://www.tiktok.com/@elhadiriceramic",
  },
  /** Enlace a Google Maps con el pin exacto (coordenadas del local). */
  maps: "https://www.google.com/maps/search/?api=1&query=32.904635046773286%2C13.245679460444906",
};
