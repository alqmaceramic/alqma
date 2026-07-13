"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { alqma, alqmaCopy } from "@/lib/alqma";

/** Imágenes reales del catálogo (rutas con espacios/acentos → encodeURI). */
const ARCH_IMAGE = encodeURI(
  "/catalog/room-photos/Dinning/etna-beige-gr-616-image.png",
);
const TILE_A = encodeURI(
  "/catalog/active-products/Cerámica/Cuarzo/60x120/byronbay-taupe-60x120-04.webp",
);
const TILE_B = encodeURI(
  "/catalog/active-products/Cerámica/Toscana/120x120/etna-grey-120x120.webp",
);

/**
 * Hero "dark luxe" esmeralda + dorado, a dos columnas: titular serif enorme y
 * una escultura 3D con un arco (guiño a la arquitectura árabe) que enmarca un
 * ambiente real, con azulejos flotantes a distinta profundidad. El grupo se
 * inclina siguiendo el ratón (Framer Motion + CSS 3D, sin dependencias nuevas).
 */
export default function AlqmaHero() {
  const { lang } = useI18n();
  const t = alqmaCopy[lang];
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Paralaje de ratón: posición normalizada (-0.5..0.5) → giro suave del grupo.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 60, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [5, -5]), spring);

  const onMouseMove = (e: React.MouseEvent) => {
    if (reduce) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const fadeUp = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 26 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={onMouseMove}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-night pb-10 pt-28 md:pt-32"
    >
      {/* Iluminación: resplandor dorado tras el arco + rebote frío al inicio.
          pointer-events-none: son manchas decorativas grandes; sin esto se
          colocan sobre los botones del hero y capturan los clics. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-1/4 end-[-10%] h-[90vh] w-[55vw] rounded-full bg-ember/[0.12] blur-[160px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-1/3 start-[-15%] h-[70vh] w-[50vw] rounded-full bg-bone/[0.04] blur-[140px]"
      />

      {/* relative z-10: garantiza que el contenido interactivo queda por encima
          de las manchas decorativas (posicionadas), pase lo que pase. */}
      <div className="container-x relative z-10 grid flex-1 items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
        {/* Columna de texto */}
        <div className="relative">
          <motion.p {...fadeUp(0.05)} className="eyebrow !text-ember">
            {t.hero.eyebrow}
          </motion.p>

          <motion.h1
            {...fadeUp(0.15)}
            className="mt-6 font-display text-[12vw] font-medium leading-[1.04] tracking-tightest text-bone sm:text-6xl md:text-7xl xl:text-[5.5rem]"
          >
            {t.hero.titleA}
            <br />
            <em className="text-ember">{t.hero.titleB}</em>
          </motion.h1>

          <motion.p
            {...fadeUp(0.3)}
            className="mt-7 max-w-xl text-base leading-relaxed text-fog md:text-lg"
          >
            {t.hero.subtitle}
          </motion.p>

          <motion.div {...fadeUp(0.42)} className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#contacto"
              className="inline-flex items-center justify-center rounded-full bg-bone px-8 py-3.5 text-sm font-semibold text-night transition-all duration-300 ease-apple hover:bg-ember hover:text-night active:scale-[0.97]"
            >
              {t.hero.ctaPrimary}
            </a>
            <a
              href={alqma.retail.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full border border-seam px-8 py-3.5 text-sm font-medium text-bone transition-all duration-300 ease-apple hover:border-ember hover:text-ember active:scale-[0.97]"
            >
              {t.hero.ctaSecondary}
              <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5">
                ↗
              </span>
            </a>
          </motion.div>
        </div>

        {/* Escultura: arco + azulejos flotantes con paralaje de ratón.
            pointer-events-none: es puramente decorativa (aria-hidden) y sus
            piezas flotantes con offset negativo asoman sobre la columna de
            texto; sin esto podrían robar clics a los botones. */}
        <motion.div
          {...fadeUp(0.3)}
          aria-hidden
          className="pointer-events-none relative mx-auto w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[440px]"
          style={{ perspective: 1200 }}
        >
          <motion.div
            className="relative"
            style={{
              rotateX: reduce ? 0 : rotateX,
              rotateY: reduce ? 0 : rotateY,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Contorno dorado desplazado, detrás del arco */}
            <motion.div
              className="absolute -end-4 top-4 h-full w-full rounded-t-[999px] rounded-b-3xl border border-ember/40"
              style={{ z: -50 }}
            />

            {/* Arco con ambiente real */}
            <div className="relative overflow-hidden rounded-t-[999px] rounded-b-3xl border border-seam shadow-card">
              <img
                src={ARCH_IMAGE}
                alt=""
                className="h-[420px] w-full object-cover sm:h-[500px] lg:h-[560px]"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-night/55 via-transparent to-night/25"
              />
            </div>

            {/* Anillo dorado asomando tras el hombro del arco */}
            <motion.div
              className="absolute -start-8 top-16 h-24 w-24 rounded-full border border-ember/60"
              style={{ z: 40 }}
              animate={reduce ? undefined : { y: [0, -12, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Azulejo flotante grande (delante, abajo-inicio) */}
            <motion.div
              className="absolute -start-10 bottom-16 w-32 overflow-hidden rounded-xl border border-seam shadow-card sm:w-36"
              style={{ z: 110 }}
              animate={reduce ? undefined : { y: [0, -12, 0] }}
              transition={{ duration: 6.5, delay: 0.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <img src={TILE_A} alt="" className="aspect-[3/4] w-full object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-tr from-night/40 to-ember/10" />
            </motion.div>

            {/* Azulejo flotante pequeño (media altura, lado final) */}
            <motion.div
              className="absolute -end-6 top-32 w-24 overflow-hidden rounded-xl border border-seam shadow-card sm:w-28"
              style={{ z: 70 }}
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 8, delay: 1.4, repeat: Infinity, ease: "easeInOut" }}
            >
              <img src={TILE_B} alt="" className="aspect-square w-full object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-tr from-night/40 to-ember/10" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Pie del hero: localización + indicador de scroll */}
      <motion.div {...fadeUp(0.6)} className="container-x relative z-10">
        <div className="mt-14 flex items-center justify-between border-t border-seam/70 pt-6 text-xs uppercase tracking-[0.22em] text-fog/80">
          <span>{t.hero.location}</span>
          <span className="flex items-center gap-3">
            {t.hero.scroll}
            <motion.span
              aria-hidden
              animate={reduce ? undefined : { y: [0, 5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block"
            >
              ↓
            </motion.span>
          </span>
        </div>
      </motion.div>
    </section>
  );
}
