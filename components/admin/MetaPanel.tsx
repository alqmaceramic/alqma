"use client";

import { useState } from "react";
import type { AdminBrand, AdminCategory } from "@/lib/admin/store";
import { saveInfo, uploadImage, deleteImage, sectionAction } from "./api";
import {
  Badge,
  Btn,
  Card,
  cleanLoc,
  Field,
  Input,
  LocalizedField,
  normalizeLoc,
  Thumb,
  UploadButton,
} from "./ui";

type Notify = (msg: string, tone?: "ok" | "err") => void;

const selectClass =
  "w-full rounded-xl border border-stone bg-ivory px-3.5 py-2.5 text-sm text-charcoal outline-none focus:border-charcoal";

/** Botón conmutador Activo / Oculto. */
function ActiveToggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "border-charcoal bg-charcoal text-ivory"
          : "border-terracotta/50 bg-terracotta/10 text-terracotta"
      }`}
    >
      {active ? "● Active" : "○ Hidden"}
    </button>
  );
}

/** Category editor (folder + info.json). */
function CategoryEditor({
  cat,
  notify,
  onChanged,
}: {
  cat: AdminCategory;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [name, setName] = useState(cat.folder);
  const [title, setTitle] = useState(normalizeLoc(cat.title));
  const [description, setDescription] = useState(normalizeLoc(cat.description));
  const [active, setActive] = useState(cat.active);
  const [order, setOrder] = useState(String(cat.order ?? 999));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const target = name.trim() || cat.folder;
      if (target !== cat.folder) {
        await sectionAction({ action: "renameCategory", oldName: cat.folder, newName: target });
      }
      await saveInfo("categories", target, {
        title: cleanLoc(title),
        description: cleanLoc(description),
        active,
        order: Number(order) || 999,
      });
      notify(`Category "${target}" saved.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setSaving(false);
    }
  };

  const del = () => {
    if (!window.confirm(`Delete category "${cat.folder}"?`)) return;
    (async () => {
      try {
        await sectionAction({ action: "deleteCategory", folder: cat.folder });
        notify(`Category "${cat.folder}" deleted.`, "ok");
        await onChanged();
      } catch (e) {
        notify(String(e), "err");
      }
    })();
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-charcoal">{cat.folder}</h3>
        <div className="flex items-center gap-2">
          <ActiveToggle active={active} onToggle={() => setActive((a) => !a)} />
          <UploadButton
            label="Cover"
            onFile={async (f) => {
              try {
                await uploadImage({ file: f, relDir: `categories/${cat.folder}` });
                notify("Image updated.", "ok");
                await onChanged();
              } catch (e) {
                notify(String(e), "err");
              }
            }}
          />
        </div>
      </div>
      <div className="mt-4 flex gap-4">
        {cat.image ? (
          <Thumb
            src={cat.image}
            alt={cat.folder}
            size={72}
            onDelete={async () => {
              await deleteImage(cat.image!);
              await onChanged();
            }}
          />
        ) : (
          <div className="flex h-[72px] w-[72px] items-center justify-center rounded-xl border border-stone bg-ivory text-xs text-graphite">
            no image
          </div>
        )}
        <div className="grid flex-1 gap-4">
          <Field label="Folder name (rename)">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <LocalizedField label="Display title (optional)" value={title} onChange={setTitle} />
          <LocalizedField label="Description" value={description} onChange={setDescription} textarea />
          <div className="flex items-end justify-between gap-3">
            <div className="w-28">
              <Field label="Order">
                <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
              </Field>
            </div>
            <div className="flex gap-2">
              <Btn variant="danger" small onClick={del}>
                Delete
              </Btn>
              <Btn onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Btn>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/** Brand editor for the moving strip (folder + info.json). */
function BrandEditor({
  brand,
  notify,
  onChanged,
}: {
  brand: AdminBrand;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [name, setName] = useState(brand.folder);
  const [category, setCategory] = useState(normalizeLoc(brand.category));
  const [description, setDescription] = useState(normalizeLoc(brand.description));
  const [url, setUrl] = useState(brand.url);
  const [status, setStatus] = useState(brand.status);
  const [active, setActive] = useState(brand.active);
  const [order, setOrder] = useState(String(brand.order ?? 999));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const target = name.trim() || brand.folder;
      if (target !== brand.folder) {
        await sectionAction({ action: "renameBrand", oldName: brand.folder, newName: target });
      }
      await saveInfo(brand.container as "brands" | "types", target, {
        category: cleanLoc(category),
        description: cleanLoc(description),
        url,
        status,
        active,
        order: Number(order) || 999,
      });
      notify(`Brand "${target}" saved.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setSaving(false);
    }
  };

  const del = () => {
    if (!window.confirm(`Delete brand "${brand.folder}"?`)) return;
    (async () => {
      try {
        await sectionAction({ action: "deleteBrand", folder: brand.folder });
        notify(`Brand "${brand.folder}" deleted.`, "ok");
        await onChanged();
      } catch (e) {
        notify(String(e), "err");
      }
    })();
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-charcoal">{brand.folder}</h3>
        <div className="flex items-center gap-2">
          <Badge tone={status === "active" ? "ok" : "warn"}>{status}</Badge>
          <ActiveToggle active={active} onToggle={() => setActive((a) => !a)} />
          <UploadButton
            label="Logo"
            onFile={async (f) => {
              try {
                await uploadImage({ file: f, relDir: `${brand.container}/${brand.folder}` });
                notify("Logo updated.", "ok");
                await onChanged();
              } catch (e) {
                notify(String(e), "err");
              }
            }}
          />
        </div>
      </div>
      <div className="mt-4 flex gap-4">
        {brand.image ? (
          <Thumb
            src={brand.image}
            alt={brand.folder}
            size={72}
            onDelete={async () => {
              await deleteImage(brand.image!);
              await onChanged();
            }}
          />
        ) : (
          <div className="flex h-[72px] w-[72px] items-center justify-center rounded-xl border border-stone bg-ivory text-xs text-graphite">
            no logo
          </div>
        )}
        <div className="grid flex-1 gap-4">
          <Field label="Brand name (rename)">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <LocalizedField label="Category (text)" value={category} onChange={setCategory} />
          <LocalizedField label="Description" value={description} onChange={setDescription} textarea />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Website (url)">
              <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
            </Field>
            <Field label="Status">
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
                <option value="active">active</option>
                <option value="pending">pending</option>
              </select>
            </Field>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div className="w-24">
              <Field label="Order">
                <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
              </Field>
            </div>
            <div className="flex gap-2">
              <Btn variant="danger" small onClick={del}>
                Delete
              </Btn>
              <Btn onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Btn>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/** Inline "add" form (name + button). */
function AddForm({
  label,
  placeholder,
  onAdd,
}: {
  label: string;
  placeholder: string;
  onAdd: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await onAdd(name.trim());
      setName("");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone/70 bg-ivory p-4 shadow-soft">
      <div className="min-w-[220px] flex-1">
        <Field label={label}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} />
        </Field>
      </div>
      <Btn onClick={submit} disabled={busy || !name.trim()}>
        {busy ? "Working…" : "+ Add"}
      </Btn>
    </div>
  );
}

export default function MetaPanel({
  categories,
  brands,
  notify,
  onChanged,
}: {
  categories: AdminCategory[];
  brands: AdminBrand[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const addCategory = async (name: string) => {
    try {
      await sectionAction({ action: "createCategory", name });
      notify(`Category "${name}" created.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };
  const addBrand = async (name: string) => {
    try {
      await sectionAction({ action: "createBrand", name });
      notify(`Brand "${name}" created.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Categories
        </h2>
        <div className="space-y-4">
          <AddForm
            label="New category name"
            placeholder="e.g. Outdoor & terraces"
            onAdd={addCategory}
          />
          {categories.map((c) => (
            <CategoryEditor key={c.folder} cat={c} notify={notify} onChanged={onChanged} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Brands (moving strip)
        </h2>
        <div className="space-y-4">
          <AddForm label="New brand name" placeholder="e.g. New Tiles" onAdd={addBrand} />
          {brands.map((b) => (
            <BrandEditor key={b.folder} brand={b} notify={notify} onChanged={onChanged} />
          ))}
        </div>
      </section>
    </div>
  );
}
