import { NextResponse } from "next/server";
import {
  renameProduct,
  moveProductType,
  setVariantSize,
  deleteProduct,
  deleteVariant,
  regenerate,
} from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Edición de productos existentes del catálogo. Acciones:
 *  - rename        { type, oldName, newName }
 *  - move          { oldType, name, newType }
 *  - resize        { type, name, oldSize, newSize }   (size puede ser "")
 *  - delete        { type, name }
 *  - deleteVariant { type, name, size }               (size puede ser "")
 * Cada acción regenera el manifest y remapea los enlaces de ambientes.
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const b = (await req.json()) as Record<string, string>;
    switch (b.action) {
      case "rename":
        await renameProduct(b.type, b.oldName, b.newName);
        break;
      case "move":
        await moveProductType(b.oldType, b.name, b.newType);
        break;
      case "resize":
        await setVariantSize(b.type, b.name, b.oldSize ?? "", b.newSize ?? "");
        break;
      case "delete":
        await deleteProduct(b.type, b.name);
        break;
      case "deleteVariant":
        await deleteVariant(b.type, b.name, b.size ?? "");
        break;
      default:
        return NextResponse.json({ error: "Acción no válida." }, { status: 400 });
    }
    const r = regenerate();
    return NextResponse.json({ ok: r.ok, output: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
