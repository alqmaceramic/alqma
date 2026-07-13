"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AdminProduct, Supplier } from "@/lib/admin/store";
import { productAction, setStock, supplierAction } from "./api";
import { Badge, Btn, Card, Field, Input, Thumb } from "./ui";

type Notify = (msg: string, tone?: "ok" | "err") => void;

const ALL = "__all__";
const NOSIZE = "__nosize__";

const selectClass =
  "w-full rounded-xl border border-stone bg-ivory px-3 py-2.5 text-sm text-charcoal outline-none focus:border-charcoal";
const ctrlSelect =
  "rounded-xl border border-stone bg-ivory px-3.5 py-2.5 text-sm text-charcoal outline-none focus:border-charcoal";

// Plantilla de columnas (hoja tipo Excel): tamaño + código del proveedor.
// Qty/Price con ancho fijo cómodo; las columnas flexibles (1fr) absorben el
// resto para que nada se corte.
const COLS =
  "grid grid-cols-[30px_54px_minmax(88px,1.1fr)_52px_minmax(76px,0.85fr)_80px_minmax(80px,0.85fr)_74px_72px_46px_auto] items-center gap-2";

type SupEdit = { qty: string; price: string; code: string };

/** Una fila = una VARIANTE (tipo + nombre + tamaño). */
type Row = {
  type: string;
  name: string;
  size: string;
  reference: string;
  bySupplier: Record<string, { quantity: number | null; price: string; code: string }>;
  totalQuantity: number;
  image: string | null;
};

const sizeSort = (a: string, b: string) => {
  const p = (s: string) => s.split("x").map((n) => parseFloat(n) || 0);
  const [aw, ah] = p(a);
  const [bw, bh] = p(b);
  return aw - bw || ah - bh;
};

const csv = (v: string | number | null | undefined) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/**
 * Pool de nombres "de colección" evocadores (estilo español/mediterráneo) para
 * sugerir un nombre de display totalmente distinto a la referencia técnica.
 * El botón ✨ propone uno que NO esté ya usado por otra cerámica; volver a
 * pulsar da otro. Luego se puede editar y guardar.
 */
const NAME_POOL = [
  // Tonos y materiales
  "Aurora", "Marfil", "Sienna", "Onice", "Travertino", "Sahara", "Bottega",
  "Lumina", "Sereno", "Pietra", "Terra", "Alabastro", "Riviera", "Toscana",
  "Provenza", "Veneto", "Cielo", "Perla", "Ámbar", "Coral", "Duna", "Savana",
  "Etna", "Adriático", "Mistral", "Levante", "Marengo", "Greige", "Avena",
  "Crema", "Antracita", "Grafito", "Nube", "Arena", "Caliza", "Pizarra",
  "Basalto", "Cuarzo", "Ágata", "Jade", "Ópalo", "Lino", "Boreal", "Nórdico",
  "Roble", "Nogal", "Ceniza", "Humo", "Tórtola", "Albero", "Bruma", "Sable",
  "Carrara", "Dolomita", "Camel", "Visón", "Topo", "Marsala", "Indigo", "Bruno",
  "Pórfido", "Granito", "Cuarcita", "Jaspe", "Brecha", "Serpentina", "Malaquita",
  "Ébano", "Sándalo", "Caoba", "Hueso", "Nácar", "Plomo", "Acero", "Niebla",
  "Tierra", "Ocre", "Almagre", "Teja", "Canela", "Moka", "Avellana", "Trigo",
  "Mostaza", "Azafrán", "Salvia", "Oliva", "Musgo", "Esmeralda", "Turquesa",
  "Zafiro", "Cobalto", "Añil", "Lavanda", "Malva", "Granate", "Borgoña",
  // Lugares y luz mediterránea
  "Sevilla", "Granada", "Córdoba", "Mallorca", "Ibiza", "Menorca", "Cádiz",
  "Ronda", "Marbella", "Almería", "Tarifa", "Alhambra", "Sierra", "Alcázar",
  "Mirador", "Hacienda", "Cortijo", "Bodega", "Solera", "Atrio", "Patio",
  "Rambla", "Paseo", "Sosiego", "Calma", "Aura", "Rocío", "Ocaso", "Alba",
  "Poniente", "Cierzo", "Marea", "Espuma", "Laguna", "Oasis", "Palma", "Olivo",
  "Encina", "Sabina", "Brezo", "Romero", "Azahar", "Jazmín", "Mimosa", "Solano",
];

