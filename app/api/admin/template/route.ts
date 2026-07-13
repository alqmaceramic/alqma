import { NextResponse } from "next/server";
import {
  createTemplate,
  saveTemplate,
  deleteTemplate,
  regenerate,
} from "@/lib/admin/store";
import type { Localized } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** CRUD de plantillas fotográficas del visualizador. */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const body = (await req.json()) as {
      action: "create" | "save" | "delete";
      name?: string;
      folder?: string;
      data?: {
        title?: Localized;
        order?: number;
        active?: boolean;
        cutout?: unknown;
      };
    };
    if (body.action === "create") {
      if (!body.name) {
        return NextResponse.json({ error: "Falta 'name'." }, { status: 400 });
      }
      await createTemplate(body.name);
    } else if (body.action === "save") {
      if (!body.folder || !body.data) {
        return NextResponse.json(
          { error: "Faltan 'folder' y 'data'." },
          { status: 400 },
        );
      }
      await saveTemplate(body.folder, body.data);
    } else if (body.action === "delete") {
      if (!body.folder) {
        return NextResponse.json({ error: "Falta 'folder'." }, { status: 400 });
      }
      await deleteTemplate(body.folder);
    } else {
      return NextResponse.json({ error: "Acción no válida." }, { status: 400 });
    }
    const r = regenerate();
    return NextResponse.json({ ok: true, regen: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
