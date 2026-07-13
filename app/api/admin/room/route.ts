import { NextResponse } from "next/server";
import { createRoom, deleteRoom, regenerate } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Gestión de ambientes (carpetas de room-photos):
 *  - create { name }
 *  - delete { folder }
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const b = (await req.json()) as { action: string; name?: string; folder?: string };
    if (b.action === "create") {
      await createRoom(b.name ?? "");
    } else if (b.action === "delete") {
      if (!b.folder) {
        return NextResponse.json({ error: "Falta 'folder'." }, { status: 400 });
      }
      await deleteRoom(b.folder);
    } else {
      return NextResponse.json({ error: "Acción no válida." }, { status: 400 });
    }
    const r = regenerate();
    return NextResponse.json({ ok: r.ok, output: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
