import { NextResponse } from "next/server";
import {
  createCategory,
  renameCategory,
  deleteCategory,
  removeRoomCategory,
  createBrand,
  renameBrand,
  deleteBrand,
  regenerate,
} from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Crear / renombrar / eliminar categorías y marcas. Acciones:
 *  - createCategory { name }      renameCategory { oldName, newName }   deleteCategory { folder }
 *  - createBrand    { name }      renameBrand    { oldName, newName }   deleteBrand    { folder }
 * (El estado activo/inactivo se guarda con la ruta /api/admin/info.)
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const b = (await req.json()) as Record<string, string>;
    switch (b.action) {
      case "createCategory":
        await createCategory(b.name);
        break;
      case "renameCategory":
        await renameCategory(b.oldName, b.newName);
        break;
      case "deleteCategory":
        await deleteCategory(b.folder);
        break;
      case "removeCategoryTag":
        await removeRoomCategory(b.name);
        break;
      case "createBrand":
        await createBrand(b.name);
        break;
      case "renameBrand":
        await renameBrand(b.oldName, b.newName);
        break;
      case "deleteBrand":
        await deleteBrand(b.folder);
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
