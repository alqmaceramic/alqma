"use client";

import { roomPhotos, roomHasTour, localize, roomImageStyle } from "@/data/catalog";
import { useI18n, type Lang } from "@/lib/i18n";
import Reveal from "./Reveal";

const T: Record<Lang, { title: string; subtitle: string; empty: string; cta: string }> = {
  ar: {
    title: "الجولات ثلاثية الأبعاد",
    subtitle: "استكشف أجواءنا بجولة افتراضية 360° تفاعلية.",
    empty: "لا توجد جولات ثلاثية الأبعاد بعد.",
    cta: "تصفّح المعرض",
  },
  en: {
    title: "3D tours",
    subtitle: "Explore our spaces in an immersive, interactive 360° tour.",
    empty: "No 3D tours yet.",
    cta: "Browse the gallery",
  },
  es: {
    title: "Tours 3D",
    subtitle: "Explora nuestros ambientes en un tour inmersivo 360° interactivo.",
    empty: "Aún no hay tours 3D.",
    cta: "Explorar la galería",
  },
};

export default function ToursIndex() {
  const { lang } = useI18n();
  const t = T[lang];
  const tours = roomPhotos.filter(roomHasTour);

  return (
    <section className="bg-ivory py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">360° · 3D</p>
            <h1 className="font-display text-3xl font-medium tracking-tight text-charcoal sm:text-4xl md:text-5xl">
              {t.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              {t.subtitle}
            </p>
          </div>
        </Reveal>

        {tours.length === 0 ? (
          <div className="mt-14 text-center">
            <p className="text-graphite">{t.empty}</p>
            <a href="/galeria" className="btn-ghost mt-5 inline-flex">
              {t.cta}
            </a>
          </div>
        ) : (
          <div className="mx-auto mt-14 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((room, i) => (
              <Reveal key={room.slug} delay={i * 0.05}>
                <a
                  href={`/3d/${room.slug}`}
                  className="group block overflow-hidden rounded-3xl border border-stone/70 bg-ivory shadow-soft transition-all hover:-translate-y-1 hover:border-charcoal hover:shadow-card"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone">
                    {room.images[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={encodeURI(room.images[0])}
                        alt={localize(room.title, lang)}
                        loading="lazy"
                        style={roomImageStyle(room, room.images[0])}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    )}
                    <span className="absolute end-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-charcoal/80 px-3 py-1.5 text-xs font-semibold text-ivory backdrop-blur">
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M12 2 3 7v10l9 5 9-5V7z" />
                        <path d="M3 7l9 5 9-5M12 12v10" />
                      </svg>
                      3D
                    </span>
                  </div>
                  <div className="p-5">
                    <h2 className="text-lg font-semibold tracking-tightest text-charcoal">
                      {localize(room.title, lang)}
                    </h2>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
