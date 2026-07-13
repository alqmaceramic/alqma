"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import TileBackground from "./TileBackground";
import { useI18n } from "@/lib/i18n";
import type { CatalogProduct } from "@/data/catalog";

/**
 * Tarjeta de producto del catálogo.
 * Imagen del azulejo + overlay (marca · acabado, nombre) y chip de tamaño.
 * Abre el detalle al hacer clic.
 *
 * IMPORTANTE: usa forwardRef y pasa la ref al `motion.button`. `AnimatePresence
 * mode="popLayout"` (en ProductGallery) necesita medir cada hijo vía ref; sin
 * esto React avisa en bucle ("Function components cannot be given refs") por cada
 * tarjeta y en cada frame, lo que bloquea/congela la página con muchas tarjetas.
 */
const CollectionCard = forwardRef<
  HTMLButtonElement,
  {
    product: CatalogProduct;
    onSelect: (product: CatalogProduct) => void;
    /** id del DOM (para enfocar/centrar al llegar desde un ambiente). */
    domId?: string;
    /** Resalta la tarjeta temporalmente (producto enfocado). */
    highlighted?: boolean;
    /** Clases extra (p. ej. ocultar los clones del bucle en escritorio). */
    extraClass?: string;
  }
>(function CollectionCard(
  { product, onSelect, domId, highlighted, extraClass },
  ref,
) {
  const { pTitle, pFin, pType } = useI18n();

  return (
    <motion.button
      ref={ref}
      id={domId}
      type="button"
      onClick={() => onSelect(product)}
      whileHover="hover"
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative block w-[80%] shrink-0 snap-center overflow-hidden rounded-3xl bg-stone text-left shadow-soft transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-ivory sm:w-full sm:shrink ${
        highlighted
          ? "ring-4 ring-terracotta ring-offset-2 ring-offset-ivory"
          : ""
      } ${extraClass ?? ""}`}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        <motion.div
          variants={{ hover: { scale: 1.06 } }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <TileBackground product={product} />
        </motion.div>

        {/* Chip de tamaño */}
        {product.size && (
          <span className="absolute right-4 top-4 rounded-full bg-ivory/85 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-charcoal backdrop-blur">
            {product.size}
          </span>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/10 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ivory/70">
              {pType(product.brand)} · {pFin(product.finish)}
            </p>
            <h3 className="mt-1 text-lg font-semibold leading-tight tracking-tightest text-ivory">
              {pTitle(product.title)}
            </h3>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ivory/40 text-ivory transition-all duration-300 group-hover:border-ivory group-hover:bg-ivory group-hover:text-charcoal">
            →
          </span>
        </div>
      </div>
    </motion.button>
  );
});

export default CollectionCard;
