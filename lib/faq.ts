/**
 * Preguntas frecuentes (FAQ) — contenido trilingüe COMPARTIDO entre:
 *  - el componente visible <Faq /> (acordeón en el idioma activo), y
 *  - el JSON-LD <FaqJsonLd /> (FAQPage para Google, en árabe = idioma primario).
 *
 * Pensadas para SEO local en Libia: responden a búsquedas reales de clientes
 * (ubicación, marcas españolas, formatos, proyectos, precios) e incluyen las
 * palabras clave en árabe (سيراميك إسباني، طرابلس، ليبيا، بورسلان).
 *
 * Para editar: cambia el texto aquí. Mantén los tres idiomas (ar/en/es).
 */

export type Loc = { en: string; es: string; ar: string };
export type FaqItem = { q: Loc; a: Loc };

import type { Lang } from "@/lib/i18n";

/** Devuelve el texto en el idioma pedido, con cadena de respaldo ar → en → es. */
export const pickLoc = (l: Loc, lang: Lang): string =>
  l[lang] || l.ar || l.en || l.es;

export const faqMeta: { eyebrow: Loc; title: Loc; subtitle: Loc } = {
  eyebrow: {
    ar: "الأسئلة الشائعة",
    en: "FAQ",
    es: "Preguntas frecuentes",
  },
  title: {
    ar: "أسئلة شائعة عن السيراميك الإسباني في طرابلس",
    en: "Common questions about Spanish ceramic in Tripoli",
    es: "Preguntas frecuentes sobre cerámica española en Trípoli",
  },
  subtitle: {
    ar: "كل ما تحتاج معرفته قبل اختيار سيراميك مشروعك في ليبيا.",
    en: "Everything you need to know before choosing ceramic for your project in Libya.",
    es: "Todo lo que necesitas saber antes de elegir la cerámica de tu proyecto en Libia.",
  },
};

