"use client";

import { motion } from "framer-motion";
import type { Category } from "@/lib/content";
import Tilt from "./Tilt";

/**
 * Tarjeta de categoría con imagen, superposición de degradado y zoom al pasar el cursor.
 * Se inclina en 3D hacia el cursor (Tilt) para un efecto táctil premium.
 * TODO: sustituir `category.image` por la ruta de tu imagen real en lib/content.ts.
 */
export default function CategoryCard({
  category,
  href = "/galeria",
}: {
  category: Category;
  /** Destino al hacer clic (p. ej. /galeria?categoria=Baños para pre-filtrar). */
  href?: string;
}) {
  return (
    <Tilt className="group relative block overflow-hidden rounded-3xl bg-stone">
      <motion.a href={href} whileHover="hover" className="block">
        <div className="aspect-[4/5] w-full overflow-hidden">
          <motion.img
            src={encodeURI(category.image)}
            alt={category.title}
            loading="eager"
            variants={{ hover: { scale: 1.06 } }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Degradado para legibilidad */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/15 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-6">
          <h3 className="text-xl font-semibold tracking-tightest text-ivory">
            {category.title}
          </h3>
          <p className="mt-1 max-w-xs text-sm leading-relaxed text-ivory/0 transition-all duration-500 group-hover:text-ivory/80">
            {category.description}
          </p>
        </div>
      </motion.a>
    </Tilt>
  );
}
