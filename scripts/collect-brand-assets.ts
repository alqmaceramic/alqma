/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  collect-brand-assets.ts
 *  Descubre y (opcionalmente) descarga imágenes de las webs oficiales de marca.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  ⚠️  LEGAL / ÉTICA
 *  - Solo usa imágenes de webs oficiales públicas para las que tengas derechos
 *    como distribuidor/partner.
 *  - Este script RESPETA robots.txt y NO intenta saltar logins, paywalls ni
 *    protección anti-bot.
 *  - Por defecto se ejecuta en MODO DRY-RUN: solo DESCUBRE y reporta URLs, NO
 *    descarga nada. Para descargar, debes confirmar explícitamente los derechos:
 *
 *        npm run collect:assets -- --download
 *
 *    (o variable de entorno CONFIRM_RIGHTS=1)
 *
 *  USO:
 *    npm run collect:assets               # dry-run: genera el informe de URLs
 *    npm run collect:assets -- --download # descarga (requiere derechos confirmados)
 *
 *  REQUISITOS (instalar bajo demanda):
 *    npm i -D playwright tsx
 *    npx playwright install chromium
 *
 *  SALIDA:
 *    - /public/brands/{slug}/raw/*           (imágenes originales, si --download)
 *    - /public/brands/assets-manifest.json   (metadatos de cada imagen)
 *    - /asset-report/brand-assets-report.md  (resumen por marca)
 *    - /asset-report/skipped-images.md       (descubiertas/omitidas + motivo)
 *
 *  Después ejecuta:  npm run optimize:images
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { chromium, type Browser, type Page } from "playwright";
import { promises as fs } from "node:fs";
import path from "node:path";
import { URL } from "node:url";
import { activeBrands } from "../data/brands";

// ── Configuración ────────────────────────────────────────────────────────────
const DOWNLOAD =
  process.argv.includes("--download") || process.env.CONFIRM_RIGHTS === "1";
const MIN_WIDTH = 800; // preferir imágenes anchas (px)
const MAX_PAGES_PER_BRAND = 8; // páginas a visitar por marca
const MAX_IMAGES_PER_BRAND = 18; // tope de imágenes recogidas por marca
const NAV_TIMEOUT = 30_000;

const ROOT = path.resolve(__dirname, "..");
const PUBLIC_BRANDS = path.join(ROOT, "public", "brands");
const REPORT_DIR = path.join(ROOT, "asset-report");

// Palabras clave para PRIORIZAR páginas de producto/colección.
const PAGE_KEYWORDS = [
  "colec", "coleccion", "collection", "product", "producto", "catalog",
  "catalogo", "gama", "serie", "series", "ambient", "gallery", "galeria",
  "bano", "bagno", "bathroom", "cocina", "kitchen", "porcel", "tile", "azulejo",
];

// Palabras clave para EXCLUIR imágenes irrelevantes (iconos, logos, social…).
const EXCLUDE_KEYWORDS = [
  "logo", "icon", "sprite", "favicon", "flag", "social", "cookie", "pixel",
  "tracking", "avatar", "placeholder", "loader", "spinner", "arrow", "badge",
];

type ImageRecord = {
  brand: string;
  brandSlug: string;
  imageUrl: string;
  pageUrl: string;
  width: number | null;
  height: number | null;
  alt: string;
  collectedAt: string;
  downloaded: boolean;
  localPath: string | null;
  skipReason?: string;
};

// ── Utilidades robots.txt (parser mínimo para User-agent: *) ─────────────────
async function getDisallowRules(origin: string): Promise<string[]> {
  try {
    const res = await fetch(new URL("/robots.txt", origin).toString());
    if (!res.ok) return [];
    const text = await res.text();
    const rules: string[] = [];
    let appliesToAll = false;
    for (const raw of text.split("\n")) {
      const line = raw.split("#")[0].trim();
      if (!line) continue;
      const [field, ...rest] = line.split(":");
      const value = rest.join(":").trim();
      const key = field.trim().toLowerCase();
      if (key === "user-agent") appliesToAll = value === "*";
      else if (key === "disallow" && appliesToAll && value) rules.push(value);
    }
    return rules;
  } catch {
    return [];
  }
}

function isAllowed(urlStr: string, disallow: string[]): boolean {
  try {
    const { pathname } = new URL(urlStr);
    return !disallow.some((rule) => pathname.startsWith(rule));
  } catch {
    return false;
  }
}

// ── Descubrimiento de enlaces de producto/colección ──────────────────────────
async function discoverPages(page: Page, origin: string): Promise<string[]> {
  const hrefs: string[] = await page.$$eval("a[href]", (as) =>
    as.map((a) => (a as HTMLAnchorElement).href),
  );
  const sameOrigin = hrefs.filter((h) => {
    try {
      return new URL(h).origin === origin;
    } catch {
      return false;
    }
  });
  const scored = sameOrigin.filter((h) =>
    PAGE_KEYWORDS.some((k) => h.toLowerCase().includes(k)),
  );
  return Array.from(new Set(scored)).slice(0, MAX_PAGES_PER_BRAND);
}

// ── Extracción de imágenes de una página ─────────────────────────────────────
async function extractImages(
  page: Page,
): Promise<{ url: string; width: number | null; height: number | null; alt: string }[]> {
  return page.evaluate(() => {
    const out: { url: string; width: number | null; height: number | null; alt: string }[] = [];
    const push = (url: string, w: number | null, h: number | null, alt: string) => {
      if (url && url.startsWith("http")) out.push({ url, width: w, height: h, alt });
    };

    // <img> (usa naturalWidth real)
    document.querySelectorAll("img").forEach((img) => {
      const el = img as HTMLImageElement;
      const src = el.currentSrc || el.src;
      push(src, el.naturalWidth || null, el.naturalHeight || null, el.alt || "");
    });

    // <source srcset> dentro de <picture>
    document.querySelectorAll("picture source[srcset]").forEach((s) => {
      const srcset = (s as HTMLSourceElement).srcset;
      const first = srcset.split(",")[0]?.trim().split(" ")[0];
      if (first) push(first, null, null, "");
    });

    // background-image en estilos inline
    document.querySelectorAll<HTMLElement>("[style*='background']").forEach((el) => {
      const m = el.style.backgroundImage?.match(/url\(["']?(.*?)["']?\)/);
      if (m?.[1]) push(m[1], null, null, "");
    });

    return out;
  });
}

// ── Descarga de una imagen ───────────────────────────────────────────────────
async function downloadImage(url: string, dest: string): Promise<boolean> {
  try {
    const res = await fetch(url);
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(dest, buf);
    return true;
  } catch {
    return false;
  }
}

// ── Proceso por marca ────────────────────────────────────────────────────────
async function processBrand(
  browser: Browser,
  brand: (typeof activeBrands)[number],
): Promise<ImageRecord[]> {
  const records: ImageRecord[] = [];
  if (!brand.officialUrl) return records;

  const origin = new URL(brand.officialUrl).origin;
  const disallow = await getDisallowRules(origin);
  console.log(`\n▶ ${brand.name} — robots.txt: ${disallow.length} reglas Disallow`);

  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (compatible; CeramicaPremiumAssetBot/1.0; +partner-use-only)",
  });
  // tsx/esbuild instrumenta las funciones de page.evaluate con un helper `__name`
  // que no existe en el navegador. Lo definimos como no-op (string para evitar
  // que esbuild también instrumente esta inicialización).
  await context.addInitScript(
    "window.__name = window.__name || function (f) { return f; };",
  );
  const page = await context.newPage();
  page.setDefaultTimeout(NAV_TIMEOUT);

  const visit = new Set<string>();
  try {
    if (!isAllowed(brand.officialUrl, disallow)) {
      console.log("  ⚠ robots.txt no permite la home. Se omite la marca.");
      await context.close();
      return records;
    }
    await page.goto(brand.officialUrl, { waitUntil: "domcontentloaded" });
    visit.add(brand.officialUrl);

    const sub = await discoverPages(page, origin);
    for (const u of sub) if (isAllowed(u, disallow)) visit.add(u);

    const seen = new Set<string>();
    for (const url of visit) {
      if (records.length >= MAX_IMAGES_PER_BRAND) break;
      try {
        if (url !== brand.officialUrl)
          await page.goto(url, { waitUntil: "domcontentloaded" });
        // Pequeña espera para lazy-loading de imágenes.
        await page.waitForTimeout(800);
        const imgs = await extractImages(page);

        for (const img of imgs) {
          if (records.length >= MAX_IMAGES_PER_BRAND) break;
          if (seen.has(img.url)) continue;
          seen.add(img.url);

          const lower = img.url.toLowerCase();
          const excluded = EXCLUDE_KEYWORDS.find((k) => lower.includes(k));
          const tooSmall = img.width !== null && img.width < MIN_WIDTH;

          const record: ImageRecord = {
            brand: brand.name,
            brandSlug: brand.slug,
            imageUrl: img.url,
            pageUrl: url,
            width: img.width,
            height: img.height,
            alt: img.alt,
            collectedAt: new Date().toISOString(),
            downloaded: false,
            localPath: null,
          };

          if (excluded) {
            record.skipReason = `excluido por palabra clave: ${excluded}`;
            records.push(record);
            continue;
          }
          if (tooSmall) {
            record.skipReason = `ancho ${img.width}px < ${MIN_WIDTH}px`;
            records.push(record);
            continue;
          }

          if (DOWNLOAD) {
            const rawDir = path.join(PUBLIC_BRANDS, brand.slug, "raw");
            await fs.mkdir(rawDir, { recursive: true });
            const ext = path.extname(new URL(img.url).pathname) || ".jpg";
            const fileName = `${brand.slug}-${seen.size}${ext}`;
            const dest = path.join(rawDir, fileName);
            const ok = await downloadImage(img.url, dest);
            record.downloaded = ok;
            record.localPath = ok
              ? `/brands/${brand.slug}/raw/${fileName}`
              : null;
            if (!ok) record.skipReason = "fallo en la descarga";
          } else {
            record.skipReason = "dry-run (no descargado; falta confirmar derechos)";
          }
          records.push(record);
        }
      } catch (err) {
        console.log(`  ⚠ Error en ${url}: ${(err as Error).message}`);
      }
    }
  } catch (err) {
    console.log(`  ⚠ Error navegando ${brand.name}: ${(err as Error).message}`);
  } finally {
    await context.close();
  }

  const kept = records.filter((r) => r.downloaded || (!DOWNLOAD && !r.skipReason?.includes("excluido") && !r.skipReason?.includes("<")));
  console.log(`  ✓ ${records.length} imágenes analizadas, ${kept.length} candidatas válidas`);
  return records;
}

// ── Generación de informes ───────────────────────────────────────────────────
async function writeReports(all: ImageRecord[]) {
  await fs.mkdir(REPORT_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_BRANDS, { recursive: true });

  // Manifest JSON
  await fs.writeFile(
    path.join(PUBLIC_BRANDS, "assets-manifest.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), mode: DOWNLOAD ? "download" : "dry-run", images: all }, null, 2),
  );

  // Informe por marca
  const byBrand = new Map<string, ImageRecord[]>();
  for (const r of all) byBrand.set(r.brand, [...(byBrand.get(r.brand) ?? []), r]);

  let md = `# Informe de recopilación de imágenes\n\n`;
  md += `- Fecha: ${new Date().toISOString()}\n`;
  md += `- Modo: **${DOWNLOAD ? "DESCARGA" : "DRY-RUN (solo descubrimiento)"}**\n\n`;
  for (const [brand, recs] of byBrand) {
    const valid = recs.filter((r) => r.downloaded);
    md += `## ${brand}\n\n`;
    md += `- Analizadas: ${recs.length} · Descargadas: ${valid.length}\n\n`;
    md += `| Imagen | Página | Tamaño | Estado |\n|---|---|---|---|\n`;
    for (const r of recs.slice(0, 30)) {
      md += `| ${r.imageUrl} | ${r.pageUrl} | ${r.width ?? "?"}×${r.height ?? "?"} | ${r.downloaded ? "descargada" : r.skipReason ?? "—"} |\n`;
    }
    md += `\n`;
  }
  await fs.writeFile(path.join(REPORT_DIR, "brand-assets-report.md"), md);

  // Omitidas / pendientes
  const skipped = all.filter((r) => !r.downloaded);
  let sk = `# Imágenes descubiertas no descargadas\n\n`;
  sk += `Revisa estas URLs y descarga/aprueba manualmente las que tengas derecho a usar.\n\n`;
  for (const r of skipped) {
    sk += `- [${r.brand}] ${r.imageUrl}\n  - Página: ${r.pageUrl}\n  - Motivo: ${r.skipReason ?? "—"}\n`;
  }
  await fs.writeFile(path.join(REPORT_DIR, "skipped-images.md"), sk);
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log(`\n=== Recopilación de imágenes de marca ===`);
  console.log(`Modo: ${DOWNLOAD ? "DESCARGA (derechos confirmados)" : "DRY-RUN (solo informe)"}\n`);
  if (!DOWNLOAD) {
    console.log("ℹ Para descargar, confirma derechos y usa: npm run collect:assets -- --download\n");
  }

  const browser = await chromium.launch();
  const all: ImageRecord[] = [];
  try {
    for (const brand of activeBrands) {
      const recs = await processBrand(browser, brand);
      all.push(...recs);
    }
  } finally {
    await browser.close();
  }

  await writeReports(all);
  console.log(`\n✓ Informes escritos en /asset-report y /public/brands/assets-manifest.json`);
  if (DOWNLOAD) console.log(`✓ Ahora ejecuta: npm run optimize:images\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
