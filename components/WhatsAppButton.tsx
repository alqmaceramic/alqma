"use client";

import { company } from "@/lib/content";

/**
 * Botón flotante de WhatsApp (fijo, esquina inferior derecha). En móvil se sitúa
 * por encima de la barra inferior. WhatsApp es el canal principal del negocio.
 */
export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${company.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="fixed end-5 bottom-20 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-card transition-transform duration-300 hover:scale-105 md:bottom-6"
    >
      <svg viewBox="0 0 32 32" fill="currentColor" className="h-7 w-7" aria-hidden>
        <path d="M16.04 2.9c-7.2 0-13.1 5.9-13.1 13.1 0 2.31.61 4.5 1.69 6.46L2.7 29.1l6.83-1.79a13 13 0 0 0 6.5 1.66h.01c7.2 0 13.1-5.9 13.1-13.1S23.24 2.9 16.04 2.9zm0 23.94h-.01a10.8 10.8 0 0 1-5.5-1.5l-.39-.23-4.06 1.06 1.08-3.96-.26-.41a10.83 10.83 0 0 1-1.66-5.78c0-5.97 4.86-10.83 10.84-10.83 2.89 0 5.61 1.13 7.66 3.18a10.76 10.76 0 0 1 3.17 7.66c0 5.97-4.86 10.84-10.84 10.84zm5.94-8.11c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.17-.22.32-.84 1.05-1.03 1.27-.19.22-.38.24-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.62-1.93-1.81-2.26-.19-.32-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.22-.32.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.4-.26-.63-.53-.55-.73-.56l-.62-.01c-.22 0-.57.08-.86.41-.3.32-1.13 1.1-1.13 2.69 0 1.58 1.15 3.12 1.31 3.33.16.22 2.27 3.47 5.5 4.86.77.33 1.37.53 1.83.68.77.24 1.47.21 2.03.13.62-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38z" />
      </svg>
    </a>
  );
}
