/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  seed-sections.ts  (AYUDA DE MIGRACIÓN — un solo uso)
 *  Crea las carpetas de las pestañas "Marcas" y "Categorías" a partir del
 *  contenido actual, para que pasen a estar basadas en carpetas:
 *    /public/catalog/brands/{Marca}/      (visual + info.json)
 *    /public/catalog/categories/{Categoría}/ (cover + info.json)
 *
 *  A partir de aquí: renombra la carpeta → cambia el nombre en la web.
 *  Edita info.json para la descripción (admite {es,en,ar} o texto simple).
 *
 *  USO:  npx tsx scripts/seed-sections.ts
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const BRANDS_OUT = path.join(ROOT, "public", "catalog", "brands");
const CATS_OUT = path.join(ROOT, "public", "catalog", "categories");

type L = { es: string; en: string; ar: string };

const BRANDS: {
  name: string;
  status: string;
  url?: string;
  img: string; // ruta relativa a /public
  category: L;
  description: L;
}[] = [
  {
    name: "New Tiles",
    status: "active",
    url: "/marcas/new-tiles",
    img: "brands/new-tiles/new-tiles-new-tiles-4-card.webp",
    category: { es: "Cerámica · Porcelánico", en: "Ceramics · Porcelain", ar: "سيراميك · بورسلان" },
    description: {
      es: "Pavimentos, revestimientos y porcelánico de líneas actuales para proyectos contemporáneos y versátiles.",
      en: "Flooring, wall tiles and porcelain with contemporary lines for versatile, modern projects.",
      ar: "أرضيات وكسوات وبورسلان بخطوط عصرية لمشاريع حديثة ومتعددة الاستخدامات.",
    },
  },
  {
    name: "GeoTiles",
    status: "active",
    img: "brands/geotiles/geotiles-geotiles-12-card.webp",
    category: { es: "Pavimento y revestimiento · Gran formato", en: "Floor & wall · Large format", ar: "أرضيات وجدران · حجم كبير" },
    description: {
      es: "Cerámica de pared y suelo en porcelánico y gran formato, con carácter arquitectónico y acabados naturales.",
      en: "Wall and floor ceramics in porcelain and large format, with architectural character and natural finishes.",
      ar: "سيراميك للجدران والأرضيات بالبورسلان والحجم الكبير، بطابع معماري وتشطيبات طبيعية.",
    },
  },
  {
    name: "Ecoceramic",
    status: "active",
    img: "brands/ecoceramic/ecoceramic-ecoceramic-8-card.webp",
    category: { es: "Porcelánico · Colecciones", en: "Porcelain · Collections", ar: "بورسلان · مجموعات" },
    description: {
      es: "Colecciones de porcelánico para suelo y pared, con gran formato y acabados que combinan diseño y durabilidad.",
      en: "Porcelain collections for floor and wall, with large formats and finishes that combine design and durability.",
      ar: "مجموعات بورسلان للأرضيات والجدران، بأحجام كبيرة وتشطيبات تجمع بين التصميم والمتانة.",
    },
  },
  {
    name: "KTL Cerámica",
    status: "active",
    img: "placeholders/cemento.svg",
    category: { es: "Porcelánico · Slabs y gran formato", en: "Porcelain · Slabs & large format", ar: "بورسلان · ألواح وحجم كبير" },
    description: {
      es: "Porcelánico técnico, revestimientos y grandes formatos (slabs) para superficies continuas de alto rendimiento.",
      en: "Technical porcelain, wall tiles and large slabs for high-performance continuous surfaces.",
      ar: "بورسلان تقني وكسوات وألواح كبيرة لأسطح متصلة عالية الأداء.",
    },
  },
  {
    name: "Coycama",
    status: "active",
    img: "brands/coycama/coycama-coycama-1-card.webp",
    category: { es: "Muebles de baño", en: "Bathroom furniture", ar: "أثاث الحمّام" },
    description: {
      es: "Mobiliario de baño, lavabos, espejos y armarios con un enfoque funcional y de diseño cuidado.",
      en: "Bathroom furniture, washbasins, mirrors and cabinets with a functional, carefully designed approach.",
      ar: "أثاث حمّام ومغاسل ومرايا وخزائن بنهج عملي وتصميم متقن.",
    },
  },
  {
    name: "Schmidt",
    status: "active",
    img: "placeholders/cocina.svg",
    category: { es: "Cocinas y mobiliario a medida", en: "Kitchens & custom furniture", ar: "مطابخ وأثاث حسب الطلب" },
    description: {
      es: "Cocinas, armarios y mobiliario interior a medida, con un diseño integral y personalizado para cada espacio.",
      en: "Custom kitchens, wardrobes and interior furniture, with integral, personalised design for each space.",
      ar: "مطابخ وخزائن وأثاث داخلي حسب الطلب، بتصميم متكامل ومخصّص لكل مساحة.",
    },
  },
  {
    name: "Gaboli Luigi",
    status: "active",
    img: "brands/gaboli-luigi/gaboli-luigi-gaboli-luigi-2-card.webp",
    category: { es: "Grifería y accesorios de baño", en: "Bathroom taps & accessories", ar: "حنفيات وإكسسوارات الحمّام" },
    description: {
      es: "Grifería y accesorios de baño de fabricación italiana, complemento de diseño para baños contemporáneos.",
      en: "Italian-made bathroom taps and accessories, a design complement for contemporary bathrooms.",
      ar: "حنفيات وإكسسوارات حمّام إيطالية الصنع، إضافة تصميمية للحمّامات العصرية.",
    },
  },
  {
    name: "Montana SL",
    status: "pending",
    img: "placeholders/minimal.svg",
    category: { es: "Pendiente de confirmar", en: "Pending confirmation", ar: "قيد التأكيد" },
    description: {
      es: "Marca colaboradora pendiente de verificación. Añade la web oficial para activar su catálogo.",
      en: "Partner brand pending verification. Add the official website to activate its catalogue.",
      ar: "علامة شريكة قيد التحقق. أضف الموقع الرسمي لتفعيل كتالوجها.",
    },
  },
  {
    name: "Dugres Cerámicas",
    status: "pending",
    img: "placeholders/cemento.svg",
    category: { es: "Pendiente de confirmar", en: "Pending confirmation", ar: "قيد التأكيد" },
    description: {
      es: "Posible confusión con «Dual Gres» (https://dualgres.com/). Confirma la marca y web correctas antes de descargar.",
      en: "Possible confusion with 'Dual Gres' (https://dualgres.com/). Confirm the correct brand and website before downloading.",
      ar: "احتمال خلط مع «Dual Gres» (https://dualgres.com/). أكّد العلامة والموقع الصحيحين قبل التنزيل.",
    },
  },
];

