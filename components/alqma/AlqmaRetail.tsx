"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Reveal from "@/components/Reveal";
import { useI18n } from "@/lib/i18n";
import { alqma, alqmaCopy } from "@/lib/alqma";

/** Foto de ambiente del catálogo (contiene espacios → encodeURI). */
const RETAIL_IMAGE = encodeURI(
  "/catalog/room-photos/Bathroom 2.0/amb-ura-natural-qr-397-60x120.webp",
);

/**
 * La división comercial: tarjeta panorámica con foto de ambiente, degradado
 * night y CTA externa hacia elhadiriceramic.com.
 */
export default function AlqmaRetail() {
  const { lang } = useI18n();
  const t = alqmaCopy[lang];
  const reduce = useReducedMotion();

  // Paralaje de scroll sobre la foto panorámica.
  const cardRef = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], [-60, 60]);

  return (
    <section id="elhadiri" className="bg-night py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <a
            ref={cardRef}
            href={alqma.retail.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block overflow-hidden rounded-3xl border border-seam"
          >
            <motion.img
              src={RETAIL_IMAGE}
              alt={t.retail.imageAlt}
              loading="lazy"
              style={{ y: reduce ? 0 : imgY, scale: 1.12 }}
              className="h-[520px] w-full object-cover md:h-[600px]"
            />
            {/* Degradado de lectura: oscurece el lado del texto */}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-night/10"
            />

            <div className="absolute inset-x-0 bottom-0 p-8 md:p-14">
              <p className="eyebrow !text-ember">{t.retail.eyebrow}</p>
              <h2 className="mt-4 font-display text-4xl font-medium tracking-tight text-bone md:text-6xl">
                {t.retail.title}
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-bone/75 md:text-lg">
                {t.retail.body}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-bone px-7 py-3 text-sm font-semibold text-night transition-colors duration-300 group-hover:bg-ember group-hover:text-bone">
                  {t.retail.cta}
                  <span aria-hidden className="inline-block rtl:-scale-x-100">↗</span>
                </span>
                <span className="text-xs uppercase tracking-[0.22em] text-bone/50" dir="ltr">
                  {t.retail.badge}
                </span>
              </div>
            </div>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
