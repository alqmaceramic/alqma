"use client";

import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";

/** Banda de cabecera de la página /galeria (ambientes). */
export default function GaleriaIntro() {
  const { d } = useI18n();

  return (
    <section className="border-b border-stone/60 bg-sand pt-32 pb-10 md:pt-40 md:pb-14">
      <div className="container-x">
        <Reveal>
          <a
            href="/"
            className="text-sm font-medium text-graphite transition-colors hover:text-charcoal"
          >
            ← {d.catalogPage.back}
          </a>
          <p className="eyebrow mt-6 mb-4">{d.inspiration.eyebrow}</p>
          <h1 className="section-title max-w-3xl text-balance">
            {d.inspiration.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-graphite">
            {d.inspiration.subtitle}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
