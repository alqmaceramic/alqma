import { NextResponse } from "next/server";
import { readState } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    return NextResponse.json(await readState());
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
