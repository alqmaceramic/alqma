/**
 * Generador automático de TÍTULO + DESCRIPCIÓN para un ambiente (room).
 *
 * 100 % offline (sin API). A partir de los MATERIALES enlazados (nombre,
 * tamaño), el ACABADO implícito en el nombre (Brillo/Mate/Rect) y las
 * ETIQUETAS de categoría, compone texto trilingüe {en,es,ar} con:
 *
 *  - detección del "look" del material (mármol, cemento, piedra, madera…)
 *    por el nombre del modelo, con frases específicas para cada look;
 *  - frases de beneficio según la estancia (baño → humedad, cocina →
 *    limpieza, terraza → exterior…);
 *  - conciencia de formato (gran formato ≥ 100 cm → menos juntas);
 *  - muchas estructuras de frase por idioma, elegidas con un PRNG sembrado:
 *    el botón "re-tirar" (seed+1) produce variaciones reales, no un ciclo
 *    de tres plantillas.
 *
 * Los nombres de modelo (p. ej. "Calacatta Brillo") son nombres propios y NO
 * se traducen — se mantienen igual en los tres idiomas (coherente con la i18n).
 */

export type Loc = { en: string; es: string; ar: string };
export type AutoTile = { brand: string; product: string; size: string };

// ── PRNG sembrado (mulberry32) — determinista por seed, variado entre seeds ──
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Estancias ────────────────────────────────────────────────────────────────
type RoomDef = {
  keys: string[];
  en: string;
  es: string;
  /** Artículo correcto en ES ("el baño", "la cocina"). */
  esArticle: "el" | "la";
  ar: string;
  /** Frases de beneficio propias de la estancia. */
  benefit: { en: string[]; es: string[]; ar: string[] };
};

const ROOMS: RoomDef[] = [
  {
    keys: ["bath", "baño", "bano", "wc", "aseo", "toilet", "ducha", "shower"],
    en: "bathroom", es: "baño", esArticle: "el", ar: "الحمّام",
    benefit: {
      en: [
        "Water-resistant and easy to care for, made for daily routines.",
        "Surfaces that shrug off moisture and keep their finish for years.",
        "Built for humidity: hygienic, sealed and effortless to clean.",
      ],
      es: [
        "Resistente al agua y fácil de cuidar, pensado para el día a día.",
        "Superficies que ignoran la humedad y conservan su acabado durante años.",
        "Hecho para ambientes húmedos: higiénico, compacto y fácil de limpiar.",
      ],
      ar: [
        "مقاوم للماء وسهل العناية، مصمّم للاستخدام اليومي.",
        "أسطح لا تتأثر بالرطوبة وتحافظ على تشطيبها لسنوات.",
        "صُنع للأجواء الرطبة: صحّي ومحكم وسهل التنظيف.",
      ],
    },
  },
  {
    keys: ["living", "salon", "salón", "lounge", "sala", "estar", "dinning", "dining", "comedor"],
    en: "living room", es: "salón", esArticle: "el", ar: "غرفة المعيشة",
    benefit: {
      en: [
        "A continuous floor that makes the whole room feel larger and calmer.",
        "Comfortable underfoot, quiet in look — a backdrop for real life.",
        "Durable enough for the busiest room in the house.",
      ],
      es: [
        "Un suelo continuo que hace que toda la estancia se sienta más amplia y serena.",
        "Cómodo al pisar, sereno a la vista: el telón de fondo de la vida diaria.",
        "Con la resistencia que exige la estancia más vivida de la casa.",
      ],
      ar: [
        "أرضية متصلة تمنح المساحة كلها اتساعًا وهدوءًا.",
        "مريح تحت القدم وهادئ في المظهر — خلفية مثالية للحياة اليومية.",
        "بمتانة تليق بأكثر غرف المنزل استخدامًا.",
      ],
    },
  },
  {
    keys: ["kitchen", "cocina"],
    en: "kitchen", es: "cocina", esArticle: "la", ar: "المطبخ",
    benefit: {
      en: [
        "Stain-proof and easy to wipe down — a kitchen that works as hard as you do.",
        "Heat, spills, traffic: surfaces made to take it all and stay beautiful.",
      ],
      es: [
        "Antimanchas y fácil de limpiar: una cocina que trabaja tanto como tú.",
        "Calor, salpicaduras, trajín: superficies hechas para aguantarlo todo sin perder belleza.",
      ],
      ar: [
        "مقاوم للبقع وسهل التنظيف — مطبخ يعمل بقدر ما تعمل.",
        "حرارة وسوائل وحركة دائمة: أسطح صُنعت لتتحمّل كل ذلك وتبقى جميلة.",
      ],
    },
  },
  {
    keys: ["bed", "dormitorio", "habitacion", "habitación", "cuarto"],
    en: "bedroom", es: "dormitorio", esArticle: "el", ar: "غرفة النوم",
    benefit: {
      en: [
        "A quiet, warm surface that turns the room into a retreat.",
        "Soft tones and a seamless floor, made for rest.",
      ],
      es: [
        "Una superficie cálida y silenciosa que convierte la habitación en un refugio.",
        "Tonos suaves y un suelo continuo, pensados para el descanso.",
      ],
      ar: [
        "سطح دافئ وهادئ يحوّل الغرفة إلى ملاذ.",
        "درجات ناعمة وأرضية متصلة، صُمّمت للراحة.",
      ],
    },
  },
  {
    keys: ["terrace", "terraza", "patio", "exterior", "outdoor", "jardin", "jardín", "pool", "piscina"],
    en: "terrace", es: "terraza", esArticle: "la", ar: "الشرفة",
    benefit: {
      en: [
        "Frost-proof and slip-resistant — made to live outdoors all year round.",
        "Sun, rain and salt air: outdoor-grade porcelain that keeps its colour.",
      ],
      es: [
        "Antideslizante y resistente a la intemperie: hecho para vivir fuera todo el año.",
        "Sol, lluvia y salitre: porcelánico de exterior que no pierde el color.",
      ],
      ar: [
        "مقاوم للانزلاق وتقلبات الطقس — صُنع للعيش في الخارج طوال العام.",
        "شمس ومطر وهواء البحر: بورسلان خارجي يحافظ على لونه.",
      ],
    },
  },
  {
    keys: ["hall", "entrada", "recibidor", "pasillo", "corridor", "vestibulo", "vestíbulo"],
    en: "hallway", es: "recibidor", esArticle: "el", ar: "المدخل",
    benefit: {
      en: ["A first impression that also survives daily traffic."],
      es: ["Una primera impresión que además soporta el paso diario."],
      ar: ["انطباع أول يصمد أمام الحركة اليومية."],
    },
  },
  {
    keys: ["office", "oficina", "study", "despacho", "trabajo"],
    en: "office", es: "oficina", esArticle: "la", ar: "المكتب",
    benefit: {
      en: ["A calm, orderly surface that helps the mind focus."],
      es: ["Una superficie serena y ordenada que ayuda a concentrarse."],
      ar: ["سطح هادئ ومنظّم يساعد على التركيز."],
    },
  },
];

