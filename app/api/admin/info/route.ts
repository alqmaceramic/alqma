import { NextResponse } from "next/server";
import { writeInfo, regenerate } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  container: "categories" | "brands" | "types";
  folder: string;
  data: Record<string, unknown>;
};

export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const body = (await req.json()) as Body;
    if (!body.container || !body.folder) {
      return NextResponse.json(
        { error: "Faltan 'container' y 'folder'." },
        { status: 400 },
      );
    }
    await writeInfo(body.container, body.folder, body.data ?? {});
    const r = regenerate();
    return NextResponse.json({ ok: r.ok, output: r.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