const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/**
 * Sugiere un nombre del pool que NO sea el actual ni esté ya usado por otra
 * cerámica (`used`, en minúsculas). Si se agotan los nombres simples, combina
 * dos palabras del pool (p. ej. "Aurora Sereno") para no repetir nunca.
 */
const suggestName = (current: string, used: Set<string>) => {
  const taken = (s: string) => used.has(s.trim().toLowerCase());
  const free = NAME_POOL.filter((n) => n !== current && !taken(n));
  if (free.length) return rand(free);
  for (let i = 0; i < 80; i++) {
    const a = rand(NAME_POOL);
    const b = rand(NAME_POOL);
    if (a === b) continue;
    const combo = `${a} ${b}`;
    if (combo !== current && !taken(combo)) return combo;
  }
  return current;
};

// ── Gestor de proveedores ─────────────────────────────────────────────────────
function SuppliersManager({
  suppliers,
  notify,
  onChanged,
}: {
  suppliers: Supplier[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState(suppliers.length === 0);
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try {
      await fn();
      notify(msg, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-charcoal">
          Suppliers{" "}
          <span className="font-normal text-graphite">({suppliers.length})</span>
        </h3>
        <Btn small variant="ghost" onClick={() => setOpen((o) => !o)}>
          {open ? "Hide" : "Manage"}
        </Btn>
      </div>
      {open && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-28">
              <Field label="Code">
                <Input
                  value={id}
                  onChange={(e) => setId(e.target.value.toUpperCase())}
                  placeholder="NT"
                />
              </Field>
            </div>
            <div className="min-w-[200px] flex-1">
              <Field label="Supplier name">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="New Tiles"
                />
              </Field>
            </div>
            <Btn
              onClick={() =>
                run(async () => {
                  if (!id.trim()) throw new Error("Code required.");
                  await supplierAction({ action: "upsert", id, name });
                  setId("");
                  setName("");
                }, "Supplier saved.")
              }
              disabled={busy || !id.trim()}
            >
              + Add
            </Btn>
          </div>
          {suppliers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {suppliers.map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-2 rounded-full border border-stone bg-sand/40 py-1 pl-3 pr-1.5 text-sm text-charcoal"
                >
                  <strong>{s.id}</strong>
                  <span className="text-graphite">{s.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm(`Delete supplier "${s.id}" and its stock from all ceramics?`))
                        return;
                      run(
                        () => supplierAction({ action: "delete", id: s.id }),
                        `Supplier "${s.id}" deleted.`,
                      );
                    }}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-graphite transition-colors hover:bg-terracotta/15 hover:text-terracotta"
                    aria-label={`Delete ${s.id}`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

// ── Fila de la hoja (una variante) ────────────────────────────────────────────
function StockRow({
  row,
  suppliers,
  displayName,
  onDisplayName,
  suggest,
  notify,
  onChanged,
}: {
  row: Row;
  suppliers: Supplier[];
  /** Nombre de display COMPARTIDO por todas las tallas del mismo modelo. */
  displayName: string;
  onDisplayName: (value: string) => void;
  /** Devuelve un nombre nuevo (sin repetir ninguno ya usado/sugerido). */
  suggest: (current: string) => string;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const name = displayName;
  const setName = onDisplayName;
  const [reference, setReference] = useState(row.reference);
  const [edits, setEdits] = useState<Record<string, SupEdit>>(() => {
    const o: Record<string, SupEdit> = {};
    for (const s of suppliers) {
      const cur = row.bySupplier[s.id];
      o[s.id] = {
        qty: cur && cur.quantity !== null ? String(cur.quantity) : "",
        price: cur ? cur.price : "",
        code: cur ? cur.code : "",
      };
    }
    return o;
  });
  const firstWithData = suppliers.find((s) => row.bySupplier[s.id]);
  const [sel, setSel] = useState<string>((firstWithData ?? suppliers[0])?.id ?? "");
  const [busy, setBusy] = useState(false);

  const cur = edits[sel] ?? { qty: "", price: "", code: "" };
  const setCur = (patch: Partial<SupEdit>) =>
    setEdits((prev) => ({ ...prev, [sel]: { ...prev[sel], ...patch } }));

  const total = suppliers.reduce((sum, s) => sum + (Number(edits[s.id]?.qty) || 0), 0);

  const origEdits = useMemo(() => {
    const o: Record<string, SupEdit> = {};
    for (const s of suppliers) {
      const c = row.bySupplier[s.id];
      o[s.id] = {
        qty: c && c.quantity !== null ? String(c.quantity) : "",
        price: c ? c.price : "",
        code: c ? c.code : "",
      };
    }
    return o;
  }, [row, suppliers]);

  const dirty =
    name.trim() !== row.name ||
    reference.trim() !== row.reference ||
    suppliers.some(
      (s) =>
        (edits[s.id]?.qty ?? "").trim() !== origEdits[s.id].qty ||
        (edits[s.id]?.price ?? "").trim() !== origEdits[s.id].price ||
        (edits[s.id]?.code ?? "").trim() !== origEdits[s.id].code,
    );

  const save = async () => {
    setBusy(true);
    try {
      const target = name.trim() || row.name;
      if (target !== row.name) {
        await productAction({
          action: "rename",
          type: row.type,
          oldName: row.name,
          newName: target,
        });
      }
      const supMap: Record<string, { quantity: string; price: string; code: string }> = {};
      for (const s of suppliers) {
        supMap[s.id] = {
          quantity: (edits[s.id]?.qty ?? "").trim(),
          price: (edits[s.id]?.price ?? "").trim(),
          code: (edits[s.id]?.code ?? "").trim(),
        };
      }
      await setStock({
        type: row.type,
        name: target,
        size: row.size,
        reference: reference.trim(),
        suppliers: supMap,
      });
      notify(`“${target}”${row.size ? ` ${row.size}` : ""} saved.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`${COLS} border-b border-stone/50 px-3 py-2.5 last:border-b-0 hover:bg-sand/30`}>
      {row.image ? (
        <Thumb src={row.image} alt={row.name} size={32} />
      ) : (
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone bg-ivory text-[10px] text-graphite">
          —
        </div>
      )}
      <span className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-graphite">
        {row.type}
      </span>
      <div className="flex items-center gap-1">
        <Input value={name} onChange={(e) => setName(e.target.value)} />
        <button
          type="button"
          onClick={() => setName(suggest(name))}
          title="Suggest a catchy name (click again for another, then Save)"
          className="shrink-0 rounded-lg border border-stone px-1.5 py-2 text-sm leading-none text-graphite transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory"
          aria-label="Suggest a catchy display name"
        >
          ✨
        </button>
      </div>
      <span className="text-sm font-medium text-charcoal">{row.size || "—"}</span>
      <Input
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        placeholder="Reference"
      />
      {suppliers.length === 0 ? (
        <span className="text-xs text-graphite">Add a supplier ↑</span>
      ) : (
        <select value={sel} onChange={(e) => setSel(e.target.value)} className={selectClass}>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id}
              {edits[s.id]?.qty ? ` · ${edits[s.id].qty}` : ""}
            </option>
          ))}
        </select>
      )}
      <Input
        value={cur.code}
        onChange={(e) => setCur({ code: e.target.value })}
        placeholder="Their code"
        disabled={suppliers.length === 0}
        title="This supplier's own product code/SKU"
      />
      <Input
        type="number"
        value={cur.qty}
        onChange={(e) => setCur({ qty: e.target.value })}
        placeholder="Qty"
        disabled={suppliers.length === 0}
      />
      <Input
        value={cur.price}
        onChange={(e) => setCur({ price: e.target.value })}
        placeholder="Price"
        disabled={suppliers.length === 0}
      />
      <span className="text-center text-sm font-semibold text-charcoal" title="Total across all suppliers">
        {total || ""}
      </span>
      <div className="flex justify-end">
        <Btn small onClick={save} disabled={busy || !dirty}>
          {busy ? "…" : "Save"}
        </Btn>
      </div>
    </div>
  );
}

export default function StockPanel({
  products,
  types,
  suppliers,
  notify,
  onChanged,
}: {
  products: AdminProduct[];
  types: string[];
  suppliers: Supplier[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>(ALL);
  const [size, setSize] = useState<string>(ALL);
  const [onlyMissing, setOnlyMissing] = useState(false);

  // El nombre de display es del MODELO (carpeta), compartido por todas sus
  // tallas. Lo gestionamos por modelo aquí para que cambiar/✨ una fila se
  // aplique a todas las tallas de ese producto a la vez.
  const modelKey = (r: { type: string; name: string }) => `${r.type} ${r.name}`;
  const [nameByModel, setNameByModel] = useState<Record<string, string>>({});
  // Acumula TODOS los nombres ya entregados por ✨ en esta sesión, para no
  // repetir ninguno (ni siquiera al re-tirar la misma fila varias veces).
  const suggestedRef = useRef<Set<string>>(new Set());
  // Al recargar (productos nuevos), olvida las ediciones/sugerencias pendientes.
  useEffect(() => {
    setNameByModel({});
    suggestedRef.current = new Set();
  }, [products]);

  // Nombres YA usados (guardados + asignados en esta sesión), en minúsculas.
  const usedNames = useMemo(() => {
    const s = new Set<string>();
    for (const p of products) if (p.name) s.add(p.name.trim().toLowerCase());
    for (const v of Object.values(nameByModel)) if (v) s.add(v.trim().toLowerCase());
    return s;
  }, [products, nameByModel]);

  // Sugeridor compartido: evita nombres guardados, asignados y ya sugeridos.
  const suggest = useCallback(
    (current: string) => {
      const taken = new Set(usedNames);
      suggestedRef.current.forEach((n) => taken.add(n));
      const next = suggestName(current, taken);
      suggestedRef.current.add(next.trim().toLowerCase());
      return next;
    },
    [usedNames],
  );

  const supName = useMemo(() => {
    const m = new Map(suppliers.map((s) => [s.id, s.name]));
    return (id: string) => m.get(id) ?? id;
  }, [suppliers]);

  // Una fila por variante (sin agrupar tallas).
  const rows = useMemo<Row[]>(() => {
    return products
      .map((p) => ({
        type: p.type,
        name: p.name,
        size: p.size,
        reference: p.reference,
        bySupplier: p.bySupplier,
        totalQuantity: p.totalQuantity,
        image: p.image,
      }))
      .sort(
        (a, b) =>
          a.type.localeCompare(b.type) ||
          a.name.localeCompare(b.name) ||
          sizeSort(a.size, b.size),
      );
  }, [products]);

  const sizeOptions = useMemo(() => {
    const set = new Set(products.map((p) => p.size));
    return [...set].sort(sizeSort);
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (type !== ALL && r.type !== type) return false;
      if (size !== ALL && (size === NOSIZE ? r.size !== "" : r.size !== size)) return false;
      if (onlyMissing && r.reference) return false;
      if (!q) return true;
      const supText = Object.entries(r.bySupplier)
        .map(([id, e]) => `${id} ${supName(id)} ${e.code}`)
        .join(" ");
      return [r.name, r.reference, r.type, r.size, supText]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [rows, query, type, size, onlyMissing, supName]);

  const withRef = rows.filter((r) => r.reference).length;
  const grandTotal = rows.reduce((s, r) => s + r.totalQuantity, 0);
  const filteredTotal = filtered.reduce((s, r) => s + r.totalQuantity, 0);

  const exportCsv = () => {
    const head = [
      "Type",
      "Display name",
      "Size",
      "Reference",
      "Supplier code",
      "Supplier",
      "Their product code",
      "Quantity",
      "Price",
      "Variant total qty",
    ];
    const lines = [head.join(",")];
    for (const r of filtered) {
      const ids = Object.keys(r.bySupplier);
      if (ids.length === 0) {
        lines.push(
          [csv(r.type), csv(r.name), csv(r.size), csv(r.reference), "", "", "", "", "", csv(r.totalQuantity)].join(","),
        );
      } else {
        for (const id of ids) {
          const e = r.bySupplier[id];
          lines.push(
            [
              csv(r.type),
              csv(r.name),
              csv(r.size),
              csv(r.reference),
              csv(id),
              csv(supName(id)),
              csv(e.code),
              csv(e.quantity),
              csv(e.price),
              csv(r.totalQuantity),
            ].join(","),
          );
        }
      }
    }
    const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stock.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Stock &amp; references
        </h2>
        <p className="text-sm text-graphite">
          Private data per ceramic <strong>size</strong> — reference, and quantity
          + price per supplier. <strong>Only visible here</strong>, never on the
          website. Pick a supplier to see/edit its quantity &amp; price; the{" "}
          <strong>Total</strong> column sums all suppliers for that size.
        </p>
      </div>

      <SuppliersManager suppliers={suppliers} notify={notify} onChanged={onChanged} />

      {/* Controles */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[200px] flex-1">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, reference, supplier, size…"
          />
        </div>
        <select value={type} onChange={(e) => setType(e.target.value)} className={ctrlSelect}>
          <option value={ALL}>All types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select value={size} onChange={(e) => setSize(e.target.value)} className={ctrlSelect}>
          <option value={ALL}>All sizes</option>
          {sizeOptions.map((sz) => (
            <option key={sz || NOSIZE} value={sz || NOSIZE}>
              {sz || "No size"}
            </option>
          ))}
        </select>
        <label className="flex select-none items-center gap-2 rounded-xl border border-stone bg-ivory px-3.5 py-2.5 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={onlyMissing}
            onChange={(e) => setOnlyMissing(e.target.checked)}
            className="h-4 w-4 accent-charcoal"
          />
          Missing reference
        </label>
        <Btn small variant="ghost" onClick={exportCsv}>
          ↓ Export CSV
        </Btn>
      </div>

      {/* Totales */}
      <div className="flex flex-wrap gap-2">
        <Badge>
          {filtered.length} / {rows.length} sizes · {withRef} with ref
        </Badge>
        <Badge tone="ok">Total units in stock: {grandTotal}</Badge>
        {filtered.length !== rows.length && <Badge>Shown total: {filteredTotal}</Badge>}
      </div>

      {/* Hoja tipo Excel */}
      <div className="overflow-x-auto rounded-2xl border border-stone/70 bg-ivory shadow-soft">
        <div className="min-w-[1000px]">
          <div className={`${COLS} border-b border-stone bg-sand/50 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-graphite`}>
            <span />
            <span>Type</span>
            <span>Display name</span>
            <span>Size</span>
            <span>Reference</span>
            <span>Supplier</span>
            <span>Sup. code</span>
            <span>Qty</span>
            <span>Price</span>
            <span className="text-center">Total</span>
            <span className="text-right">Save</span>
          </div>
          {filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-graphite">
              No ceramics match your search.
            </p>
          ) : (
            filtered.map((r) => {
              const k = modelKey(r);
              return (
                <StockRow
                  key={`${r.type}/${r.name}/${r.size}`}
                  row={r}
                  suppliers={suppliers}
                  displayName={nameByModel[k] ?? r.name}
                  onDisplayName={(v) =>
                    setNameByModel((prev) => ({ ...prev, [k]: v }))
                  }
                  suggest={suggest}
                  notify={notify}
                  onChanged={onChanged}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