// ── "Look" del material según el nombre del modelo ───────────────────────────
type LookDef = {
  keys: string[];
  /** Frase de material: cómo describir {name} en cada idioma. */
  phrase: { en: string[]; es: string[]; ar: string[] };
};

const LOOKS: Record<string, LookDef> = {
  marble: {
    keys: ["calacatta", "marmi", "statuario", "carrara", "onix", "onyx", "nino", "marquina", "travertino"],
    phrase: {
      en: [
        "the veined elegance of {name}",
        "{name}, with its soft marble veining",
        "the timeless marble look of {name}",
      ],
      es: [
        "la elegancia veteada de {name}",
        "{name}, con su suave veteado de mármol",
        "el eterno aspecto marmóreo de {name}",
      ],
      ar: [
        "أناقة العروق الرخامية في {name}",
        "{name} بعروقه الرخامية الناعمة",
        "مظهر الرخام الخالد في {name}",
      ],
    },
  },
  concrete: {
    keys: ["concrete", "cement", "cemento", "marengo", "urban", "loft"],
    phrase: {
      en: [
        "the urban character of {name}",
        "{name}, with its refined concrete texture",
        "the contemporary cement feel of {name}",
      ],
      es: [
        "el carácter urbano de {name}",
        "{name}, con su refinada textura de cemento",
        "el aire contemporáneo tipo cemento de {name}",
      ],
      ar: [
        "الطابع العصري في {name}",
        "{name} بملمسه الإسمنتي الأنيق",
        "روح الإسمنت المعاصرة في {name}",
      ],
    },
  },
  stone: {
    keys: ["etna", "coliseum", "carcassone", "piedra", "stone", "sable", "basalt", "lava"],
    phrase: {
      en: [
        "the natural stone character of {name}",
        "{name}, inspired by weathered stone",
      ],
      es: [
        "el carácter de piedra natural de {name}",
        "{name}, inspirado en la piedra erosionada",
      ],
      ar: [
        "طابع الحجر الطبيعي في {name}",
        "{name} المستوحى من الحجر الطبيعي",
      ],
    },
  },
  wood: {
    keys: ["dinamarca", "noruega", "roble", "oak", "wood", "nogal", "madera", "forest"],
    phrase: {
      en: [
        "the warmth of wood in {name}",
        "{name}, with its natural wood grain",
      ],
      es: [
        "la calidez de la madera en {name}",
        "{name}, con su veta natural de madera",
      ],
      ar: [
        "دفء الخشب في {name}",
        "{name} بعروقه الخشبية الطبيعية",
      ],
    },
  },
  warm: {
    keys: [], // por defecto: neutros cálidos (arena, lino, trigo, greige…)
    phrase: {
      en: [
        "the warm, mineral tones of {name}",
        "{name}, in a soft natural palette",
        "the quiet neutral tone of {name}",
      ],
      es: [
        "los tonos cálidos y minerales de {name}",
        "{name}, en una paleta natural y suave",
        "el tono neutro y sereno de {name}",
      ],
      ar: [
        "درجات {name} الدافئة الطبيعية",
        "{name} بلوحته الطبيعية الناعمة",
        "نغمة {name} المحايدة الهادئة",
      ],
    },
  },
};

