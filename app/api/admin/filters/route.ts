import { NextResponse } from "next/server";
import {
  createType,
  renameType,
  deleteType,
  setTypeMeta,
  addFinish,
  renameFinish,
  deleteFinish,
  setFinishMeta,
  setProductFinish,
  setFilterLayout,
  regenerate,
} from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Gestión de filtros del catálogo. Acciones de TIPOS:
 *  - createType { name }
 *  - renameType { oldName, newName }
 *  - deleteType { name }          (elimina la carpeta y todos sus productos)
 *  - setType    { name, active?, order? }   (activo/orden en filters.json)
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const b = (await req.json()) as {
      action: string;
      name?: string;
      oldName?: string;
      newName?: string;
      active?: boolean;
      order?: number;
      type?: string;
      finish?: string;
      scope?: string;
      rows?: { key: string; active: boolean; order: number }[];
    };
    switch (b.action) {
      case "createType":
        await createType(b.name ?? "");
        break;
      case "renameType":
        await renameType(b.oldName ?? "", b.newName ?? "");
        break;
      case "deleteType":
        await deleteType(b.name ?? "");
        break;
      case "setType": {
        const meta: { active?: boolean; order?: number } = {};
        if (typeof b.active === "boolean") meta.active = b.active;
        if (typeof b.order === "number") meta.order = b.order;
        await setTypeMeta(b.name ?? "", meta);
        break;
      }
      case "addFinish":
        await addFinish(b.name ?? "");
        break;
      case "renameFinish":
        await renameFinish(b.oldName ?? "", b.newName ?? "");
        break;
      case "deleteFinish":
        await deleteFinish(b.name ?? "");
        break;
      case "setFinish": {
        const meta: { active?: boolean; order?: number } = {};
        if (typeof b.active === "boolean") meta.active = b.active;
        if (typeof b.order === "number") meta.order = b.order;
        await setFinishMeta(b.name ?? "", meta);
        break;
      }
      case "setProductFinish":
        await setProductFinish(b.type ?? "", b.name ?? "", b.finish ?? "");
        break;
      case "setFilterLayout":
        await setFilterLayout(b.scope ?? "", b.rows ?? []);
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
