import { NextResponse } from "next/server";
import { readAlqmaContent, setAlqmaContent } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Contenido de la one-page de Alqma (data/alqma-content.json).
 *   GET            → contenido completo {es,en,ar}
 *   POST {content} → guarda el contenido completo (HMR refresca el sitio)
 */
export async function GET() {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    return NextResponse.json(await readAlqmaContent());
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const b = (await req.json()) as { content?: unknown };
    await setAlqmaContent(b.content);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