// ── Acabado (en el nombre del modelo) ────────────────────────────────────────
const FINISH_PHRASES = {
  gloss: {
    match: /brillo|gloss|pulido|polished|shine/i,
    en: [
      "Its polished surface catches the light and widens the space.",
      "A glossy finish that reflects daylight into every corner.",
    ],
    es: [
      "Su superficie pulida atrapa la luz y amplifica el espacio.",
      "Un acabado brillo que refleja la luz natural en cada rincón.",
    ],
    ar: [
      "سطحه المصقول يلتقط الضوء ويوسّع المساحة.",
      "تشطيب لامع يعكس ضوء النهار في كل زاوية.",
    ],
  },
  matte: {
    match: /mate|matt|natural|satin|satinado/i,
    en: [
      "A soft matte finish that absorbs the light and calms the room.",
      "The matte surface gives the space a quiet, tactile depth.",
    ],
    es: [
      "Un acabado mate suave que absorbe la luz y serena la estancia.",
      "La superficie mate aporta una profundidad táctil y silenciosa.",
    ],
    ar: [
      "تشطيب مطفي ناعم يمتص الضوء ويمنح الغرفة سكينة.",
      "السطح المطفي يضفي عمقًا هادئًا وملمسًا طبيعيًا.",
    ],
  },
};

/** ¿Algún tamaño es de gran formato? (lado ≥ 100 cm, p. ej. 60x120, 120x120). */
function isLargeFormat(sizes: string[]): boolean {
  return sizes.some((s) =>
    s
      .split(/[x×]/i)
      .map((n) => parseInt(n.replace(/[^\d]/g, ""), 10))
      .some((n) => !isNaN(n) && n >= 100),
  );
}

const LARGE_FORMAT = {
  en: [
    "Large-format {size} pieces mean fewer joints and a more continuous surface.",
    "The generous {size} format stretches the space with almost seamless lines.",
  ],
  es: [
    "El gran formato {size} reduce las juntas y hace la superficie más continua.",
    "Las piezas de {size} estiran el espacio con líneas casi sin cortes.",
  ],
  ar: [
    "القطع الكبيرة {size} تقلّل الفواصل وتمنح سطحًا أكثر اتصالًا.",
    "مقاس {size} السخي يمدّد المساحة بخطوط شبه متصلة.",
  ],
};

// ── Aperturas de descripción ─────────────────────────────────────────────────
// {room} = estancia, {mat} = frase de material, {size} = "in 120x120" opcional.
// Nota: las estructuras evitan que la frase de material sea sujeto de un verbo
// conjugado (su género/número varía); así la concordancia es siempre correcta.
const OPENERS = {
  en: [
    "This {room} is built around {mat}{size}.",
    "In this {room}, everything revolves around {mat}{size}.",
    "{matCap}{size} — that's what gives this {room} its character.",
    "A {room} where the spotlight falls on {mat}{size}.",
  ],
  es: [
    "{esteRoom} se construye en torno a {mat}{size}.",
    "En {artRoom}, todo gira en torno a {mat}{size}.",
    "Todo el carácter de {esteRoomLow} nace de {mat}{size}.",
    "{unRoom} donde el protagonismo es de {mat}{size}.",
  ],
  ar: [
    "تتمحور هذه المساحة حول {mat}{size}.",
    "في {room}، تكتمل الأجواء مع {mat}{size}.",
    "تستمد هذه المساحة شخصيتها من {mat}{size}.",
  ],
};

