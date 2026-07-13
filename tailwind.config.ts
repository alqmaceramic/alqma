import type { Config } from "tailwindcss";

/**
 * Paleta de marca — tonos neutros mediterráneos.
 * Ajusta estos valores para reflejar la identidad final de la empresa.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      // Paleta basada en variables CSS para poder cambiar el tema (temporadas)
      // en caliente. Los valores por defecto (tema "original") están en
      // globals.css (:root); el tema activo los sobreescribe desde el <html>.
      colors: {
        // Paleta "dark luxe" de la one-page de Alqma (fija, no depende del
        // sistema de temas estacionales — la matriz mantiene su identidad).
        // Monocromo puro (grises neutros + blanco como acento): deliberadamente
        // alejada de los terracotas mediterráneos de elhadiriceramic.com.
        night: "#0E0E0E",
        soot: "#161616",
        seam: "#2B2B2B",
        bone: "#E8E8E8",
        fog: "#9A9A9A",
        ember: "#FFFFFF",
        ivory: "rgb(var(--c-ivory) / <alpha-value>)",
        sand: "rgb(var(--c-sand) / <alpha-value>)",
        stone: "rgb(var(--c-stone) / <alpha-value>)",
        clay: "rgb(var(--c-clay) / <alpha-value>)",
        terracotta: "rgb(var(--c-terracotta) / <alpha-value>)",
        charcoal: "rgb(var(--c-charcoal) / <alpha-value>)",
        graphite: "rgb(var(--c-graphite) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        // Serif editorial para titulares (Fraunces + Amiri para el árabe).
        display: [
          "var(--font-display)",
          "var(--font-display-ar)",
          "Georgia",
          "serif",
        ],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      maxWidth: {
        container: "1280px",
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(43, 39, 36, 0.18)",
        card: "0 20px 60px -24px rgba(43, 39, 36, 0.28)",
      },
      transitionTimingFunction: {
        apple: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
