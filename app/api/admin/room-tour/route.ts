import { NextResponse } from "next/server";
import { setRoomTour, regenerate } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = { folder: string; enabled?: boolean; embed?: string };

export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const body = (await req.json()) as Body;
    if (!body.folder) {
      return NextResponse.json({ error: "Falta 'folder'." }, { status: 400 });
    }
    await setRoomTour(body.folder, {
      enabled: !!body.enabled,
      embed: body.embed ?? "",
    });
    const r = regenerate();
    return NextResponse.json({ ok: r.ok, output: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
