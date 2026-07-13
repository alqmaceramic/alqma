import { NextResponse } from "next/server";
import { setVisualizerRooms, regenerate } from "@/lib/admin/store";
import type { VisualizerRooms } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Guarda qué presets de estancia ofrece el visualizador de ambientes. */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const { rooms } = (await req.json()) as { rooms: VisualizerRooms };
    if (!rooms || typeof rooms !== "object") {
      return NextResponse.json({ error: "Falta 'rooms'." }, { status: 400 });
    }
    await setVisualizerRooms(rooms);
    const r = regenerate();
    return NextResponse.json({ ok: true, regen: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
