"use client";

import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";

/** Sección "Nosotros" — texto editorial junto a imagen de proyecto. */
export default function About() {
  const { d } = useI18n();

  return (
    <section id="nosotros" className="bg-charcoal py-24 text-ivory md:py-32">
      <div className="container-x">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <div>
              <p className="mb-4 text-xs font-medium uppercase tracking-[0.22em] text-terracotta">
                {d.about.eyebrow}
              </p>
              <h2 className="font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl md:text-5xl">
                {d.about.title}
              </h2>
              <p className="mt-7 text-lg leading-relaxed text-ivory/75">
                {d.about.body}
              </p>

              {/* Métricas / sellos de confianza — TODO: ajustar a cifras reales */}
              <div className="mt-12 grid grid-cols-2 gap-6 border-t border-ivory/15 pt-10">
                <div>
                  <p className="text-3xl font-semibold tracking-tightest">7</p>
                  <p className="mt-1 text-sm text-ivory/60">{d.about.stat2}</p>
                </div>
                <div>
                  <p className="text-3xl font-semibold tracking-tightest">100%</p>
                  <p className="mt-1 text-sm text-ivory/60">{d.about.stat3}</p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            {/* Foto del showroom / proyecto. Para cambiarla, sustituye el
                archivo public/about-showroom.jpg (manteniendo el mismo nombre). */}
            <div className="overflow-hidden rounded-3xl">
              <img
                src="/about-showroom.jpg"
                alt="Espacio interior con revestimiento cerámico"
                loading="lazy"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
