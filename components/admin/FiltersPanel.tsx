"use client";

import { useState } from "react";
import type {
  AdminFilterType,
  AdminFinish,
  AdminFilterRow,
  AdminCategory,
  OrphanCategoryTag,
} from "@/lib/admin/store";
import { filterAction, sectionAction, saveInfo } from "./api";
import { Badge, Btn, Card, Field, Input } from "./ui";

type Notify = (msg: string, tone?: "ok" | "err") => void;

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

function useRun(notify: Notify, onChanged: () => Promise<void> | void) {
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
  return { busy, run };
}

function TypeRow({
  t,
  notify,
  onChanged,
}: {
  t: AdminFilterType;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [name, setName] = useState(t.name);
  const [active, setActive] = useState(t.active);
  const [order, setOrder] = useState(String(t.order ?? 999));
  const { busy, run } = useRun(notify, onChanged);

  const save = () =>
    run(async () => {
      const target = name.trim() || t.name;
      if (target !== t.name) {
        await filterAction({ action: "renameType", oldName: t.name, newName: target });
      }
      await filterAction({ action: "setType", name: target, active, order: Number(order) || 999 });
      notify(`Type "${target}" saved.`, "ok");
    });

  const del = () => {
    const msg =
      t.count > 0
        ? `Delete type "${t.name}" AND its ${t.count} product(s)? This cannot be undone.`
        : `Delete empty type "${t.name}"?`;
    if (!window.confirm(msg)) return;
    run(async () => {
      await filterAction({ action: "deleteType", name: t.name });
      notify(`Type "${t.name}" deleted.`, "ok");
    });
  };

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone/70 bg-sand/30 p-4">
      <div className="min-w-[170px] flex-1">
        <Field label="Type name">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
      </div>
      <div className="w-24">
        <Field label="Order">
          <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
        </Field>
      </div>
      <div className="flex items-center gap-2 pb-0.5">
        <Badge>{t.count} products</Badge>
        <ActiveToggle active={active} onToggle={() => setActive((a) => !a)} />
        <Btn small variant="danger" onClick={del} disabled={busy}>
          Delete
        </Btn>
        <Btn small onClick={save} disabled={busy}>
          {busy ? "…" : "Save"}
        </Btn>
      </div>
    </div>
  );
}

function FinishRow({
  f,
  notify,
  onChanged,
}: {
  f: AdminFinish;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [name, setName] = useState(f.name);
  const [active, setActive] = useState(f.active);
  const [order, setOrder] = useState(String(f.order ?? 999));
  const { busy, run } = useRun(notify, onChanged);

  const save = () =>
    run(async () => {
      const target = name.trim() || f.name;
      if (target !== f.name) {
        await filterAction({ action: "renameFinish", oldName: f.name, newName: target });
      }
      await filterAction({ action: "setFinish", name: target, active, order: Number(order) || 999 });
      notify(`Finish "${target}" saved.`, "ok");
    });

  const del = () => {
    if (!window.confirm(`Delete finish "${f.name}" from the list?`)) return;
    run(async () => {
      await filterAction({ action: "deleteFinish", name: f.name });
      notify(`Finish "${f.name}" deleted.`, "ok");
    });
  };

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone/70 bg-sand/30 p-4">
      <div className="min-w-[170px] flex-1">
        <Field label="Finish name">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
      </div>
      <div className="w-20">
        <Field label="Order">
          <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
        </Field>
      </div>
      <div className="flex items-center gap-2 pb-0.5">
        <ActiveToggle active={active} onToggle={() => setActive((a) => !a)} />
        <Btn small variant="danger" onClick={del} disabled={busy}>
          Delete
        </Btn>
        <Btn small onClick={save} disabled={busy}>
          {busy ? "…" : "Save"}
        </Btn>
      </div>
    </div>
  );
}

/**
 * Etiqueta de categoría de la galería (carpeta en /catalog/categories). Editor
 * compacto: renombrar, orden, ocultar y eliminar. Es la MISMA categoría que en
 * la pestaña "Categories & brands" (una sola fuente de datos): renombrar u
 * ocultar aquí también afecta a las tarjetas de categoría de la portada.
 */
