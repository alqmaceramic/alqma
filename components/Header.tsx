"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, company } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

/**
 * Cabecera fija con fondo translúcido (efecto "frosted glass" tipo Apple).
 * Incluye navegación con scroll suave y menú móvil desplegable.
 */
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { d } = useI18n();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-apple ${
        scrolled
          ? "border-b border-stone/60 bg-ivory/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between">
        {/* Logo de texto — TODO: sustituir por logo SVG real de la empresa */}
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Elhadiri Ceramic"
            className="h-9 w-9 rounded-full"
          />
          <span className="whitespace-nowrap text-lg font-semibold tracking-tightest text-charcoal">
            {company.name}
          </span>
        </Link>

        {/* Navegación de escritorio */}
        <nav className="hidden items-center gap-9 md:flex">
          {navLinks.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-graphite transition-colors duration-300 hover:text-charcoal"
            >
              {d.navLabels[i]}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {/* Conmutador de idioma ES / EN / AR */}
          <LanguageSwitcher />
          <Link href="/#contacto" className="btn-primary">
            {d.cta.contactar}
          </Link>
        </div>

        {/* Botón de menú móvil */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal md:hidden"
          aria-label="Abrir menú"
          aria-expanded={open}
        >
          <div className="space-y-[5px]">
            <span
              className={`block h-[1.5px] w-6 bg-charcoal transition-transform duration-300 ${
                open ? "translate-y-[6.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-[1.5px] w-6 bg-charcoal transition-opacity duration-300 ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-[1.5px] w-6 bg-charcoal transition-transform duration-300 ${
                open ? "-translate-y-[6.5px] -rotate-45" : ""
              }`}
            />
          </div>
        </button>
      </div>

      {/* Menú móvil desplegable */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-stone/60 bg-ivory/95 backdrop-blur-xl md:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-4">
              {navLinks.map((link, i) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-medium text-charcoal transition-colors hover:bg-sand"
                >
                  {d.navLabels[i]}
                </Link>
              ))}
              {/* Conmutador de idioma en el menú móvil (fila, no desplegable:
                  el menú tiene overflow-hidden y cortaría la tarjeta) */}
              <div className="px-3 py-2">
                <LanguageSwitcher variant="inline" />
              </div>
              <Link
                href="/#contacto"
                onClick={() => setOpen(false)}
                className="btn-primary mt-2 w-full"
              >
                {d.cta.contactar}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
