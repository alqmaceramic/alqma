"use client";

import { motion } from "framer-motion";
import type { Brand } from "@/lib/content";

/**
 * Tarjeta de marca minimalista y premium.
 * El "logo" es por ahora un monograma tipográfico.
 * TODO: sustituir el bloque del monograma por <Image src={brand.logo} /> con el logo real.
 */
export default function BrandCard({ brand }: { brand: Brand }) {
  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col rounded-3xl border border-stone/70 bg-ivory p-8 transition-shadow duration-500 hover:shadow-card md:p-10"
    >
      {/* Marcador de logo */}
      <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-sand transition-colors duration-500 group-hover:bg-terracotta/10">
        <span className="text-2xl font-semibold tracking-tightest text-charcoal">
          {brand.name
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </span>
      </div>

      <p className="eyebrow mb-2">{brand.tagline}</p>
      <h3 className="text-2xl font-semibold tracking-tightest text-charcoal">
        {brand.name}
      </h3>
      <p className="mt-4 text-[15px] leading-relaxed text-graphite">
        {brand.description}
      </p>

      <div className="mt-8 flex items-center gap-2 text-sm font-medium text-charcoal">
        <span className="transition-colors duration-300 group-hover:text-terracotta">
          Ver catálogo
        </span>
        <span className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </div>
    </motion.article>
  );
}
