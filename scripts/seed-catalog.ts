/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  seed-catalog.ts  (AYUDA DE MIGRACIÓN — un solo uso)
 *  Copia los 40 placeholders de New Tiles ya existentes
 *  (public/brands/new-tiles/placeholders/{id}.webp) a la NUEVA estructura de
 *  carpetas: public/catalog/active-products/New Tiles/{Producto}/{Tamaño}/...
 *
 *  Sirve para demostrar el flujo basado en carpetas. Puedes borrar este script
 *  cuando ya gestiones el catálogo solo con carpetas.
 *
 *  USO:  npx tsx scripts/seed-catalog.ts
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { newTilesProducts } from "../data/products";

const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "public", "brands", "new-tiles", "placeholders");
const DEST_BASE = path.join(
  ROOT,
  "public",
  "catalog",
  "active-products",
  "New Tiles",
);

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** "CALACATTA BRILLO RECT" → "Calacatta Brillo Rect" */
const titleCase = (s: string) =>
  s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");

async function main() {
  let copied = 0;
  for (const p of newTilesProducts) {
    if (!p.size) continue;
    const product = titleCase(p.title);
    const destDir = path.join(DEST_BASE, product, p.size);
    await fs.mkdir(destDir, { recursive: true });
    const src = path.join(SRC_DIR, `${p.id}.webp`);
    const dest = path.join(destDir, `${slugify(product)}-${p.size}.webp`);
    try {
      await fs.copyFile(src, dest);
      copied++;
    } catch (err) {
      console.warn(`  ⚠ No se pudo copiar ${p.id}: ${(err as Error).message}`);
    }
  }
  console.log(`\n✓ ${copied} imágenes copiadas a public/catalog/active-products/New Tiles\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
