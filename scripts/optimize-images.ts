/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  optimize-images.ts
 *  Convierte las imágenes descargadas (public/brands/{slug}/raw/) a .webp
 *  optimizado en 4 tamaños responsive: thumbnail, card, large, hero.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  REQUISITOS:
 *    npm i -D sharp tsx
 *
 *  USO:
 *    npm run optimize:images
 *
 *  ENTRADA:  /public/brands/{slug}/raw/*.{jpg,png,webp}
 *  SALIDA:   /public/brands/{slug}/{nombre}-{tamaño}.webp
 *            + actualiza /public/brands/assets-manifest.json con las variantes
 *
 *  Tamaños generados (ancho en px):
 *    thumbnail 400 · card 800 · large 1600 · hero 2400
 *
 *  Después, en data/products.ts:
 *    - cambia  image: placeholder  ->  image: "/brands/{slug}/{nombre}-card.webp"
 *    - cambia  isPlaceholder: true ->  false
 * ─────────────────────────────────────────────────────────────────────────────
 */

import sharp from "sharp";
import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const PUBLIC_BRANDS = path.join(ROOT, "public", "brands");

const SIZES: Record<string, number> = {
  thumbnail: 400,
  card: 800,
  large: 1600,
  hero: 2400,
};

const INPUT_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

type Variant = { size: string; width: number; path: string };

async function listBrandSlugs(): Promise<string[]> {
  try {
    const entries = await fs.readdir(PUBLIC_BRANDS, { withFileTypes: true });
    return entries.filter((e) => e.isDirectory()).map((e) => e.name);
  } catch {
    return [];
  }
}

async function optimizeFile(
  slug: string,
  file: string,
): Promise<{ source: string; variants: Variant[] }> {
  const rawPath = path.join(PUBLIC_BRANDS, slug, "raw", file);
  const baseName = path
    .basename(file, path.extname(file))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const meta = await sharp(rawPath).metadata();
  const srcWidth = meta.width ?? 0;
  const variants: Variant[] = [];

  for (const [size, width] of Object.entries(SIZES)) {
    // No agrandar por encima del original.
    const target = Math.min(width, srcWidth || width);
    const outName = `${slug}-${baseName}-${size}.webp`;
    const outPath = path.join(PUBLIC_BRANDS, slug, outName);
    await sharp(rawPath)
      .resize({ width: target, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(outPath);
    variants.push({ size, width: target, path: `/brands/${slug}/${outName}` });
  }

  return { source: `/brands/${slug}/raw/${file}`, variants };
}

async function main() {
  console.log("\n=== Optimización de imágenes a WebP ===\n");
  const slugs = await listBrandSlugs();
  if (slugs.length === 0) {
    console.log("No hay imágenes en /public/brands. Ejecuta antes el scraper:");
    console.log("  npm run collect:assets -- --download\n");
    return;
  }

  const manifest: Record<string, unknown>[] = [];

  for (const slug of slugs) {
    const rawDir = path.join(PUBLIC_BRANDS, slug, "raw");
    let files: string[] = [];
    try {
      files = (await fs.readdir(rawDir)).filter((f) =>
        INPUT_EXT.has(path.extname(f).toLowerCase()),
      );
    } catch {
      continue; // sin carpeta raw para esta marca
    }
    if (files.length === 0) continue;

    console.log(`▶ ${slug}: ${files.length} archivo(s)`);
    for (const file of files) {
      try {
        const result = await optimizeFile(slug, file);
        manifest.push({ brandSlug: slug, ...result });
        console.log(`  ✓ ${file} → ${Object.keys(SIZES).length} variantes webp`);
      } catch (err) {
        console.log(`  ⚠ ${file}: ${(err as Error).message}`);
      }
    }
  }

  // Fusiona/escribe el manifest de variantes optimizadas.
  const manifestPath = path.join(PUBLIC_BRANDS, "optimized-manifest.json");
  await fs.writeFile(
    manifestPath,
    JSON.stringify(
      { generatedAt: new Date().toISOString(), sizes: SIZES, items: manifest },
      null,
      2,
    ),
  );

  console.log(`\n✓ ${manifest.length} imágenes optimizadas.`);
  console.log(`✓ Manifest: /public/brands/optimized-manifest.json`);
  console.log(`\nSiguiente paso: actualiza data/products.ts con las rutas -card.webp y pon isPlaceholder:false.\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
