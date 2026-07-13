import { NextResponse } from "next/server";
import path from "node:path";
import {
  saveImage,
  createProductFolder,
  regenerate,
} from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Sube una imagen. Dos formas de indicar el destino:
 *  - `relDir`: carpeta relativa dentro de /public/catalog (p. ej.
 *    "room-photos/Salon Concrete Industrial").
 *  - `type` (+ `name` + `size`): construye/crea la carpeta del producto en
 *    active-products y guarda allí la imagen.
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Falta el archivo." }, { status: 400 });
    }

    let relDir = String(form.get("relDir") || "");
    const type = String(form.get("type") || "");
    const name = String(form.get("name") || "");
    const size = String(form.get("size") || "");

    if (!relDir && type && name) {
      relDir = await createProductFolder(type, name, size);
    }
    if (!relDir) {
      return NextResponse.json(
        { error: "Falta el destino (relDir o type/name)." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const url = await saveImage(relDir, file.name || "imagen.webp", buffer);
    const r = regenerate();
    return NextResponse.json({ ok: true, url, dir: relDir, regen: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// Permite carpetas de producto/tamaño sin imagen aún (solo crea la estructura).
export async function PUT(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const { type, name, size } = (await req.json()) as {
      type: string;
      name: string;
      size?: string;
    };
    if (!type || !name) {
      return NextResponse.json(
        { error: "Faltan 'type' y 'name'." },
        { status: 400 },
      );
    }
    const rel = await createProductFolder(type, name, size ?? "");
    return NextResponse.json({ ok: true, dir: rel, base: path.basename(rel) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
