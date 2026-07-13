"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

/** Barra de navegación inferior fija (solo móvil). Pestañas con anclas raíz. */
const ICONS: Record<string, ReactNode> = {
  grid: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9" r="1.5" />
      <path d="M21 16l-5-5L5 20" />
    </>
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z" />
      <path d="M8 3v18" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
};

const TABS: { href: string; labelIdx: number; icon: string }[] = [
  { href: "/#categorias", labelIdx: 0, icon: "grid" },
  { href: "/galeria", labelIdx: 1, icon: "image" },
  { href: "/catalogo", labelIdx: 2, icon: "book" },
  { href: "/#contacto", labelIdx: 4, icon: "mail" },
];

export default function MobileTabBar() {
  const { d } = useI18n();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-stone/60 bg-ivory/95 backdrop-blur-xl md:hidden">
      <div className="container-x grid grid-cols-4">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="flex flex-col items-center gap-1 py-2.5 text-graphite transition-colors active:text-charcoal"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden
            >
              {ICONS[t.icon]}
            </svg>
            <span className="text-[11px] font-medium">{d.navLabels[t.labelIdx]}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
