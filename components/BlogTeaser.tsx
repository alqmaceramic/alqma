"use client";

import { useI18n } from "@/lib/i18n";
import { articlesByDate, blogMeta, pickLoc } from "@/lib/blog";
import Reveal from "./Reveal";

/**
 * Bloque "últimos artículos" en la portada. Da enlaces internos desde la página
 * de mayor autoridad hacia los artículos (importante para que Google los rastree
 * y posicione) y ofrece contenido útil al visitante.
 */
export default function BlogTeaser() {
  const { lang } = useI18n();
  const items = articlesByDate().slice(0, 3);
  if (items.length === 0) return null;

  return (
    <section className="bg-sand/40 py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="eyebrow mb-4">{pickLoc(blogMeta.eyebrow, lang)}</p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-charcoal sm:text-4xl">
                {pickLoc(blogMeta.title, lang)}
              </h2>
            </div>
            <a
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal transition-colors hover:text-terracotta"
            >
              {pickLoc(blogMeta.navLabel, lang)}
              <span className="rtl:rotate-180">→</span>
            </a>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.06}>
              <a
                href={`/blog/${a.slug}`}
                className="group flex h-full flex-col rounded-3xl border border-stone/70 bg-ivory p-6 transition-colors hover:border-charcoal"
              >
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-graphite">
                  {a.readMins} {pickLoc(blogMeta.minRead, lang)}
                </p>
                <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tightest text-charcoal">
                  {pickLoc(a.title, lang)}
                </h3>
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
