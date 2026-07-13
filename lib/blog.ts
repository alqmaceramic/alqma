/**
 * Blog / artículos — contenido trilingüe (ar/en/es), pensado para SEO en Libia.
 * Cada artículo responde a búsquedas informativas reales ("cómo elegir cerámica",
 * "por qué cerámica española", "gran formato") con palabras clave en árabe.
 *
 * Es la ÚNICA fuente de los artículos: la usan tanto las páginas servidas
 * (metadata + JSON-LD) como los componentes cliente que los muestran.
 *
 * Para añadir un artículo: copia un objeto del array `articles`, cambia `slug`
 * (único, en latín para la URL) y rellena los tres idiomas.
 */

import type { Lang } from "@/lib/i18n";

export type Loc = { en: string; es: string; ar: string };
export type Section = { heading: Loc; paras: Loc[] };
export type Article = {
  /** Identificador en la URL: /blog/{slug} */
  slug: string;
  /** Fecha de publicación ISO (para JSON-LD y orden). */
  date: string;
  /** Minutos de lectura aprox. */
  readMins: number;
  title: Loc;
  excerpt: Loc;
  body: Section[];
};

/** Texto en el idioma pedido con respaldo ar → en → es. */
export const pickLoc = (l: Loc, lang: Lang): string =>
  l[lang] || l.ar || l.en || l.es;

export const blogMeta = {
  eyebrow: { ar: "المدوّنة", en: "Blog", es: "Blog" },
  title: {
    ar: "مقالات ونصائح عن السيراميك",
    en: "Articles & tips on ceramic",
    es: "Artículos y consejos sobre cerámica",
  },
  subtitle: {
    ar: "أدلة عملية لاختيار السيراميك والبورسلان والبلاط لمنزلك أو مشروعك في ليبيا.",
    en: "Practical guides to choosing ceramic, porcelain and tiles for your home or project in Libya.",
    es: "Guías prácticas para elegir cerámica, porcelánico y azulejos para tu hogar o proyecto.",
  },
  navLabel: { ar: "المدوّنة", en: "Blog", es: "Blog" },
  readMore: { ar: "اقرأ المقال", en: "Read article", es: "Leer artículo" },
  minRead: { ar: "دقائق قراءة", en: "min read", es: "min de lectura" },
  backToBlog: {
    ar: "العودة إلى المدوّنة",
    en: "Back to the blog",
    es: "Volver al blog",
  },
};