function CategoryTagRow({
  c,
  notify,
  onChanged,
}: {
  c: AdminCategory;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [name, setName] = useState(c.folder);
  const [active, setActive] = useState(c.active);
  const [order, setOrder] = useState(String(c.order ?? 999));
  const { busy, run } = useRun(notify, onChanged);

  const save = () =>
    run(async () => {
      const target = name.trim() || c.folder;
      if (target !== c.folder) {
        await sectionAction({ action: "renameCategory", oldName: c.folder, newName: target });
      }
      // saveInfo fusiona: solo toca active/order, conserva título y descripción.
      await saveInfo("categories", target, { active, order: Number(order) || 999 });
      notify(`Category "${target}" saved.`, "ok");
    });

  const del = () => {
    if (!window.confirm(`Delete category "${c.folder}"? It will also disappear from the homepage.`))
      return;
    run(async () => {
      await sectionAction({ action: "deleteCategory", folder: c.folder });
      notify(`Category "${c.folder}" deleted.`, "ok");
    });
  };

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone/70 bg-sand/30 p-4">
      <div className="min-w-[170px] flex-1">
        <Field label="Tag name">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
      </div>
      <div className="w-20">
        <Field label="Order">
          <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} />
        </Field>
      </div>
      <div className="flex items-center gap-2 pb-0.5">
        <Badge tone={c.roomCount > 0 ? undefined : "warn"}>
          {c.roomCount > 0 ? `${c.roomCount} room${c.roomCount === 1 ? "" : "s"}` : "0 rooms"}
        </Badge>
        <ActiveToggle active={active} onToggle={() => setActive((a) => !a)} />
        <Btn small variant="danger" onClick={del} disabled={busy}>
          Delete
        </Btn>
        <Btn small onClick={save} disabled={busy}>
          {busy ? "…" : "Save"}
        </Btn>
      </div>
      {c.roomCount === 0 && (
        <p className="w-full text-xs text-graphite">
          Not used by any room yet — it won&apos;t appear in the gallery filter
          until you tag a room with it in the <strong>Gallery (rooms)</strong> tab.
        </p>
      )}
    </div>
  );
}

/** Etiqueta huérfana: usada por ambientes pero sin carpeta de categoría. */
function OrphanTagRow({
  tag,
  notify,
  onChanged,
}: {
  tag: OrphanCategoryTag;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const { busy, run } = useRun(notify, onChanged);

  const makeCategory = () =>
    run(async () => {
      await sectionAction({ action: "createCategory", name: tag.name });
      notify(`"${tag.name}" is now a category you can edit.`, "ok");
    });

  const remove = () => {
    if (!window.confirm(`Remove the tag "${tag.name}" from all ${tag.roomCount} room(s)? It will disappear from the gallery filter.`))
      return;
    run(async () => {
      await sectionAction({ action: "removeCategoryTag", name: tag.name });
      notify(`Tag "${tag.name}" removed from the gallery.`, "ok");
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-terracotta/40 bg-terracotta/5 p-4">
      <span className="flex-1 text-sm font-medium text-charcoal">{tag.name}</span>
      <Badge tone="warn">no category folder</Badge>
      <Badge>{tag.roomCount} room{tag.roomCount === 1 ? "" : "s"}</Badge>
      <Btn small variant="ghost" onClick={makeCategory} disabled={busy}>
        Make it a category
      </Btn>
      <Btn small variant="danger" onClick={remove} disabled={busy}>
        Remove from gallery
      </Btn>
    </div>
  );
}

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
    <Card>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <Field label={label}>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} />
          </Field>
        </div>
        <Btn onClick={submit} disabled={busy || !name.trim()}>
          {busy ? "Working…" : "+ Add"}
        </Btn>
      </div>
    </Card>
  );
}

