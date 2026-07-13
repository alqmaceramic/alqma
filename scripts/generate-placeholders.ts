/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  generate-placeholders.ts
 *  Crea un archivo .webp de marcador de posición para CADA producto New Tiles,
 *  con el MISMO nombre que su `id`, en:
 *      public/brands/new-tiles/placeholders/{id}.webp
 *
 *  Así puedes sustituir cualquier placeholder por tu foto real simplemente
 *  guardando tu imagen con ese mismo nombre de archivo (misma carpeta).
 *
 *  USO:   npm run generate:placeholders
 *  REQ.:  sharp, tsx (ya incluidos en devDependencies)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import sharp from "sharp";
import { promises as fs } from "node:fs";
import path from "node:path";
import { newTilesProducts, type Finish } from "../data/products";

const OUT_DIR = path.resolve(
  __dirname,
  "..",
  "public",
  "brands",
  "new-tiles",
  "placeholders",
);

// Degradado y color de texto por acabado (coincide con TileBackground.tsx).
const STYLE: Record<Finish, { from: string; to: string; text: string; light: boolean }> = {
  Mármol: { from: "#F6F3EE", to: "#DED7CC", text: "#2B2724", light: true },
  Piedra: { from: "#ECE4D7", to: "#C9B79E", text: "#2B2724", light: true },
  Cemento: { from: "#E5E3DF", to: "#BFBBB4", text: "#2B2724", light: true },
  Madera: { from: "#E7D4B6", to: "#B98E5E", text: "#3B2A18", light: true },
  Color: { from: "#6FC3BA", to: "#3E7C6A", text: "#FFFFFF", light: false },
  Minimal: { from: "#FAF7F2", to: "#E7E0D6", text: "#2B2724", light: true },
  Mediterráneo: { from: "#E6BBA0", to: "#C0714E", text: "#FFFFFF", light: false },
  Baño: { from: "#E9ECEC", to: "#C5CCCD", text: "#2B2724", light: true },
  Cocina: { from: "#D8C7AC", to: "#7A7066", text: "#FFFFFF", light: false },
  Exterior: { from: "#D6CEB8", to: "#969C84", text: "#2B2724", light: true },
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** SVG 1000×1250 (4:5) con degradado + marca, colección y tamaño sutiles. */
function svg(collection: string, size: string, finish: Finish): string {
  const s = STYLE[finish] ?? STYLE.Minimal;
  const t = s.text;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1250" viewBox="0 0 1000 1250">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${s.from}"/>
      <stop offset="1" stop-color="${s.to}"/>
    </linearGradient>
    <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="1.0" numOctaves="2"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 0"/></filter>
  </defs>
  <rect width="1000" height="1250" fill="url(#g)"/>
  <text x="64" y="96" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="5" fill="${t}" opacity="0.42">NEW TILES</text>
  <text x="500" y="610" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="78" font-weight="700" letter-spacing="-1" fill="${t}" opacity="0.26">${esc(collection)}</text>
  <text x="500" y="678" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="500" letter-spacing="2" fill="${t}" opacity="0.34">${esc(size)}</text>
  <text x="500" y="1190" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" letter-spacing="3" fill="${t}" opacity="0.3">${esc(finish.toUpperCase())}</text>
  <rect width="1000" height="1250" filter="url(#n)" opacity="0.06"/>
</svg>`;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log(`\nGenerando ${newTilesProducts.length} placeholders en:\n  ${OUT_DIR}\n`);

  let ok = 0;
  for (const p of newTilesProducts) {
    const file = path.join(OUT_DIR, `${p.id}.webp`);
    const buffer = Buffer.from(
      svg(p.collection ?? p.brand, p.size ?? "", p.finish),
    );
    await sharp(buffer).webp({ quality: 88 }).toFile(file);
    ok++;
    console.log(`  ✓ ${p.id}.webp`);
  }

  console.log(`\n✓ ${ok} placeholders .webp creados.`);
  console.log(
    `\nSustituye cualquiera por tu foto guardándola con el MISMO nombre de archivo.\n`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