export const faqItems: FaqItem[] = [
  {
    q: {
      ar: "ما هو الحضيري للسيراميك الإسباني؟",
      en: "What is Elhadiri Ceramic?",
      es: "¿Qué es Elhadiri Ceramic?",
    },
    a: {
      ar: "الحضيري للسيراميك الإسباني متجرٌ في طرابلس متخصّص في السيراميك والبورسلان الإسباني الفاخر: أرضيات، وكسوات جدران، وحمّامات، ومطابخ، وحنفيات وإكسسوارات. نختار علاماتٍ إسبانية وأوروبية موثوقة لتقديم جودة وتصميم يدومان.",
      en: "Elhadiri Ceramic is a Tripoli-based store specialised in premium Spanish ceramic and porcelain: flooring, wall tiles, bathrooms, kitchens, taps and accessories. We curate trusted Spanish and European brands for lasting quality and design.",
      es: "Elhadiri Ceramic es una tienda en Trípoli especializada en cerámica y porcelánico español premium: pavimentos, revestimientos, baños, cocinas, grifería y accesorios. Seleccionamos marcas españolas y europeas de confianza para ofrecer calidad y diseño duraderos.",
    },
  },
  {
    q: {
      ar: "أين يقع المعرض وما هي ساعات العمل؟",
      en: "Where is the showroom and what are the opening hours?",
      es: "¿Dónde está el showroom y cuál es el horario?",
    },
    a: {
      ar: "يقع معرضنا في طرابلس، شارع 20 رمضان (11 يونيو سابقًا) بجانب صيدلية أنطاكيا. نفتح من السبت إلى الخميس من الساعة 9 صباحًا حتى 9 مساءً، والجمعة مغلق. يمكنك زيارتنا أو مراسلتنا عبر واتساب.",
      en: "Our showroom is in Tripoli on 20 Ramadan St (formerly 11 June St), next to Antakya Pharmacy. We're open Saturday to Thursday, 9 AM–9 PM; closed on Friday. Visit us or message us on WhatsApp.",
      es: "Nuestro showroom está en Trípoli, Calle 20 de Ramadán (antes 11 de Junio), junto a la Farmacia Antakya. Abrimos de sábado a jueves, de 9:00 a 21:00; cerrado los viernes. Visítanos o escríbenos por WhatsApp.",
    },
  },
  {
    q: {
      ar: "هل السيراميك إسباني الصنع؟",
      en: "Are the tiles Spanish-made?",
      es: "¿La cerámica es de fabricación española?",
    },
    a: {
      ar: "نعم. نوفّر سيراميك وبورسلان من علامات إسبانية وأوروبية مختارة مثل New Tiles وGeoTiles وEcoceramic وKTL Cerámica وCoycama، إضافةً إلى حنفيات Gaboli Luigi الإيطالية ومطابخ Schmidt — مختارة لجودتها وتصميمها.",
      en: "Yes. We supply ceramic and porcelain from selected Spanish and European brands such as New Tiles, GeoTiles, Ecoceramic, KTL Cerámica and Coycama, plus Italian Gaboli Luigi taps and Schmidt kitchens — chosen for quality and design.",
      es: "Sí. Ofrecemos cerámica y porcelánico de marcas españolas y europeas seleccionadas como New Tiles, GeoTiles, Ecoceramic, KTL Cerámica y Coycama, además de grifería italiana Gaboli Luigi y cocinas Schmidt, elegidas por su calidad y diseño.",
    },
  },
  {
    q: {
      ar: "ما المقاسات والأنواع المتوفرة؟",
      en: "What sizes and types are available?",
      es: "¿Qué tamaños y tipos hay disponibles?",
    },
    a: {
      ar: "تشمل تشكيلتنا الأرضيات وكسوات الجدران والبورسلان بمظاهر وتشطيبات متعددة (رخام، حجر، إسمنت، خشب)، بمقاسات متنوّعة تصل إلى الحجم الكبير مثل 60×120 سم. استعرض الكتالوج على الموقع أو اسألنا عن مقاسٍ محدّد.",
      en: "Our range covers flooring, wall tiles and porcelain in many looks and finishes (marble, stone, cement, wood), in sizes up to large formats such as 60×120 cm. Browse the catalogue online or ask us about a specific size.",
      es: "Nuestra gama abarca pavimentos, revestimientos y porcelánico en múltiples acabados (mármol, piedra, cemento, madera), en tamaños hasta gran formato como 60×120 cm. Explora el catálogo o pregúntanos por un tamaño concreto.",
    },
  },
  {
    q: {
      ar: "هل توفّرون للمشاريع والكميات الكبيرة؟",
      en: "Do you supply for projects and bulk orders?",
      es: "¿Suministráis para proyectos y grandes cantidades?",
    },
    a: {
      ar: "نعم، نخدم الأفراد والمقاولين والمعماريين ومصممي الديكور. للمشاريع والكميات الكبيرة أو لطلب عرض سعر، تواصل معنا عبر واتساب أو الهاتف وسنساعدك في اختيار الحل الأنسب.",
      en: "Yes — we serve homeowners, contractors, architects and interior designers. For projects, bulk quantities or a quote, contact us on WhatsApp or by phone and we'll help you choose the right solution.",
      es: "Sí, atendemos a particulares, contratistas, arquitectos e interioristas. Para proyectos, grandes cantidades o un presupuesto, contáctanos por WhatsApp o teléfono y te ayudamos a elegir la mejor solución.",
    },
  },
  {
    q: {
      ar: "كيف أعرف الأسعار وأطلب؟",
      en: "How do I get prices and place an order?",
      es: "¿Cómo consulto precios y hago un pedido?",
    },
    a: {
      ar: "للأسعار والتوفّر، تصفّح الكتالوج ثم راسلنا عبر واتساب على 218913147701 أو زر المعرض في طرابلس. يسعدنا تقديم استشارة مجانية لمساعدتك على اختيار المواد المناسبة لمساحتك.",
      en: "For prices and availability, browse the catalogue then message us on WhatsApp at +218 91-3147701 or visit the Tripoli showroom. We're happy to give free advice to help you pick the right materials for your space.",
      es: "Para precios y disponibilidad, explora el catálogo y escríbenos por WhatsApp al +218 91-3147701 o visita el showroom en Trípoli. Te ofrecemos asesoramiento gratuito para elegir los materiales ideales para tu espacio.",
    },
  },
];
