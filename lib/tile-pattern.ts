/**
 * Patrón de azulejos compartido (visualizador del sitio + editor del admin).
 *
 * Genera el fondo CSS de un azulejo repetido A ESCALA REAL con junta ("grout")
 * de color y grosor configurables: línea de junta + micro-sombra de canto para
 * dar relieve, más una variación sutil de tono entre piezas que rompe el efecto
 * "fotocopia".
 */

import type { CSSProperties } from "react";

/** Escala por defecto: ~1,7 px por cm (≈4 m visibles en una escena de 700 px). */
export const DEFAULT_PX_PER_CM = 1.7;

/** Junta: color (terna "r, g, b") + grosor en px. */
export type Grout = { color: string; width: number };

/** Paleta de colores de junta habituales en obra. */
export const GROUT_PRESETS: { key: string; label: string; color: string }[] = [
  { key: "grey", label: "Cement grey", color: "150, 144, 135" },
  { key: "ivory", label: "Ivory", color: "228, 220, 208" },
  { key: "beige", label: "Sand", color: "198, 183, 162" },
  { key: "white", label: "White", color: "244, 241, 235" },
  { key: "charcoal", label: "Charcoal", color: "72, 66, 60" },
];

export const DEFAULT_GROUT: Grout = { color: "150, 144, 135", width: 2 };

/** "60x120" → [60, 120] en cm; null si no es parseable. */
export function parseTileSize(size: string): [number, number] | null {
  const m = size.trim().match(/^(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)$/i);
  if (!m) return null;
  const w = parseFloat(m[1].replace(",", "."));
  const h = parseFloat(m[2].replace(",", "."));
  if (!w || !h) return null;
  return [w, h];
}

/**
 * Fondo CSS con la textura repetida + juntas de color.
 * @param landscape intercambia ancho×alto (formato en horizontal)
 * @param pxPerCm   escala del patrón (la "ratio" editable)
 * @param grout     color y grosor de la junta
 */
export function tiledBackground(
  image: string,
  cm: [number, number],
  landscape: boolean,
  pxPerCm: number = DEFAULT_PX_PER_CM,
  grout: Grout = DEFAULT_GROUT,
): CSSProperties {
  const [cw, ch] = landscape ? [cm[1], cm[0]] : [cm[0], cm[1]];
  const w = Math.max(10, cw * pxPerCm);
  const h = Math.max(10, ch * pxPerCm);
  const gw = Math.max(0.5, grout.width); // grosor de la junta (px)
  const edge = Math.min(0.6, gw / 3); // sombra de canto (relieve)
  const line = `rgb(${grout.color})`;
  const shadow = "rgba(38, 34, 30, 0.28)"; // canto del azulejo contra la junta

  // Junta = seam RECESADO centrado en el borde entre piezas: sombra · color ·
  // sombra. Es la MISMA rejilla del despiece (no una rejilla añadida encima):
  // se desplaza media junta para caer justo sobre la línea de unión.
  const band = (dir: "right" | "bottom", len: number) =>
    `repeating-linear-gradient(to ${dir}, ${shadow} 0 ${edge}px, ${line} ${edge}px ${gw - edge}px, ${shadow} ${gw - edge}px ${gw}px, transparent ${gw}px ${len}px)`;

  return {
    backgroundImage: [
      band("right", w),
      band("bottom", h),
      `url("${encodeURI(image)}")`,
    ].join(", "),
    backgroundSize: `${w}px ${h}px, ${w}px ${h}px, ${w}px ${h}px`,
    // Centra cada junta sobre la línea de unión (media junta hacia atrás).
    backgroundPosition: `${-gw / 2}px 0, 0 ${-gw / 2}px, 0 0`,
    backgroundColor: `rgb(${grout.color})`,
  };
}

/** Yeso neutro para superficies sin azulejo. */
export const PLASTER: CSSProperties = {
  backgroundImage:
    "linear-gradient(180deg, rgb(241 234 224) 0%, rgb(232 224 212) 100%)",
};
