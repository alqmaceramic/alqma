"use client";

import { useMemo, useState } from "react";
import type { AdminProduct, AdminFinish } from "@/lib/admin/store";
import { uploadImage, deleteImage, productAction, filterAction } from "./api";
import { Badge, Btn, Card, Field, Input, Thumb, UploadButton } from "./ui";

type Notify = (msg: string, tone?: "ok" | "err") => void;

const variantRelDir = (type: string, name: string, size: string) =>
  `active-products/${type}/${name}${size ? `/${size}` : ""}`;

const selectClass =
  "w-full rounded-xl border border-stone bg-ivory px-3.5 py-2.5 text-sm text-charcoal outline-none focus:border-charcoal";

/** Editor de un producto (todas sus variantes de tamaño). */
function ProductEditor({
  type,
  name,
  variants,
  types,
  finishes,
  notify,
  onChanged,
}: {
  type: string;
  name: string;
  variants: AdminProduct[];
  types: string[];
  finishes: AdminFinish[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const origFinish = variants[0]?.finishOverride ?? "";
  const [nm, setNm] = useState(name);
  const [tp, setTp] = useState(type);
  const [finish, setFinish] = useState(origFinish);
  const [sizes, setSizes] = useState<Record<string, string>>(() =>
    Object.fromEntries(variants.map((v) => [v.id, v.size])),
  );
  const [newSize, setNewSize] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  const metaChanged = nm.trim() !== name || tp !== type || finish !== origFinish;

  const saveMeta = () =>
    run(async () => {
      if (tp !== type) {
        await productAction({ action: "move", oldType: type, name, newType: tp });
      }
      if (nm.trim() !== name) {
        await productAction({ action: "rename", type: tp, oldName: name, newName: nm.trim() });
      }
      if (finish !== origFinish) {
        await filterAction({
          action: "setProductFinish",
          type: tp,
          name: nm.trim() || name,
          finish,
        });
      }
      notify(`Product "${nm.trim()}" updated.`, "ok");
    });

  const saveSize = (v: AdminProduct) =>
    run(async () => {
      const ns = (sizes[v.id] ?? v.size).trim();
      if (ns === v.size) return;
      await productAction({ action: "resize", type, name, oldSize: v.size, newSize: ns });
      notify("Size updated.", "ok");
    });

  const delVariant = (v: AdminProduct) => {
    if (!window.confirm(`Delete the ${v.size || "no-size"} variant of "${name}"?`)) return;
    run(async () => {
      await productAction({ action: "deleteVariant", type, name, size: v.size });
      notify("Variant deleted.", "ok");
    });
  };

  const delProduct = () => {
    if (!window.confirm(`Delete "${name}" and all its images? This cannot be undone.`)) return;
    run(async () => {
      await productAction({ action: "delete", type, name });
      notify(`Product "${name}" deleted.`, "ok");
    });
  };

  return (
    <div className="rounded-2xl border border-stone/70 bg-sand/30 p-4">
      {/* Nombre + tipo + acabado */}
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_150px_150px_auto]">
        <Field label="Product name">
          <Input value={nm} onChange={(e) => setNm(e.target.value)} />
        </Field>
        <Field label="Type">
          <select value={tp} onChange={(e) => setTp(e.target.value)} className={selectClass}>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Finish">
          <select
            value={finish}
            onChange={(e) => setFinish(e.target.value)}
            className={selectClass}
          >
            <option value="">Auto</option>
            {finish && !finishes.some((f) => f.name === finish) && (
              <option value={finish}>{finish}</option>
            )}
            {finishes.map((f) => (
              <option key={f.name} value={f.name}>
                {f.name}
                {f.active ? "" : " (hidden)"}
              </option>
            ))}
          </select>
        </Field>
        <Btn onClick={saveMeta} disabled={busy || !metaChanged}>
          {busy ? "Saving…" : "Save"}
        </Btn>
      </div>

      {/* Variantes (tamaños) */}
      <div className="mt-4 space-y-2">
        {variants.map((v) => (
          <div
            key={v.id}
            className="flex flex-wrap items-center gap-2.5 rounded-xl border border-stone/60 bg-ivory p-2.5"
          >
            {v.image ? (
              <Thumb
                src={v.image}
                alt={name}
                size={48}
                onDelete={() =>
                  run(async () => {
                    await deleteImage(v.image!);
                    notify("Image removed.", "ok");
                  })
                }
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-stone bg-sand text-[10px] text-graphite">
                no img
              </div>
            )}
            <div className="w-28">
              <Input
                value={sizes[v.id] ?? v.size}
                placeholder="no size"
                onChange={(e) => setSizes((s) => ({ ...s, [v.id]: e.target.value }))}
              />
            </div>
            <Btn small variant="ghost" onClick={() => saveSize(v)} disabled={busy}>
              Save size
            </Btn>
            <UploadButton label="Image" onFile={(f) => run(async () => {
              await uploadImage({ file: f, relDir: variantRelDir(type, name, v.size) });
              notify("Image added.", "ok");
            })} />
            <span className="ms-auto" />
            <Btn small variant="danger" onClick={() => delVariant(v)} disabled={busy}>
              Delete
            </Btn>
          </div>
        ))}
      </div>

      {/* Añadir variante + eliminar producto */}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-end gap-2">
          <div className="w-32">
            <Field label="New size">
              <Input
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                placeholder="60x120 (or empty)"
              />
            </Field>
          </div>
          <UploadButton
            label="Add variant + image"
            onFile={(f) =>
              run(async () => {
                await uploadImage({ file: f, type, name, size: newSize.trim() });
                setNewSize("");
                notify("Variant added.", "ok");
              })
            }
          />
        </div>
        <Btn small variant="danger" onClick={delProduct} disabled={busy}>
          Delete product
        </Btn>
      </div>
    </div>
  );
}

export default function CataloguePanel({
  products,
  types,
  finishes,
  notify,
  onChanged,
}: {
  products: AdminProduct[];
  types: string[];
  finishes: AdminFinish[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  // Agrupa: tipo → producto (nombre) → variantes.
  const grouped = useMemo(() => {
    const map = new Map<string, Map<string, AdminProduct[]>>();
    for (const t of types) map.set(t, new Map());
    for (const p of products) {
      if (!map.has(p.type)) map.set(p.type, new Map());
      const inner = map.get(p.type)!;
      if (!inner.has(p.name)) inner.set(p.name, []);
      inner.get(p.name)!.push(p);
    }
    return map;
  }, [products, types]);

  // Formulario "añadir producto".
  const [type, setType] = useState(types[0] ?? "");
  const [newType, setNewType] = useState("");
  const [name, setName] = useState("");
  const [size, setSize] = useState("");
  const effectiveType = type === "__new__" ? newType.trim() : type;

  const addProduct = async (file: File) => {
    if (!effectiveType || !name.trim()) {
      notify("Enter the product type and name.", "err");
      return;
    }
    try {
      await uploadImage({ file, type: effectiveType, name: name.trim(), size: size.trim() });
      notify(`Product "${name}" added.`, "ok");
      setName("");
      setSize("");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };

  return (
    <div className="space-y-6">
      {/* Añadir producto */}
      <Card>
        <h3 className="text-lg font-semibold text-charcoal">Add product</h3>
        <p className="mt-1 text-sm text-graphite">
          The type is the tab (Ceramic, Fixtures, Bathroom vanities…). Size is
          optional — leave it empty for fixtures or vanities.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Type">
            <select value={type} onChange={(e) => setType(e.target.value)} className={selectClass}>
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="__new__">+ New type…</option>
            </select>
          </Field>
          {type === "__new__" && (
            <Field label="New type">
              <Input value={newType} onChange={(e) => setNewType(e.target.value)} />
            </Field>
          )}
          <Field label="Product name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Calacatta Brillo Rect"
            />
          </Field>
          <Field label="Size (optional)">
            <Input value={size} onChange={(e) => setSize(e.target.value)} placeholder="60x120" />
          </Field>
        </div>
        <div className="mt-4">
          <UploadButton onFile={addProduct} label="Add with image" />
        </div>
      </Card>

      {/* Listado editable por tipo → producto */}
      {Array.from(grouped.entries()).map(([t, nameMap]) => (
        <Card key={t}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-charcoal">{t}</h3>
            <Badge>{nameMap.size} products</Badge>
          </div>
          {nameMap.size === 0 ? (
            <p className="mt-3 text-sm text-graphite/80">
              Empty type (no products). It can be removed from the folder if unused.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {Array.from(nameMap.entries()).map(([pname, variants]) => (
                <ProductEditor
                  key={`${t}/${pname}`}
                  type={t}
                  name={pname}
                  variants={variants}
                  types={types}
                  finishes={finishes}
                  notify={notify}
                  onChanged={onChanged}
                />
              ))}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
