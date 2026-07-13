"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { faqMeta, faqItems, pickLoc } from "@/lib/faq";
import Reveal from "./Reveal";

/**
 * Sección FAQ — acordeón en el idioma activo. Aporta contenido textual rico
 * (clave para SEO) y responde a las preguntas reales de los clientes en Libia.
 * El JSON-LD equivalente lo emite <FaqJsonLd /> para los resultados de Google.
 */
export default function Faq() {
  const { lang } = useI18n();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-ivory py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">{pickLoc(faqMeta.eyebrow, lang)}</p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-charcoal sm:text-4xl md:text-5xl">
              {pickLoc(faqMeta.title, lang)}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              {pickLoc(faqMeta.subtitle, lang)}
            </p>
          </div>
        </Reveal>

        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {faqItems.map((item, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={i} delay={i * 0.04}>
                <div className="overflow-hidden rounded-2xl border border-stone/70 bg-sand/30">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start md:px-6 md:py-5"
                  >
                    <span className="text-base font-semibold text-charcoal md:text-lg">
                      {pickLoc(item.q, lang)}
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-stone text-lg leading-none text-charcoal transition-transform duration-300 ${
                        isOpen ? "rotate-45 bg-charcoal text-ivory" : ""
                      }`}
                      aria-hidden
                    >
                      +
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <p className="px-5 pb-5 text-[15px] leading-relaxed text-graphite md:px-6 md:pb-6">
                          {pickLoc(item.a, lang)}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
