"use client";

import { useI18n } from "@/lib/i18n";
import { getArticle, blogMeta, pickLoc } from "@/lib/blog";
import Reveal from "../Reveal";

/** Vista de un artículo en el idioma activo. Si el slug no existe, no pinta nada
 *  (la página servidor ya devuelve 404 en ese caso). */
export default function ArticleView({ slug }: { slug: string }) {
  const { lang, d } = useI18n();
  const a = getArticle(slug);
  if (!a) return null;

  return (
    <article className="bg-ivory py-24 md:py-32">
      <div className="container-x">
        <div className="mx-auto max-w-3xl">
          <a
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-graphite transition-colors hover:text-charcoal"
          >
            <span className="rtl:rotate-180">←</span>
            {pickLoc(blogMeta.backToBlog, lang)}
          </a>

          <Reveal>
            <p className="eyebrow mt-8 mb-4">
              {a.readMins} {pickLoc(blogMeta.minRead, lang)}
            </p>
            <h1 className="font-display text-3xl font-medium leading-tight tracking-tight text-charcoal sm:text-4xl md:text-5xl">
              {pickLoc(a.title, lang)}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              {pickLoc(a.excerpt, lang)}
            </p>
          </Reveal>

          <div className="mt-12 space-y-10">
            {a.body.map((section, i) => (
              <Reveal key={i} delay={0.04}>
                <section>
                  <h2 className="text-xl font-semibold tracking-tightest text-charcoal md:text-2xl">
                    {pickLoc(section.heading, lang)}
                  </h2>
                  {section.paras.map((p, j) => (
                    <p
                      key={j}
                      className="mt-4 text-[15px] leading-relaxed text-graphite md:text-base"
                    >
                      {pickLoc(p, lang)}
                    </p>
                  ))}
                </section>
              </Reveal>
            ))}
          </div>

          {/* CTA al final del artículo */}
          <div className="mt-14 flex flex-col gap-3 rounded-3xl border border-stone/70 bg-sand/40 p-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base font-medium text-charcoal">
              {pickLoc(blogMeta.subtitle, lang)}
            </p>
            <div className="flex shrink-0 gap-3">
              <a href="/catalogo" className="btn-primary">
                {d.cta.verProductos}
              </a>
              <a href="/#contacto" className="btn-ghost">
                {d.cta.contactar}
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
