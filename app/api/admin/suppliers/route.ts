import { NextResponse } from "next/server";
import { upsertSupplier, deleteSupplier } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Lista PRIVADA de proveedores (id/sufijo + nombre). Acciones:
 *   - upsert { id, name }   (crear o renombrar)
 *   - delete { id }         (borra el proveedor y su stock asociado)
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const b = (await req.json()) as { action?: string; id?: string; name?: string };
    switch (b.action) {
      case "upsert":
        await upsertSupplier(b.id ?? "", b.name ?? "");
        break;
      case "delete":
        await deleteSupplier(b.id ?? "");
        break;
      default:
        return NextResponse.json({ error: "Acción no válida." }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