// Moods para títulos sin material dominante.
const MOOD = {
  en: ["Serene", "Warm", "Timeless", "Quiet", "Refined", "Luminous"],
  es: ["sereno", "cálido", "atemporal", "tranquilo", "refinado", "luminoso"],
  ar: ["هادئة", "دافئة", "خالدة", "راقية", "مضيئة", "أنيقة"],
};

// ── Utilidades ───────────────────────────────────────────────────────────────
const titleCase = (s: string) =>
  s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1));
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const uniq = (a: string[]) => Array.from(new Set(a.filter(Boolean)));
const clean = (s: string) =>
  s.replace(/\s*\d+(\.\d+)?$/g, "").replace(/\bcopy\b/gi, "").trim();
/** Quita palabras de acabado del nombre para el texto ("Calacatta Brillo Rect" → "Calacatta"). */
const modelName = (s: string) =>
  clean(s)
    .replace(/\b(brillo|mate|matt?e?|rect(ificado)?|gloss|polished|pulido|satinado|natural)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim() || clean(s);

function detectRoom(haystack: string): RoomDef | null {
  const h = haystack.toLowerCase();
  return ROOMS.find((r) => r.keys.some((k) => h.includes(k))) ?? null;
}

function detectLook(products: string[]): LookDef {
  const h = products.join(" ").toLowerCase();
  for (const look of Object.values(LOOKS)) {
    if (look.keys.some((k) => h.includes(k))) return look;
  }
  return LOOKS.warm;
}

function joinList(items: string[], and: string, sep = ", "): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${and} ${items[1]}`;
  return `${items.slice(0, 2).join(sep)} ${and} ${items[2]}`;
}

/**
 * Genera {title, description} trilingües a partir de materiales + categorías.
 * @param seed entero ≥ 0 para variar (botón "re-tirar").
 */
export function generateRoomCopy(opts: {
  roomFolder: string;
  tiles: AutoTile[];
  categories: string[];
  seed?: number;
}): { title: Loc; description: Loc } {
  const seed = Math.max(0, Math.floor(opts.seed ?? 0));
  const rnd = mulberry32(seed * 2654435761 + 1);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];

  const cleanRoom = clean(opts.roomFolder) || opts.roomFolder.trim();

  // Estancia: carpeta + etiquetas de categoría.
  const haystack = [opts.roomFolder, ...opts.categories].join(" ");
  const r = detectRoom(haystack);
  const roomEn = r ? r.en : cleanRoom.toLowerCase();
  const roomEs = r ? r.es : cleanRoom.toLowerCase();
  const roomEsArt = r ? r.esArticle : "el";
  const roomAr = r ? r.ar : cleanRoom;

  // Materiales, look y tamaños.
  const rawProducts = uniq(opts.tiles.map((t) => t.product));
  const materials = uniq(rawProducts.map(modelName));
  const sizes = uniq(opts.tiles.map((t) => t.size.trim())).filter(Boolean);
  const main = materials[0] ?? "";
  const look = detectLook(rawProducts);
  const large = isLargeFormat(sizes);
  const sizeMain = sizes[0] ?? "";

  // Frase de material (por idioma, con el/los nombres propios).
  const nameEn = materials.length ? joinList(materials.slice(0, 3), "and") : "";
  const nameEs = materials.length ? joinList(materials.slice(0, 3), "y") : "";
  const nameAr = materials.length
    ? joinList(materials.slice(0, 3), "و", "، ")
    : "";
  const matEn = nameEn
    ? pick(look.phrase.en).replace("{name}", nameEn)
    : "carefully chosen ceramic surfaces";
  const matEs = nameEs
    ? pick(look.phrase.es).replace("{name}", nameEs)
    : "superficies cerámicas escogidas con criterio";
  const matAr = nameAr
    ? pick(look.phrase.ar).replace("{name}", nameAr)
    : "أسطح سيراميكية مختارة بعناية";

  const sizeEn = sizeMain ? ` in ${sizeMain}` : "";
  const sizeEs = sizeMain ? ` en ${sizeMain}` : "";
  const sizeAr = sizeMain ? ` بمقاس ${sizeMain}` : "";

  // ── Título ────────────────────────────────────────────────────────────────
  const moodI = Math.floor(rnd() * MOOD.en.length);
  const roomEnT = titleCase(r ? r.en : cleanRoom);
  const roomEsT = cap(r ? r.es : cleanRoom);
  const mainT = main ? titleCase(main) : "";

  const titleEn = main
    ? pick([
        `${mainT} ${roomEnT}`,
        `${roomEnT} in ${mainT}`,
        `The ${mainT} ${roomEnT.toLowerCase()}`,
        `${MOOD.en[moodI]} ${roomEnT.toLowerCase()}, dressed in ${mainT}`,
      ])
    : `${MOOD.en[moodI]} ${roomEnT.toLowerCase()}`;
  // Concordancia de género con la estancia ("baño sereno" / "terraza serena").
  const fem = roomEsArt === "la";
  const femAdj = (a: string) => (fem && a.endsWith("o") ? `${a.slice(0, -1)}a` : a);
  const moodEs = femAdj(MOOD.es[moodI]);
  const titleEs = main
    ? pick([
        `${roomEsT} · ${mainT}`,
        `${roomEsT} en ${mainT}`,
        `${cap(roomEs)} ${fem ? "vestida" : "vestido"} de ${mainT}`,
        `${roomEsT} ${moodEs} en ${mainT}`,
      ])
    : `${roomEsT} ${moodEs}`;
  const titleAr = main
    ? pick([
        `${roomAr} · ${mainT}`,
        `${roomAr} بلمسة ${mainT}`,
        `${roomAr} بطابع ${mainT}`,
      ])
    : roomAr;

  // ── Descripción ───────────────────────────────────────────────────────────
  // 1) Apertura: estancia + material (+ tamaño)
  const openEn = pick(OPENERS.en)
    .replace("{room}", roomEn)
    .replace("{matCap}", cap(matEn))
    .replace("{mat}", matEn)
    .replace("{size}", sizeEn);
  const openEs = pick(OPENERS.es)
    .replace("{esteRoomLow}", `${fem ? "esta" : "este"} ${roomEs}`)
    .replace("{esteRoom}", `${fem ? "Esta" : "Este"} ${roomEs}`)
    .replace("{unRoom}", `${fem ? "Una" : "Un"} ${roomEs}`)
    .replace("{artRoom}", `${roomEsArt} ${roomEs}`)
    .replace("{matCap}", cap(matEs))
    .replace("{mat}", matEs)
    .replace("{size}", sizeEs)
    // Contracciones obligatorias: "a el" → "al", "de el" → "del".
    .replace(/\ba el\b/g, "al")
    .replace(/\bde el\b/g, "del");
  const openAr = pick(OPENERS.ar)
    .replace("{room}", roomAr)
    .replace("{mat}", matAr)
    .replace("{size}", sizeAr);

  // 2) Frase intermedia: acabado (si se detecta) o gran formato (si aplica).
  const finishKey = Object.values(FINISH_PHRASES).find((f) =>
    f.match.test(rawProducts.join(" ")),
  );
  const midEn = finishKey
    ? pick(finishKey.en)
    : large
      ? pick(LARGE_FORMAT.en).replace("{size}", sizeMain)
      : "";
  const midEs = finishKey
    ? pick(finishKey.es)
    : large
      ? pick(LARGE_FORMAT.es).replace("{size}", sizeMain)
      : "";
  const midAr = finishKey
    ? pick(finishKey.ar)
    : large
      ? pick(LARGE_FORMAT.ar).replace("{size}", sizeMain)
      : "";

  // 3) Cierre: beneficio propio de la estancia (o durabilidad genérica).
  const closeEn = r
    ? pick(r.benefit.en)
    : "Durable porcelain surfaces, designed to last.";
  const closeEs = r
    ? pick(r.benefit.es)
    : "Superficies de porcelánico duraderas, pensadas para perdurar.";
  const closeAr = r
    ? pick(r.benefit.ar)
    : "أسطح بورسلان متينة مصمّمة لتدوم.";

  const join = (parts: string[]) =>
    parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();

  return {
    title: { en: titleEn, es: titleEs, ar: titleAr },
    description: {
      en: join([openEn, midEn, closeEn]),
      es: join([openEs, midEs, closeEs]),
      ar: join([openAr, midAr, closeAr]),
    },
  };
}