/** Reordenar/mostrar-ocultar las filas de filtro de una sección. */
function LayoutEditor({
  scope,
  title,
  rows,
  notify,
  onChanged,
}: {
  scope: "gallery" | "catalogue";
  title: string;
  rows: AdminFilterRow[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [items, setItems] = useState(rows.map((r) => ({ ...r })));
  const [busy, setBusy] = useState(false);

  const move = (i: number, dir: number) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
  };
  const toggle = (i: number) =>
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, active: !it.active } : it)));

  const save = async () => {
    setBusy(true);
    try {
      await filterAction({
        action: "setFilterLayout",
        scope,
        rows: items.map((it, idx) => ({ key: it.key, active: it.active, order: idx + 1 })),
      });
      notify(`${title} filters saved.`, "ok");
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
        <h3 className="text-base font-semibold text-charcoal">{title}</h3>
        <Btn small onClick={save} disabled={busy}>
          {busy ? "Saving…" : "Save order"}
        </Btn>
      </div>
      <div className="mt-3 space-y-2">
        {items.map((it, i) => (
          <div
            key={it.key}
            className="flex items-center gap-3 rounded-xl border border-stone/60 bg-ivory p-2.5"
          >
            <span className="flex flex-col leading-none">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label="Move up"
                className="px-1 text-charcoal disabled:opacity-25"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                aria-label="Move down"
                className="px-1 text-charcoal disabled:opacity-25"
              >
                ▼
              </button>
            </span>
            <span className="flex-1 text-sm font-medium text-charcoal">{it.label}</span>
            <ActiveToggle active={it.active} onToggle={() => toggle(i)} />
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function FiltersPanel({
  filterTypes,
  finishes,
  filterLayout,
  categories,
  orphanCategoryTags,
  notify,
  onChanged,
}: {
  filterTypes: AdminFilterType[];
  finishes: AdminFinish[];
  filterLayout: { gallery: AdminFilterRow[]; catalogue: AdminFilterRow[] };
  categories: AdminCategory[];
  orphanCategoryTags: OrphanCategoryTag[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const addType = async (name: string) => {
    try {
      await filterAction({ action: "createType", name });
      notify(`Type "${name}" created.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };
  const addFinish = async (name: string) => {
    try {
      await filterAction({ action: "addFinish", name });
      notify(`Finish "${name}" added.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };
  const addCategory = async (name: string) => {
    try {
      await sectionAction({ action: "createCategory", name });
      notify(`Category "${name}" created.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Filter rows (show &amp; order)
        </h2>
        <p className="mb-4 text-sm text-graphite">
          Choose which filters appear on each page and use the arrows to reorder
          them. Hidden filters won&apos;t show on the site.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <LayoutEditor
            scope="gallery"
            title="Gallery"
            rows={filterLayout.gallery}
            notify={notify}
            onChanged={onChanged}
          />
          <LayoutEditor
            scope="catalogue"
            title="Catalogue"
            rows={filterLayout.catalogue}
            notify={notify}
            onChanged={onChanged}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Catalogue types
        </h2>
        <p className="mb-4 text-sm text-graphite">
          The catalogue&apos;s main “Type” filter. Hide one to drop it from the
          filter, reorder, rename, or delete empty/unused ones. Deleting a type
          removes its products too.
        </p>
        <AddForm label="New type name" placeholder="e.g. Mosaics" onAdd={addType} />
        <div className="mt-4 space-y-3">
          {filterTypes.map((t) => (
            <TypeRow key={t.name} t={t} notify={notify} onChanged={onChanged} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Gallery category tags
        </h2>
        <p className="mb-4 text-sm text-graphite">
          The tags in the gallery&apos;s “Category” filter (Pavements, Bathrooms,
          Kitchens…). Rename, reorder, hide, or delete them here. Tag a room with
          a category in the <strong>Gallery (rooms)</strong> tab. These are the
          same categories shown on the homepage — renaming or hiding one also
          changes it there.
        </p>
        <AddForm label="New category tag" placeholder="e.g. Outdoor & terraces" onAdd={addCategory} />
        <div className="mt-4 space-y-3">
          {categories.map((c) => (
            <CategoryTagRow key={c.folder} c={c} notify={notify} onChanged={onChanged} />
          ))}
        </div>

        {orphanCategoryTags.length > 0 && (
          <div className="mt-6">
            <h3 className="mb-1 text-sm font-semibold text-charcoal">
              Tags without a category
            </h3>
            <p className="mb-3 text-sm text-graphite">
              These tags show in the gallery filter but have no category folder
              (usually left over after deleting a category). Turn one into a real
              category to edit it, or remove it from the gallery.
            </p>
            <div className="space-y-3">
              {orphanCategoryTags.map((tag) => (
                <OrphanTagRow key={tag.name} tag={tag} notify={notify} onChanged={onChanged} />
              ))}
            </div>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Finishes
        </h2>
        <p className="mb-4 text-sm text-graphite">
          The options for the catalogue&apos;s “Finish” filter (Marble, Stone,
          Cement…). Hide one to drop it from the filter, or rename/delete it.
          Assign a finish to a product in the <strong>Catalogue</strong> tab.
        </p>
        <AddForm label="New finish name" placeholder="e.g. Terrazzo" onAdd={addFinish} />
        <div className="mt-4 space-y-3">
          {finishes.map((f) => (
            <FinishRow key={f.name} f={f} notify={notify} onChanged={onChanged} />
          ))}
        </div>
      </section>
    </div>
  );
}
