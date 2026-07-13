import { NextResponse } from "next/server";
import {
  writeRoomMeta,
  regenerate,
  type Localized,
  type ImageCrop,
} from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  folder: string;
  title?: Localized;
  description?: Localized;
  categories?: string[];
  imageSettings?: Record<string, ImageCrop>;
  usedTiles: { brand: string; product: string; size: string }[];
};

export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const body = (await req.json()) as Body;
    if (!body.folder) {
      return NextResponse.json({ error: "Falta 'folder'." }, { status: 400 });
    }
    await writeRoomMeta(body.folder, {
      title: body.title,
      description: body.description,
      categories: body.categories ?? [],
      imageSettings: body.imageSettings ?? {},
      usedTiles: body.usedTiles ?? [],
    });
    const r = regenerate();
    return NextResponse.json({ ok: r.ok, output: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
