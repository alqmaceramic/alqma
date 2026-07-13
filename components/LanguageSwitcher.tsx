"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LANGS, useI18n } from "@/lib/i18n";

/**
 * Conmutador de idioma con carácter editorial (nada de "pastilla segmentada").
 *
 *  - `dropdown` (cabecera): globo fino + nombre nativo del idioma actual;
 *    despliega una tarjeta marfil con los nombres nativos y un punto
 *    terracota en el activo.
 *  - `inline` (menú móvil): fila de nombres nativos separados por puntos,
 *    el activo subrayado en terracota (el menú móvil tiene overflow-hidden,
 *    así que un desplegable se cortaría).
 *
 * Cambiar a AR activa automáticamente la dirección RTL en toda la web.
 */
export default function LanguageSwitcher({
  variant = "dropdown",
  className = "",
}: {
  variant?: "dropdown" | "inline";
  className?: string;
}) {
  const { lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  // Cierra al hacer clic fuera o con Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (variant === "inline") {
    return (
      <div
        role="group"
        aria-label="Seleccionar idioma"
        className={`flex items-center gap-1 ${className}`}
      >
        {LANGS.map(({ code, native }, i) => {
          const active = lang === code;
          return (
            <span key={code} className="flex items-center gap-1">
              {i > 0 && (
                <span aria-hidden className="px-1.5 text-stone">
                  ·
                </span>
              )}
              <button
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={active}
                className={`relative py-1 text-[15px] transition-colors duration-300 ${
                  active
                    ? "font-semibold text-charcoal"
                    : "text-graphite hover:text-charcoal"
                }`}
              >
                {native}
                <span
                  aria-hidden
                  className={`absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-terracotta transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      {/* Disparador: globo fino + nombre nativo + flecha */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Seleccionar idioma"
        className="group flex items-center gap-2 py-2 text-sm font-medium text-charcoal transition-opacity duration-300 hover:opacity-70"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          className="h-[17px] w-[17px] text-graphite"
          aria-hidden
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18" />
        </svg>
        <span className="leading-none">{current.native}</span>
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          className={`h-2.5 w-2.5 text-graphite transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>

      {/* Tarjeta desplegable */}
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="Idiomas"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute end-0 top-full z-50 mt-2 min-w-[168px] origin-top rounded-2xl border border-stone/70 bg-ivory/95 p-1.5 shadow-card backdrop-blur-xl"
          >
            {LANGS.map(({ code, label, native }) => {
              const active = lang === code;
              return (
                <li key={code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setLang(code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-6 rounded-xl px-3.5 py-2.5 text-start text-sm transition-colors duration-200 ${
                      active
                        ? "bg-sand/70 font-semibold text-charcoal"
                        : "text-graphite hover:bg-sand/50 hover:text-charcoal"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {/* Punto terracota solo en el idioma activo */}
                      <span
                        aria-hidden
                        className={`h-1.5 w-1.5 rounded-full transition-colors ${
                          active ? "bg-terracotta" : "bg-transparent"
                        }`}
                      />
                      {native}
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-graphite/60">
                      {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
