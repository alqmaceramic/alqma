"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Reveal from "@/components/Reveal";
import { useI18n } from "@/lib/i18n";
import { alqmaCopy } from "@/lib/alqma";
import { siteBrands } from "@/data/catalog";

/** Foto de ambiente del catálogo (contiene espacios → encodeURI). */
const ABOUT_IMAGE = encodeURI(
  "/catalog/room-photos/Living room/concrete-snow-gr-1075-60x120-copy.png",
);

/**
 * Quiénes somos: texto editorial a dos columnas + imagen enmarcada y una fila
 * de cifras reales (marcas y referencias salen del manifiesto generado).
 */
export default function AlqmaAbout() {
  const { lang } = useI18n();
  const t = alqmaCopy[lang];
  const reduce = useReducedMotion();

  // Paralaje de scroll: la foto se desplaza más despacio que la página.
  const imgRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: imgRef,
    offset: ["start end", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], [40, -40]);

  // La cifra de marcas se calcula en vivo desde el manifiesto; el resto es fijo.
  const brandCount = siteBrands.filter((b) => b.active).length;
  const statValues = [`${brandCount}`, t.about.stats[1].value, t.about.stats[2].value];

  return (
    <section id="nosotros" className="bg-night py-24 md:py-32">
      <div className="container-x">
        <div className="grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
          {/* Columna de texto */}
          <div>
            <Reveal>
              <p className="eyebrow !text-ember">{t.about.eyebrow}</p>
              <h2 className="mt-5 font-display text-4xl font-medium tracking-tight text-bone md:text-5xl">
                {t.about.title}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-8 text-base leading-relaxed text-fog md:text-lg">{t.about.body1}</p>
              <p className="mt-5 text-base leading-relaxed text-fog md:text-lg">{t.about.body2}</p>
            </Reveal>

            {/* Cifras */}
            <Reveal delay={0.2}>
              <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-seam pt-8">
                {t.about.stats.map((stat, i) => (
                  <div key={stat.label}>
                    <dd className="font-display text-4xl font-medium text-ember md:text-5xl" dir="ltr">
                      {statValues[i]}
                    </dd>
                    <dt className="mt-2 text-xs uppercase tracking-[0.18em] text-fog/80">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          {/* Imagen con marco desplazado en dorado y paralaje de scroll */}
          <Reveal delay={0.15} className="relative">
            <div
              aria-hidden
              className="absolute -bottom-4 -end-4 h-full w-full rounded-3xl border border-ember/40"
            />
            <div ref={imgRef} className="relative overflow-hidden rounded-3xl border border-seam">
              <motion.img
                src={ABOUT_IMAGE}
                alt={t.about.imageAlt}
                loading="lazy"
                style={{ y: reduce ? 0 : imgY, scale: 1.1 }}
                className="aspect-[4/5] w-full object-cover"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/50 via-transparent to-transparent" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
