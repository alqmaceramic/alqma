import { NextResponse } from "next/server";
import { regenerate, publish } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * mode "regenerate" → solo reconstruye el manifest (refresca el sitio local).
 * mode "publish"    → reconstruye + git add/commit/push a origin/main.
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const { mode, message } = (await req.json()) as {
      mode?: "regenerate" | "publish";
      message?: string;
    };
    const regen = regenerate();
    if (!regen.ok) {
      return NextResponse.json(
        { ok: false, step: "regenerate", output: regen.output },
        { status: 500 },
      );
    }
    if (mode === "publish") {
      const pub = publish(message || "admin: actualizar contenido del catálogo");
      return NextResponse.json({ ok: pub.ok, step: "publish", output: pub.output });
    }
    return NextResponse.json({ ok: true, step: "regenerate", output: regen.output });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
