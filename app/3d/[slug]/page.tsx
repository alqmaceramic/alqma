import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { roomPhotos, roomHasTour, localize } from "@/data/catalog";
import TourViewer from "@/components/TourViewer";

type Params = { slug: string };

/** Una ruta estática por ambiente con tour 3D activo. */
export function generateStaticParams(): Params[] {
  return roomPhotos.filter(roomHasTour).map((r) => ({ slug: r.slug }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const room = roomPhotos.find((r) => r.slug === params.slug);
  const title = room ? localize(room.title, "ar") : "3D";
  return {
    title: `${title} · جولة ثلاثية الأبعاد · Elhadiri Ceramic`,
    // Página-visor (contenido embebido de Panoee) — no necesita indexarse.
    robots: { index: false, follow: true },
  };
}

export default function TourPage({ params }: { params: Params }) {
  const room = roomPhotos.find((r) => r.slug === params.slug);
  if (!room || !roomHasTour(room)) notFound();
  return <TourViewer slug={params.slug} />;
}