const CATEGORIES: { title: string; img: string; description: L }[] = [
  { title: "Pavimentos", img: "placeholders/piedra.svg", description: { es: "Suelos resistentes con acabados naturales para cada estancia.", en: "Durable floors with natural finishes for every room.", ar: "أرضيات متينة بتشطيبات طبيعية لكل غرفة." } },
  { title: "Revestimientos", img: "placeholders/cemento.svg", description: { es: "Paredes con textura, color y profundidad arquitectónica.", en: "Walls with texture, colour and architectural depth.", ar: "جدران بملمس ولون وعمق معماري." } },
  { title: "Porcelánico", img: "placeholders/marmol.svg", description: { es: "Máxima durabilidad técnica con apariencia premium.", en: "Maximum technical durability with a premium look.", ar: "أقصى متانة تقنية بمظهر فاخر." } },
  { title: "Gran formato", img: "placeholders/minimal.svg", description: { es: "Superficies continuas que amplían visualmente el espacio.", en: "Continuous surfaces that visually expand the space.", ar: "أسطح متصلة توسّع المساحة بصريًا." } },
  { title: "Baños", img: "placeholders/bano.svg", description: { es: "Ambientes de baño completos, elegantes y funcionales.", en: "Complete bathroom spaces, elegant and functional.", ar: "مساحات حمّام متكاملة، أنيقة وعملية." } },
  { title: "Cocinas", img: "placeholders/cocina.svg", description: { es: "Cocinas a medida con materiales sofisticados y duraderos.", en: "Custom kitchens with sophisticated, durable materials.", ar: "مطابخ حسب الطلب بمواد راقية ومتينة." } },
  { title: "Muebles de baño", img: "placeholders/bano.svg", description: { es: "Mobiliario, lavabos y espejos para equipar el baño.", en: "Furniture, washbasins and mirrors to fit out the bathroom.", ar: "أثاث ومغاسل ومرايا لتجهيز الحمّام." } },
  { title: "Grifería y accesorios", img: "placeholders/bano.svg", description: { es: "Grifería y complementos de diseño para el baño.", en: "Taps and design complements for the bathroom.", ar: "حنفيات وإضافات تصميمية للحمّام." } },
  { title: "Exterior y terrazas", img: "placeholders/exterior.svg", description: { es: "Antideslizante y resistente para espacios al aire libre.", en: "Slip-resistant and durable for outdoor spaces.", ar: "مقاوم للانزلاق ومتين للمساحات الخارجية." } },
];

async function copyImage(srcRel: string, destDir: string, baseName: string) {
  const src = path.join(ROOT, "public", srcRel);
  const ext = path.extname(srcRel) || ".webp";
  const dest = path.join(destDir, `${baseName}${ext}`);
  try {
    await fs.copyFile(src, dest);
  } catch (err) {
    console.warn(`  ⚠ no se pudo copiar ${srcRel}: ${(err as Error).message}`);
  }
}

async function main() {
  let b = 0;
  for (const [i, brand] of BRANDS.entries()) {
    const dir = path.join(BRANDS_OUT, brand.name);
    await fs.mkdir(dir, { recursive: true });
    const info: Record<string, unknown> = {
      category: brand.category,
      description: brand.description,
      status: brand.status,
      order: i + 1,
    };
    if (brand.url) info.url = brand.url;
    await fs.writeFile(
      path.join(dir, "info.json"),
      JSON.stringify(info, null, 2),
      "utf8",
    );
    await copyImage(brand.img, dir, "visual");
    b++;
  }

  let c = 0;
  for (const [i, cat] of CATEGORIES.entries()) {
    const dir = path.join(CATS_OUT, cat.title);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      path.join(dir, "info.json"),
      JSON.stringify({ description: cat.description, order: i + 1 }, null, 2),
      "utf8",
    );
    await copyImage(cat.img, dir, "cover");
    c++;
  }

  console.log(`\n✓ ${b} marcas → public/catalog/brands`);
  console.log(`✓ ${c} categorías → public/catalog/categories\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
