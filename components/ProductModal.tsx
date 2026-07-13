"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import type { CatalogProduct } from "@/data/catalog";
import TileVisualizer, { canVisualize } from "./TileVisualizer";

/**
 * Modal de detalle de producto del catálogo.
 * Imagen grande + ficha (marca, colección, categoría, tamaño, acabado) y CTA.
 * Se cierra con Escape, clic en el fondo o en el botón cerrar.
 */
export default function ProductModal({
  product,
  onClose,
}: {
  product: CatalogProduct | null;
  onClose: () => void;
}) {
  const { d, pTitle, pCat, pFin, pType } = useI18n();
  // Visualizador "ver en un ambiente" (solo azulejos con formato).
  const [visualizing, setVisualizing] = useState(false);
  const visualizingRef = useRef(false);
  visualizingRef.current = visualizing;

  // Cerrar con Escape + bloquear el scroll del fondo mientras está abierto.
  // Si el visualizador está abierto, Escape lo cierra a él (no a esta ficha).
  useEffect(() => {
    if (!product) return;
    setVisualizing(false);
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && !visualizingRef.current && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Detalle de ${product.title}`}
        >
          {/* Fondo */}
          <div
            className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-3xl bg-ivory shadow-card md:grid-cols-5 md:overflow-hidden"
          >
            {/* Imagen grande — se muestra completa conservando el ratio real de cada
                azulejo (object-contain): los rectangulares se ven rectangulares y los
                cuadrados cuadrados, sin recortes ni deformación. El degradado neutro
                rellena el espacio sobrante. */}
            <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-sand to-stone p-3 md:col-span-3 md:p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={encodeURI(product.image)}
                alt={product.alt}
                className="max-h-[36vh] w-auto max-w-full object-contain shadow-soft md:max-h-[84vh]"
              />
            </div>

            {/* Información */}
            <div className="flex flex-col p-6 md:col-span-2 md:p-10">
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="absolute end-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-charcoal shadow-soft transition-colors hover:bg-sand md:bg-transparent md:shadow-none"
              >
                ✕
              </button>

              <p className="eyebrow mb-2 md:mb-3">{pType(product.brand)}</p>
              <h3 className="text-2xl font-semibold tracking-tightest text-charcoal md:text-3xl">
                {pTitle(product.title)}
              </h3>

              <dl className="mt-5 space-y-2.5 text-sm md:mt-7 md:space-y-4">
                {product.collection && (
                  <div className="flex justify-between border-b border-stone/60 pb-2.5 md:pb-3">
                    <dt className="text-graphite">{d.modal.coleccion}</dt>
                    <dd className="font-medium text-charcoal">
                      {product.collection}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-b border-stone/60 pb-2.5 md:pb-3">
                  <dt className="text-graphite">{d.modal.categoria}</dt>
                  <dd className="font-medium text-charcoal">
                    {pCat(product.category)}
                  </dd>
                </div>
                {product.size && (
                  <div className="flex justify-between border-b border-stone/60 pb-2.5 md:pb-3">
                    <dt className="text-graphite">{d.modal.tamano}</dt>
                    <dd className="font-medium text-charcoal">{product.size}</dd>
                  </div>
                )}
                <div className="flex justify-between border-b border-stone/60 pb-2.5 md:pb-3">
                  <dt className="text-graphite">{d.modal.acabado}</dt>
                  <dd className="font-medium text-charcoal">
                    {pFin(product.finish)}
                  </dd>
                </div>
              </dl>

              <div className="mt-auto flex flex-col gap-2.5 pt-5 md:pt-8">
                {canVisualize(product) && (
                  <button
                    type="button"
                    onClick={() => setVisualizing(true)}
                    className="btn-ghost w-full py-2.5 md:py-3"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="me-2 h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M3 9l9-6 9 6v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
                      <path d="M3 9l9 6 9-6M12 15v7" />
                    </svg>
                    {d.visualizer.open}
                  </button>
                )}
                <a
                  href="/#contacto"
                  onClick={onClose}
                  className="btn-primary w-full py-2.5 md:py-3"
                >
                  {d.cta.solicitarInfo}
                </a>
              </div>
            </div>
          </motion.div>

          {/* Visualizador "ver en un ambiente" (encima de la ficha) */}
          <TileVisualizer
            product={visualizing ? product : null}
            onClose={() => setVisualizing(false)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