export const articles: Article[] = [
  {
    slug: "kayfa-takhtar-ceramic",
    date: "2026-06-01",
    readMins: 4,
    title: {
      ar: "كيف تختار السيراميك المناسب لمنزلك؟",
      en: "How to choose the right ceramic for your home",
      es: "Cómo elegir la cerámica adecuada para tu hogar",
    },
    excerpt: {
      ar: "دليل عملي لاختيار السيراميك والبورسلان حسب الغرفة والاستخدام والمقاس — لتتجنّب الأخطاء الشائعة وتحصل على نتيجة تدوم.",
      en: "A practical guide to choosing ceramic and porcelain by room, use and size — avoid common mistakes and get a result that lasts.",
      es: "Una guía práctica para elegir cerámica y porcelánico según la estancia, el uso y el tamaño.",
    },
    body: [
      {
        heading: {
          ar: "حدّد الغرفة والاستخدام أولًا",
          en: "Start with the room and how it's used",
          es: "Empieza por la estancia y su uso",
        },
        paras: [
          {
            ar: "قبل اختيار اللون أو الشكل، فكّر في مكان التركيب. الأرضيات كثيرة الاستخدام مثل المدخل والصالة تحتاج بورسلان عالي المقاومة، بينما يمكن لكسوات الجدران أن تكون أرفع وأكثر تنوّعًا في التصميم. في الحمّام والمناطق المبلّلة اختر سطحًا مقاومًا للانزلاق.",
            en: "Before picking a colour or look, think about where the tile goes. High-traffic floors like hallways and living rooms need high-strength porcelain, while wall tiles can be thinner and more varied in design. In bathrooms and wet areas, choose a slip-resistant surface.",
            es: "Antes de elegir color o aspecto, piensa en dónde irá la pieza. Los suelos de mucho tránsito, como recibidores y salones, necesitan porcelánico de alta resistencia; los revestimientos de pared pueden ser más finos y variados. En baños y zonas húmedas, elige una superficie antideslizante.",
          },
          {
            ar: "تختلف متطلبات كل مساحة: المطبخ يحتاج سطحًا سهل التنظيف ومقاومًا للبقع، والمساحات الخارجية تحتاج بلاطًا مقاومًا للطقس والانزلاق.",
            en: "Each space has different needs: kitchens want an easy-to-clean, stain-resistant surface, and outdoor areas need weather- and slip-resistant tiles.",
            es: "Cada espacio tiene necesidades distintas: la cocina pide una superficie fácil de limpiar y resistente a las manchas, y el exterior necesita azulejos resistentes a la intemperie y antideslizantes.",
          },
        ],
      },
      {
        heading: {
          ar: "اختر المقاس والتشطيب بعناية",
          en: "Pick size and finish carefully",
          es: "Elige el tamaño y el acabado con cuidado",
        },
        paras: [
          {
            ar: "المقاسات الكبيرة مثل 60×120 سم تقلّل عدد الفواصل وتمنح المساحة إحساسًا أوسع وأكثر فخامة، وهي مثالية للصالات والأرضيات المستمرة. أمّا المقاسات الأصغر فتناسب التفاصيل والمساحات الضيّقة.",
            en: "Large formats such as 60×120 cm reduce the number of grout lines and make a space feel wider and more premium — ideal for living rooms and continuous floors. Smaller sizes suit details and tight spaces.",
            es: "Los grandes formatos como 60×120 cm reducen las juntas y dan sensación de amplitud y lujo; son ideales para salones y suelos continuos. Los tamaños pequeños van bien para detalles y espacios reducidos.",
          },
          {
            ar: "بالنسبة للتشطيب: المطفي (مات) عملي ويخفي البصمات، واللامع يعكس الضوء ويبرز الألوان، والمزخرف يضيف عمقًا للجدران المميّزة.",
            en: "On finish: matte is practical and hides fingerprints, gloss reflects light and brings out colour, and textured adds depth to feature walls.",
            es: "Sobre el acabado: el mate es práctico y disimula las huellas, el brillo refleja la luz y realza el color, y el texturizado aporta profundidad a las paredes protagonistas.",
          },
        ],
      },
      {
        heading: {
          ar: "وازن بين الجودة والميزانية",
          en: "Balance quality and budget",
          es: "Equilibra calidad y presupuesto",
        },
        paras: [
          {
            ar: "السيراميك الإسباني يوفّر توازنًا ممتازًا بين الجودة والتصميم والسعر، مع متانة تدوم سنوات. احسب الكمية المطلوبة مع إضافة 10% احتياطيًا للقصّ والكسر، واطلب استشارة لاختيار الأنسب لمشروعك.",
            en: "Spanish ceramic offers an excellent balance of quality, design and price, with durability that lasts for years. Work out the quantity you need and add about 10% for cuts and breakage, and ask for advice to pick what suits your project.",
            es: "La cerámica española ofrece un excelente equilibrio entre calidad, diseño y precio, con una durabilidad de años. Calcula la cantidad y añade un 10% para cortes y roturas, y pide asesoramiento para acertar.",
          },
          {
            ar: "في معرض الحضيري للسيراميك في طرابلس نساعدك على اختيار المواد المناسبة لكل غرفة وميزانية. تصفّح الكتالوج أو راسلنا عبر واتساب.",
            en: "At the Elhadiri Ceramic showroom in Tripoli we help you choose the right materials for every room and budget. Browse the catalogue or message us on WhatsApp.",
            es: "En el showroom de Elhadiri Ceramic en Trípoli te ayudamos a elegir los materiales adecuados para cada estancia y presupuesto. Explora el catálogo o escríbenos por WhatsApp.",
          },
        ],
      },
    ],
  },
  {
    slug: "lematha-ceramic-espanol",
    date: "2026-06-08",
    readMins: 3,
    title: {
      ar: "لماذا تختار السيراميك الإسباني؟",
      en: "Why choose Spanish ceramic?",
      es: "¿Por qué elegir cerámica española?",
    },
    excerpt: {
      ar: "إسبانيا من أكبر منتجي السيراميك في العالم. تعرّف على ما يميّز السيراميك الإسباني من جودة وتصميم ومتانة، ولماذا يناسب السوق الليبي.",
      en: "Spain is one of the world's largest ceramic producers. Discover what sets Spanish ceramic apart in quality, design and durability — and why it fits the Libyan market.",
      es: "España es uno de los mayores productores de cerámica del mundo. Descubre qué distingue a la cerámica española y por qué encaja en el mercado libio.",
    },
    body: [
      {
        heading: {
          ar: "تراث وخبرة عالمية",
          en: "Heritage and global expertise",
          es: "Tradición y experiencia global",
        },
        paras: [
          {
            ar: "إسبانيا رائدة عالميًا في صناعة السيراميك والبورسلان، بخبرة عقود ومعايير جودة أوروبية صارمة. علامات مثل New Tiles وGeoTiles وEcoceramic وKTL Cerámica تصدّر منتجاتها إلى عشرات الدول حول العالم.",
            en: "Spain is a world leader in ceramic and porcelain manufacturing, with decades of experience and strict European quality standards. Brands such as New Tiles, GeoTiles, Ecoceramic and KTL Cerámica export to dozens of countries.",
            es: "España es líder mundial en la fabricación de cerámica y porcelánico, con décadas de experiencia y estrictos estándares europeos de calidad. Marcas como New Tiles, GeoTiles, Ecoceramic y KTL Cerámica exportan a decenas de países.",
          },
        ],
      },
      {
        heading: {
          ar: "تصميم ومتانة",
          en: "Design and durability",
          es: "Diseño y durabilidad",
        },
        paras: [
          {
            ar: "يجمع السيراميك الإسباني بين أحدث صيحات التصميم — تأثير الرخام والحجر والإسمنت والخشب — ومتانة تقنية عالية تقاوم الخدش والبقع والرطوبة، ما يناسب الاستخدام المنزلي والتجاري على حدّ سواء.",
            en: "Spanish ceramic combines the latest design trends — marble, stone, cement and wood looks — with high technical durability that resists scratches, stains and moisture, suiting both home and commercial use.",
            es: "La cerámica española combina las últimas tendencias de diseño —efectos mármol, piedra, cemento y madera— con una alta durabilidad técnica resistente a rayados, manchas y humedad, apta para uso doméstico y comercial.",
          },
        ],
      },
      {
        heading: {
          ar: "مناسب للمناخ والسوق الليبي",
          en: "A good fit for Libya's climate and market",
          es: "Ideal para el clima y el mercado libio",
        },
        paras: [
          {
            ar: "البورسلان الإسباني مقاوم للحرارة وتغيّرات الطقس وسهل التنظيف، ما يجعله خيارًا عمليًا في ليبيا. في الحضيري للسيراميك نوفّر تشكيلة منتقاة من أفضل العلامات الإسبانية في طرابلس، مع استشارة تساعدك على الاختيار.",
            en: "Spanish porcelain handles heat and changing weather and is easy to clean, making it a practical choice in Libya. At Elhadiri Ceramic we offer a curated selection of the best Spanish brands in Tripoli, with advice to help you choose.",
            es: "El porcelánico español soporta el calor y los cambios de clima y es fácil de limpiar, lo que lo hace práctico en Libia. En Elhadiri Ceramic ofrecemos una selección de las mejores marcas españolas en Trípoli, con asesoramiento.",
          },
        ],
      },
    ],
  },
  {
    slug: "gran-formato-guia",
    date: "2026-06-15",
    readMins: 4,
    title: {
      ar: "السيراميك كبير الحجم (60×120 وأكثر): دليلك الكامل",
      en: "Large-format ceramic (60×120 and beyond): the complete guide",
      es: "Cerámica de gran formato (60×120 y más): la guía completa",
    },
    excerpt: {
      ar: "لماذا أصبح البلاط كبير الحجم الخيار الأول في التصاميم الحديثة؟ مميزاته واستخداماته وكيف تختاره وتركّبه.",
      en: "Why has large-format tile become the first choice in modern design? Its advantages, uses, and how to choose and install it.",
      es: "¿Por qué el azulejo de gran formato es la primera opción del diseño moderno? Sus ventajas, usos y cómo elegirlo e instalarlo.",
    },
    body: [
      {
        heading: {
          ar: "ما هو الحجم الكبير ولماذا انتشر؟",
          en: "What is large format and why is it everywhere?",
          es: "¿Qué es el gran formato y por qué triunfa?",
        },
        paras: [
          {
            ar: "البلاط كبير الحجم يبدأ من 60×120 سم ويصل إلى ألواح ضخمة. يقلّل الفواصل بين القطع، فيبدو السطح متّصلًا وأنظف وأكثر اتساعًا — وهو اتجاه سائد في التصميم الداخلي الحديث.",
            en: "Large-format tile starts at 60×120 cm and goes up to huge slabs. It reduces the joints between pieces, so the surface looks continuous, cleaner and more spacious — a leading trend in modern interior design.",
            es: "El azulejo de gran formato parte de 60×120 cm y llega a grandes láminas. Reduce las juntas entre piezas, por lo que la superficie se ve continua, más limpia y amplia: una tendencia clave del interiorismo actual.",
          },
        ],
      },
      {
        heading: {
          ar: "أين تستخدمه؟",
          en: "Where to use it",
          es: "Dónde usarlo",
        },
        paras: [
          {
            ar: "مثالي لأرضيات الصالات، والجدران المميّزة، وأسطح المطابخ، وكسوة الحمّامات الفاخرة. الأسطح المستمرة تجعل الغرف الصغيرة تبدو أكبر وتمنح إحساسًا عصريًا وراقيًا.",
            en: "Ideal for living-room floors, feature walls, kitchen worktops and premium bathroom cladding. Continuous surfaces make small rooms look bigger and feel modern and refined.",
            es: "Ideal para suelos de salón, paredes protagonistas, encimeras de cocina y revestimientos de baño premium. Las superficies continuas agrandan visualmente las estancias pequeñas.",
          },
        ],
      },
      {
        heading: {
          ar: "نصائح للاختيار والتركيب",
          en: "Tips for choosing and installing",
          es: "Consejos para elegir e instalar",
        },
        paras: [
          {
            ar: "تأكّد من استواء الأرضية تمامًا قبل التركيب، واستعن بفنّي ذي خبرة في المقاسات الكبيرة لأنها تتطلّب دقّة في التعامل. اختر السماكة المناسبة حسب الاستخدام (أرضية أم جدار).",
            en: "Make sure the floor is perfectly level before installation, and use a fitter experienced with large formats, as they require careful handling. Choose the right thickness for the use (floor or wall).",
            es: "Asegúrate de que el suelo esté perfectamente nivelado antes de instalar y recurre a un instalador con experiencia en grandes formatos, que requieren un manejo cuidadoso. Elige el grosor adecuado según el uso.",
          },
          {
            ar: "استعرض مقاسات 60×120 وغيرها في كتالوج الحضيري للسيراميك بطرابلس، واطلب استشارة مجانية لاختيار الأنسب لمشروعك في ليبيا.",
            en: "Browse 60×120 and other sizes in the Elhadiri Ceramic catalogue in Tripoli, and ask for free advice to pick what's best for your project in Libya.",
            es: "Explora los tamaños 60×120 y otros en el catálogo de Elhadiri Ceramic en Trípoli y pide asesoramiento gratuito para tu proyecto.",
          },
        ],
      },
    ],
  },
];

export const getArticle = (slug: string): Article | undefined =>
  articles.find((a) => a.slug === slug);

/** Artículos ordenados del más reciente al más antiguo. */
export const articlesByDate = (): Article[] =>
  [...articles].sort((a, b) => (a.date < b.date ? 1 : -1));
