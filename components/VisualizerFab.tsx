"use client";

import { useState } from "react";
import { catalogProducts } from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import TileVisualizer, { canVisualize } from "./TileVisualizer";

/**
 * Botón flotante "Visualizador de ambientes" (página /catalogo). Se apila
 * sobre los botones de WhatsApp y volver-arriba y abre el visualizador con el
 * primer azulejo del catálogo como suelo (dentro se puede cambiar todo).
 */
export default function VisualizerFab() {
  const { d } = useI18n();
  const [open, setOpen] = useState(false);
  const defaultTile = catalogProducts.find(canVisualize) ?? null;
  if (!defaultTile) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={d.visualizer.title}
        title={d.visualizer.title}
        className="fixed bottom-48 end-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-charcoal text-ivory shadow-card transition-all duration-300 hover:scale-105 hover:bg-terracotta md:bottom-40"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden
        >
          <path d="M3 9l9-6 9 6v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
          <path d="M3 9l9 6 9-6M12 15v7" />
        </svg>
      </button>
      <TileVisualizer
        product={open ? defaultTile : null}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
