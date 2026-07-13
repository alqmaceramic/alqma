import { NextResponse } from "next/server";
import { setStock, type SupplierStock } from "@/lib/admin/store";
import { denyIfProd } from "@/lib/admin/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Datos PRIVADOS de stock de un modelo (tipo + nombre): referencia interna y, por
 * proveedor, cantidad y precio. Fuera de /public → nunca se publica en la web.
 *   POST { type, name, reference?, suppliers?: { [id]: { quantity?, price? } } }
 * Si viene `suppliers`, reemplaza el mapa de proveedores del modelo.
 */
export async function POST(req: Request) {
  const denied = denyIfProd();
  if (denied) return denied;
  try {
    const b = (await req.json()) as {
      type?: string;
      name?: string;
      size?: string;
      reference?: string;
      suppliers?: Record<string, { quantity?: number | string | null; price?: string; code?: string }>;
    };
    if (!b.type || !b.name) {
      return NextResponse.json({ error: "Faltan 'type' y 'name'." }, { status: 400 });
    }
    const patch: { reference?: string; suppliers?: Record<string, SupplierStock> } = {};
    if ("reference" in b) patch.reference = b.reference ?? "";
    if (b.suppliers) {
      const map: Record<string, SupplierStock> = {};
      for (const [id, v] of Object.entries(b.suppliers)) {
        const q =
          v.quantity === "" || v.quantity === null || v.quantity === undefined
            ? undefined
            : Number(v.quantity);
        map[id] = { quantity: q, price: v.price ?? "", code: v.code ?? "" };
      }
      patch.suppliers = map;
    }
    await setStock(b.type, b.name, b.size ?? "", patch);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
