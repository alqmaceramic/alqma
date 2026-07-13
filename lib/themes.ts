import type { CSSProperties } from "react";

/**
 * Temas estacionales para cambiar la gama de color de TODO el sitio.
 * Cada tema define los 7 colores de la marca como tripletes "R G B" (para
 * permitir opacidad). El tema "original" mantiene la paleta actual.
 *
 * Mantén SIEMPRE: ivory/sand claros (fondos), charcoal oscuro (texto),
 * terracotta como acento distinguible → así la web sigue siendo legible.
 */
export type ThemeVars = {
  ivory: string;
  sand: string;
  stone: string;
  clay: string;
  terracotta: string;
  charcoal: string;
  graphite: string;
};

export type Theme = {
  id: string;
  label: string;
  /** Estación / descripción corta (se muestra en el panel). */
  note: string;
  vars: ThemeVars;
};

export const THEMES: Theme[] = [
  {
    id: "original",
    label: "Original",
    note: "Mediterranean neutrals (current)",
    vars: {
      ivory: "250 247 242",
      sand: "241 234 224",
      stone: "216 207 196",
      clay: "184 168 146",
      terracotta: "192 113 78",
      charcoal: "43 39 36",
      graphite: "107 99 91",
    },
  },
  {
    id: "spring",
    label: "Spring",
    note: "Fresh sage & cream",
    vars: {
      ivory: "248 250 244",
      sand: "235 241 228",
      stone: "205 216 198",
      clay: "162 180 144",
      terracotta: "122 150 80",
      charcoal: "37 43 34",
      graphite: "96 104 86",
    },
  },
  {
    id: "summer",
    label: "Summer",
    note: "Warm coral & sun",
    vars: {
      ivory: "253 248 242",
      sand: "249 237 226",
      stone: "226 208 192",
      clay: "200 172 144",
      terracotta: "224 110 76",
      charcoal: "45 38 33",
      graphite: "114 100 89",
    },
  },
  {
    id: "autumn",
    label: "Autumn",
    note: "Rust & amber",
    vars: {
      ivory: "249 244 236",
      sand: "240 228 212",
      stone: "216 197 174",
      clay: "190 158 118",
      terracotta: "178 92 46",
      charcoal: "44 35 29",
      graphite: "110 93 78",
    },
  },
  {
    id: "winter",
    label: "Winter",
    note: "Cool slate & deep blue",
    vars: {
      ivory: "244 247 250",
      sand: "229 235 242",
      stone: "199 210 221",
      clay: "150 168 188",
      terracotta: "45 110 142",
      charcoal: "28 37 47",
      graphite: "90 102 116",
    },
  },
  {
    id: "ramadan",
    label: "Ramadan",
    note: "Emerald & soft gold",
    vars: {
      ivory: "248 246 240",
      sand: "239 236 224",
      stone: "214 206 186",
      clay: "180 166 124",
      terracotta: "26 112 82",
      charcoal: "31 38 32",
      graphite: "96 100 86",
    },
  },
  {
    id: "mocha",
    label: "Mocha Mousse",
    note: "On-trend warm cocoa (Pantone 2025)",
    vars: {
      ivory: "247 243 238",
      sand: "238 230 221",
      stone: "214 200 187",
      clay: "184 158 138",
      terracotta: "164 120 100",
      charcoal: "58 45 38",
      graphite: "122 104 92",
    },
  },
  {
    id: "greyscale",
    label: "Greyscale",
    note: "Clean monochrome neutrals",
    vars: {
      ivory: "246 246 246",
      sand: "235 235 236",
      stone: "210 210 212",
      clay: "168 168 171",
      terracotta: "82 82 86",
      charcoal: "31 31 33",
      graphite: "104 104 108",
    },
  },
];

export const themeById = (id: string): Theme =>
  THEMES.find((t) => t.id === id) ?? THEMES[0];

/** Estilo inline para el <html>: aplica las variables CSS del tema activo. */
export const themeStyle = (id: string): CSSProperties => {
  const v = themeById(id).vars;
  return {
    "--c-ivory": v.ivory,
    "--c-sand": v.sand,
    "--c-stone": v.stone,
    "--c-clay": v.clay,
    "--c-terracotta": v.terracotta,
    "--c-charcoal": v.charcoal,
    "--c-graphite": v.graphite,
  } as CSSProperties;
};

/** Color CSS usable (con opacidad opcional) de una variable del tema. */
export const swatch = (rgb: string, alpha = 1) => `rgb(${rgb} / ${alpha})`;
