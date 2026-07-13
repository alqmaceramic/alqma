"use client";

import { useState, type FormEvent } from "react";
import { company } from "@/lib/content";
import { localize } from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";

/**
 * Sección de contacto con formulario.
 * El envío está simulado en el cliente. TODO: conectar a tu backend,
 * a un servicio de email (p. ej. Resend, Formspree) o a una API Route de Next.js.
 */
export default function Contact() {
  const [sent, setSent] = useState(false);
  const { d, lang } = useI18n();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: enviar los datos del formulario a tu endpoint real.
    setSent(true);
  }

  const fieldClasses =
    "w-full rounded-2xl border border-stone bg-ivory px-5 py-3.5 text-charcoal placeholder:text-graphite/60 transition-colors duration-300 focus:border-charcoal focus:outline-none focus:ring-2 focus:ring-charcoal/10";

  return (
    <section id="contacto" className="bg-ivory py-24 md:py-32">
      <div className="container-x">
        <div className="overflow-hidden rounded-[2rem] border border-stone/70 bg-sand">
          <div className="grid lg:grid-cols-2">
            {/* Columna informativa */}
            <Reveal>
              <div className="flex h-full flex-col justify-between gap-12 p-10 md:p-14">
                <div>
                  <p className="eyebrow mb-4">{d.contact.eyebrow}</p>
                  <h2 className="section-title text-balance">
                    {d.contact.title}
                  </h2>
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-graphite">
                    {d.contact.subtitle}
                  </p>
                </div>

                {/* Datos de contacto — TODO: sustituir por los reales */}
                <div className="space-y-4 text-[15px]">
                  <div>
                    <p className="text-graphite">{d.contact.email}</p>
                    <a
                      href={`mailto:${company.email}`}
                      className="font-medium text-charcoal transition-colors hover:text-terracotta"
                    >
                      {company.email}
                    </a>
                  </div>
                  <div>
                    <p className="text-graphite">{d.contact.telefono}</p>
                    <a
                      href={`tel:${company.phone.replace(/[^\d+]/g, "")}`}
                      dir="ltr"
                      className="inline-block font-medium text-charcoal transition-colors [unicode-bidi:isolate] hover:text-terracotta"
                    >
                      {company.phone}
                    </a>
                  </div>
                  <div>
                    <p className="text-graphite">WhatsApp</p>
                    <a
                      href={`https://wa.me/${company.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="inline-block font-medium text-charcoal transition-colors [unicode-bidi:isolate] hover:text-terracotta"
                    >
                      {company.phone}
                    </a>
                  </div>
                  <div>
                    <p className="text-graphite">{d.contact.direccion}</p>
                    <a
                      href={company.maps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-charcoal transition-colors hover:text-terracotta"
                    >
                      {localize(company.address, lang)}
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Formulario */}
            <Reveal delay={0.12}>
              <div className="bg-ivory p-10 md:p-14">
                {sent ? (
                  <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-terracotta/15 text-terracotta">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-7 w-7"
                      >
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-semibold tracking-tightest text-charcoal">
                      {d.contact.successTitle}
                    </h3>
                    <p className="mt-3 max-w-sm text-graphite">
                      {d.contact.successBody}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label
                        htmlFor="nombre"
                        className="mb-2 block text-sm font-medium text-charcoal"
                      >
                        {d.contact.nombre}
                      </label>
                      <input
                        id="nombre"
                        name="nombre"
                        type="text"
                        required
                        placeholder={d.contact.phNombre}
                        className={fieldClasses}
                      />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="email"
                          className="mb-2 block text-sm font-medium text-charcoal"
                        >
                          {d.contact.email}
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          placeholder={d.contact.phEmail}
                          className={fieldClasses}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="telefono"
                          className="mb-2 block text-sm font-medium text-charcoal"
                        >
                          {d.contact.telefono}
                        </label>
                        <input
                          id="telefono"
                          name="telefono"
                          type="tel"
                          dir="ltr"
                          placeholder={d.contact.phTelefono}
                          className={`${fieldClasses} text-start`}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="mensaje"
                        className="mb-2 block text-sm font-medium text-charcoal"
                      >
                        {d.contact.mensaje}
                      </label>
                      <textarea
                        id="mensaje"
                        name="mensaje"
                        required
                        rows={4}
                        placeholder={d.contact.phMensaje}
                        className={`${fieldClasses} resize-none`}
                      />
                    </div>

                    <button type="submit" className="btn-primary w-full">
                      {d.cta.enviarConsulta}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>

          {/* Mapa de ubicación — franja a todo el ancho de la tarjeta (Google Maps
              "Embed a map", sin API key). Evita el hueco vacío bajo el formulario. */}
          <div className="h-64 w-full border-t border-stone/70 md:h-72">
            <iframe
              title={`${company.name} — Google Maps`}
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7973.119037956219!2d13.243571!3d32.9045979!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x13a8931975b6f011%3A0xdd1a06c1983993dd!2z2KfZhNit2LbZitix2Yog2YTZhNiz2YrYsdin2YXZitmDINin2YTYp9iz2KjYp9mG2Yog2YjYp9mE2YXZiNin2K8g2KfZhNi12K3Zitip!5e1!3m2!1sen!2ses!4v1782293150566!5m2!1sen!2ses"
              className="block h-full w-full"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
