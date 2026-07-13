"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LANGS, useI18n } from "@/lib/i18n";
import { alqmaCopy } from "@/lib/alqma";

/**
 * Cabecera fija de la one-page: transparente sobre el hero y con fondo
 * "night" difuminado al hacer scroll. Navegación por anclas + selector de
 * idioma minimal (tres códigos, el activo en ember).
 */
export default function AlqmaHeader() {
  const { lang, setLang } = useI18n();
  const t = alqmaCopy[lang];
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // El colapso animado del menú cancela el smooth-scroll nativo del ancla
  // (Chrome aborta el desplazamiento al reflow). Se navega a mano: cerrar,
  // esperar al fin de la animación y entonces desplazar.
  const goTo = (href: string) => {
    setOpen(false);
    window.setTimeout(() => {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", href);
    }, 380);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-apple ${
        scrolled
          ? "border-b border-seam/80 bg-night/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        {/* Wordmark */}
        {/* dir="ltr": el logotipo es texto latino — mantiene "New Alqma CERAMIC"
            en ese orden también cuando la página está en árabe (RTL). */}
        <a href="#top" dir="ltr" className="group flex items-baseline gap-2" aria-label="New Alqma Ceramic">
          <span className="font-display text-2xl font-medium tracking-tight text-bone">
            New Alqma
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-ember transition-colors duration-300 group-hover:text-bone">
            Ceramic
          </span>
        </a>

        {/* Navegación de anclas (escritorio) */}
        <nav aria-label="Secciones" className="hidden items-center gap-8 lg:flex">
          {t.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-fog transition-colors duration-300 hover:text-bone"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          {/* Selector de idioma minimal */}
          <div role="group" aria-label="Idioma" className="flex items-center gap-1" dir="ltr">
            {LANGS.map(({ code, label }) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={active}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 ${
                    active ? "bg-ember/15 text-ember" : "text-fog hover:text-bone"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Hamburguesa (móvil) */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Menú"
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] lg:hidden"
          >
            <span
              className={`h-px w-5 bg-bone transition-transform duration-300 ${
                open ? "translate-y-[3px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-px w-5 bg-bone transition-transform duration-300 ${
                open ? "-translate-y-[3px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Secciones (móvil)"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-seam bg-night/95 backdrop-blur-xl lg:hidden"
          >
            <div className="container-x flex flex-col py-4">
              {t.nav.map((item, i) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(item.href);
                  }}
                  className={`py-3.5 font-display text-xl text-bone/90 transition-colors hover:text-ember ${
                    i > 0 ? "border-t border-seam/60" : ""
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
