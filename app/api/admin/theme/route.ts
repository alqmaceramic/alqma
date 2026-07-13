import { NextResponse } from "next/server";
import { setTheme, regenerate } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Cambia el tema de color (estacional) de TODO el sitio.
 *   POST { id }   (p. ej. "original", "winter", "ramadan"…)
 * Escribe data/theme.json; el <html> aplica las variables del tema.
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const b = (await req.json()) as { id?: string };
    await setTheme(b.id ?? "original");
    // Regenera para refrescar el sitio en dev (HMR).
    const r = regenerate();
    return NextResponse.json({ ok: r.ok, output: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
