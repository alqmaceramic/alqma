"use client";

import { useI18n } from "@/lib/i18n";
import { articlesByDate, blogMeta, pickLoc } from "@/lib/blog";
import Reveal from "../Reveal";

/** Índice del blog: cabecera + tarjetas de artículos en el idioma activo. */
export default function BlogList() {
  const { lang } = useI18n();
  const items = articlesByDate();

  return (
    <section className="bg-ivory py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">{pickLoc(blogMeta.eyebrow, lang)}</p>
            <h1 className="font-display text-3xl font-medium tracking-tight text-charcoal sm:text-4xl md:text-5xl">
              {pickLoc(blogMeta.title, lang)}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              {pickLoc(blogMeta.subtitle, lang)}
            </p>
          </div>
        </Reveal>

        <div className="mx-auto mt-14 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.06}>
              <a
                href={`/blog/${a.slug}`}
                className="group flex h-full flex-col rounded-3xl border border-stone/70 bg-sand/30 p-6 transition-colors hover:border-charcoal"
              >
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-graphite">
                  {a.readMins} {pickLoc(blogMeta.minRead, lang)}
                </p>
                <h2 className="mt-3 text-xl font-semibold leading-snug tracking-tightest text-charcoal">
                  {pickLoc(a.title, lang)}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-graphite">
                  {pickLoc(a.excerpt, lang)}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-charcoal">
                  {pickLoc(blogMeta.readMore, lang)}
                  <span className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                    →
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
