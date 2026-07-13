"use client";

import { useEffect, useRef, useState } from "react";
import type { CatalogProduct } from "@/data/catalog";

/**
 * Fondo de una tarjeta/visor de producto de catálogo.
 * Muestra la imagen del producto (ruta de carpeta) sobre un degradado premium
 * según el acabado. Si la imagen no carga (ruta movida/renombrada), queda el
 * degradado, evitando imágenes rotas. Las rutas con espacios se codifican.
 */

/** Degradado por acabado (estética neutra mediterránea). */
function styleFor(finish: string): { from: string; to: string } {
  switch (finish) {
    case "Mármol":
      return { from: "#F6F3EE", to: "#DED7CC" };
    case "Piedra":
      return { from: "#ECE4D7", to: "#C9B79E" };
    case "Cemento":
      return { from: "#E5E3DF", to: "#BFBBB4" };
    case "Madera":
      return { from: "#E7D4B6", to: "#B98E5E" };
    case "Color / Exterior":
      return { from: "#6FC3BA", to: "#3E7C6A" };
    default: // General y otros
      return { from: "#F1EAE0", to: "#D8CFC4" };
  }
}

export default function TileBackground({
  product,
}: {
  product: CatalogProduct;
}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const s = styleFor(product.finish);

  // Si la imagen ya está en caché, el evento `load` puede dispararse antes de que
  // React monte el `onLoad` → la imagen se quedaría invisible (opacity-0) hasta una
  // nueva interacción. Comprobamos `complete` al montar para mostrarla igualmente.
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <div className="absolute inset-0">
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(140deg, ${s.from}, ${s.to})` }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={encodeURI(product.image)}
        alt={product.alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
