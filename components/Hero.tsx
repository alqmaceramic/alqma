"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { roomPhotos } from "@/data/catalog";
import Magnetic from "./Magnetic";

/**
 * Hero a pantalla completa — variante "cinemática": fotos de ambientes reales de
 * fondo con zoom lento (Ken Burns) y fundido cruzado, veladura para legibilidad,
 * y parallax por ratón/scroll. Respeta `prefers-reduced-motion`.
 */

// Portadas de los ambientes (carpetas → catálogo).
const HERO_IMAGES = roomPhotos
  .flatMap((r) => (r.images[0] ? [r.images[0]] : []))
  .slice(0, 4);

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const { d } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);

  // Fundido cruzado entre ambientes. setTimeout dependiente de `idx` para que
  // saltar manualmente (indicadores) reinicie el ciclo de forma natural.
  useEffect(() => {
    if (reduceMotion || HERO_IMAGES.length < 2) return;
    const id = setTimeout(
      () => setIdx((i) => (i + 1) % HERO_IMAGES.length),
      6000,
    );
    return () => clearTimeout(id);
  }, [idx, reduceMotion]);

  // ── Parallax por scroll ────────────────────────────────────────────────
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgScrollY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? ["0%", "0%"] : ["0%", "16%"],
  );
  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? ["0%", "0%"] : ["0%", "38%"],
  );
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  // ── Parallax por ratón ─────────────────────────────────────────────────
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 60, damping: 18, mass: 0.5 };
  const bgX = useSpring(useTransform(mx, [-0.5, 0.5], [18, -18]), spring);
  const bgY = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), spring);
  const txtX = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), spring);
  const txtY = useSpring(useTransform(my, [-0.5, 0.5], [-7, 7]), spring);

  function handleMouse(e: React.MouseEvent<HTMLElement>) {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  }
  function resetMouse() {
    mx.set(0);
    my.set(0);
  }

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
  };
  const item = {
    hidden: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 30 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section
      id="inicio"
      ref={sectionRef}
      onMouseMove={handleMouse}
      onMouseLeave={resetMouse}
      className="relative isolate flex min-h-screen items-center overflow-hidden bg-sand"
    >
      {/* Fondo cinemático: ambientes con Ken Burns + fundido cruzado */}
      <motion.div style={{ y: bgScrollY }} className="absolute inset-0 z-0">
        <motion.div className="absolute -inset-[6%]" style={{ x: bgX, y: bgY }}>
          {HERO_IMAGES.map((src, i) => (
            <motion.div
              key={src}
              className="absolute inset-0"
              animate={{ opacity: i === idx ? 1 : 0 }}
              transition={{ duration: 1.6, ease: "easeInOut" }}
            >
              <motion.div
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url("${encodeURI(src)}")` }}
                animate={reduceMotion ? undefined : { scale: i === idx ? 1.12 : 1 }}
                transition={{ duration: 7, ease: "easeOut" }}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Veladuras para legibilidad del texto */}
        <div className="absolute inset-0 bg-gradient-to-r from-ivory via-ivory/85 to-ivory/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ivory/90 via-transparent to-ivory/25" />
      </motion.div>

      <motion.div
        className="container-x relative z-10 w-full pt-28 pb-20"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <motion.div style={{ x: txtX, y: txtY }}>
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-3xl"
          >
            <motion.p variants={item} className="eyebrow mb-5">
              {d.hero.eyebrow}
            </motion.p>

            {/* Titular serif con revelado palabra a palabra (máscara vertical) */}
            <motion.h1
              variants={item}
              className="text-balance font-display text-4xl font-medium leading-[1.08] tracking-tight text-charcoal sm:text-5xl md:text-6xl lg:text-7xl"
            >
              {reduceMotion
                ? d.hero.title
                : d.hero.title.split(" ").map((word, i) => (
                    <span
                      key={`${word}-${i}`}
                      className="me-[0.26em] inline-block overflow-hidden align-top"
                    >
                      <motion.span
                        className="inline-block"
                        initial={{ y: "110%" }}
                        animate={{ y: 0 }}
                        transition={{
                          duration: 0.85,
                          delay: 0.25 + i * 0.075,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        {word}
                      </motion.span>
                    </span>
                  ))}
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-7 max-w-2xl text-lg leading-relaxed text-graphite md:text-xl"
            >
              {d.hero.subtitle}
            </motion.p>

            <motion.div
              variants={item}
              className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Magnetic className="inline-flex">
                <a href="/galeria" className="btn-primary">
                  {d.cta.verColecciones}
                </a>
              </Magnetic>
              <Magnetic className="inline-flex">
                <a href="#contacto" className="btn-ghost">
                  {d.cta.contactar}
                </a>
              </Magnetic>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Indicadores de la presentación de ambientes (barras de progreso) */}
      {HERO_IMAGES.length > 1 && (
        <motion.div
          style={{ opacity: contentOpacity }}
          className="absolute bottom-8 start-6 z-10 hidden items-center gap-1.5 md:flex md:start-10"
        >
          {HERO_IMAGES.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`${i + 1} / ${HERO_IMAGES.length}`}
              aria-current={i === idx}
              className="relative h-6 w-9 overflow-hidden"
            >
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-charcoal/25" />
              {i === idx &&
                (reduceMotion ? (
                  <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-terracotta" />
                ) : (
                  <motion.span
                    key={`fill-${idx}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 6, ease: "linear" }}
                    className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 origin-left bg-terracotta rtl:origin-right"
                  />
                ))}
            </button>
          ))}
        </motion.div>
      )}

      {/* Indicador de scroll */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 md:block"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="flex h-10 w-6 items-start justify-center rounded-full border border-stone p-1.5"
        >
          <motion.span
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="h-1.5 w-1.5 rounded-full bg-graphite"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
