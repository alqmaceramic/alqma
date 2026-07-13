"use client";

import { useMemo, useState } from "react";
import type { AdminProduct, AdminRoom, ImageCrop } from "@/lib/admin/store";
import { saveRoom, uploadImage, deleteImage, roomAction } from "./api";
import { generateRoomCopy } from "@/lib/admin/autodescribe";
import { cropToStyle } from "@/data/catalog";
import {
  Badge,
  Btn,
  Card,
  cleanLoc,
  LocalizedField,
  normalizeLoc,
  Thumb,
  UploadButton,
} from "./ui";

type Tile = { brand: string; product: string; size: string };
type Notify = (msg: string, tone?: "ok" | "err") => void;

/** Editable card for one room: photos + localized text + linked materials. */
export default function RoomCardEditor({
  room,
  products,
  categoryOptions,
  notify,
  onChanged,
}: {
  room: AdminRoom;
  products: AdminProduct[];
  categoryOptions: string[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [title, setTitle] = useState(normalizeLoc(room.title));
  const [description, setDescription] = useState(normalizeLoc(room.description));
  const [categories, setCategories] = useState<string[]>(room.categories ?? []);
  const [tiles, setTiles] = useState<Tile[]>(
    room.usedTiles.map((t) => ({ brand: t.brand, product: t.product, size: t.size })),
  );
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [autoSeed, setAutoSeed] = useState(0);

  // Encuadre/zoom por imagen (punto focal + zoom). Clave = nombre de archivo.
  const [imageSettings, setImageSettings] = useState<Record<string, ImageCrop>>(
    room.imageSettings ?? {},
  );
  const [editingImg, setEditingImg] = useState<string | null>(null);
  const baseName = (src: string) => decodeURIComponent(src.split("/").pop() ?? src);
  const cropOf = (src: string): ImageCrop =>
    imageSettings[baseName(src)] ?? { x: 50, y: 50, zoom: 1 };
  const setCrop = (src: string, patch: Partial<ImageCrop>) => {
    const name = baseName(src);
    setImageSettings((prev) => ({
      ...prev,
      [name]: { ...(prev[name] ?? { x: 50, y: 50, zoom: 1 }), ...patch },
    }));
  };

  // Genera título + descripción (EN/ES/AR) a partir de los materiales enlazados
  // y las etiquetas de categoría. Cada clic da una variación (re-tirar).
  const autoGenerate = () => {
    if (tiles.length === 0) {
      notify("Add at least one material first — that's what the text is built from.", "err");
      return;
    }
    const copy = generateRoomCopy({
      roomFolder: room.folder,
      tiles,
      categories,
      seed: autoSeed,
    });
    setTitle(copy.title);
    setDescription(copy.description);
    setAutoSeed((s) => s + 1);
    notify("Title & description generated — review, then Save room.", "ok");
  };

  const toggleCat = (c: string) =>
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const productOf = (t: Tile) =>
    products.find((p) => p.type === t.brand && p.name === t.product && p.size === t.size);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => `${p.name} ${p.type} ${p.size}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [query, products]);

  const addTile = (p: AdminProduct) => {
    const exists = tiles.some(
      (t) => t.brand === p.type && t.product === p.name && t.size === p.size,
    );
    if (!exists) setTiles((prev) => [...prev, { brand: p.type, product: p.name, size: p.size }]);
    setQuery("");
  };
  const removeTile = (i: number) => setTiles((prev) => prev.filter((_, x) => x !== i));

  const save = async () => {
    setSaving(true);
    try {
      await saveRoom({
        folder: room.folder,
        title: cleanLoc(title),
        description: cleanLoc(description),
        categories,
        imageSettings,
        usedTiles: tiles,
      });
      notify(`Room "${room.folder}" saved.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setSaving(false);
    }
  };

  const onDeleteRoom = () => {
    if (!window.confirm(`Delete room "${room.folder}" and all its photos?`)) return;
    (async () => {
      try {
        await roomAction({ action: "delete", folder: room.folder });
        notify(`Room "${room.folder}" deleted.`, "ok");
        await onChanged();
      } catch (e) {
        notify(String(e), "err");
      }
    })();
  };

  const onUpload = async (file: File) => {
    try {
      await uploadImage({ file, relDir: `room-photos/${room.folder}` });
      notify("Photo uploaded.", "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };
  const onDeletePhoto = async (url: string) => {
    try {
      await deleteImage(url);
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };

  const unmatchedCount = tiles.filter((t) => !productOf(t)).length;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-charcoal">{room.folder}</h3>
        <div className="flex items-center gap-2">
          {unmatchedCount > 0 && <Badge tone="warn">⚠ {unmatchedCount} not linked</Badge>}
          <UploadButton onFile={onUpload} label="Upload photo" />
          <Btn small variant="danger" onClick={onDeleteRoom}>
            Delete room
          </Btn>
        </div>
      </div>

      {/* Photos — each can be repositioned/zoomed for how it appears on the site */}
      <div className="mt-4 flex flex-wrap gap-4">
        {room.images.length === 0 && (
          <p className="text-sm text-graphite/80">No photos yet.</p>
        )}
        {room.images.map((src) => {
          const c = cropOf(src);
          const adjusted = c.x !== 50 || c.y !== 50 || c.zoom !== 1;
          return (
            <div key={src} className="flex flex-col items-center gap-1.5">
              <Thumb
                src={src}
                alt={room.folder}
                size={84}
                onDelete={() => onDeletePhoto(src)}
              />
              <button
                type="button"
                onClick={() => setEditingImg(editingImg === src ? null : src)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  editingImg === src
                    ? "border-charcoal bg-charcoal text-ivory"
                    : adjusted
                      ? "border-charcoal/50 text-charcoal hover:bg-sand"
                      : "border-stone text-graphite hover:border-charcoal hover:text-charcoal"
                }`}
              >
                ✎ Crop{adjusted ? " ✓" : ""}
              </button>
            </div>
          );
        })}
      </div>

      {editingImg && (
        <CropEditor
          src={editingImg}
          crop={cropOf(editingImg)}
          onChange={(patch) => setCrop(editingImg, patch)}
          onReset={() => setCrop(editingImg, { x: 50, y: 50, zoom: 1 })}
          onClose={() => setEditingImg(null)}
        />
      )}

      {/* Localized text */}
      <div className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-graphite">
            Title &amp; description
          </p>
          <Btn small variant="ghost" onClick={autoGenerate} disabled={tiles.length === 0}>
            ✨ Auto-generate{autoSeed > 0 ? " (re-roll)" : ""}
          </Btn>
        </div>
        <p className="mb-3 text-xs text-graphite/80">
          Builds a title and description in EN/ES/AR from the linked materials and
          category tags below. Click again for a different wording.
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          <LocalizedField label="Title (shown on the site)" value={title} onChange={setTitle} />
          <LocalizedField label="Description" value={description} onChange={setDescription} textarea />
        </div>
      </div>

      {/* Category tags */}
      <div className="mt-5">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-graphite">
          Categories (tags)
        </p>
        {categoryOptions.length === 0 ? (
          <p className="text-sm text-graphite/80">
            No categories yet — add them in the “Categories &amp; brands” tab.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((c) => {
              const on = categories.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCat(c)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    on
                      ? "border-charcoal bg-charcoal text-ivory"
                      : "border-stone bg-transparent text-graphite hover:border-charcoal hover:text-charcoal"
                  }`}
                >
                  {on ? "✓ " : ""}
                  {c}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Linked materials */}
      <div className="mt-6">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-graphite">
          Materials in this room
        </p>

        <div className="space-y-2">
          {tiles.length === 0 && (
            <p className="text-sm text-graphite/80">No materials linked yet.</p>
          )}
          {tiles.map((t, i) => {
            const p = productOf(t);
            return (
              <div
                key={`${t.brand}-${t.product}-${t.size}-${i}`}
                className="flex items-center gap-3 rounded-xl border border-stone/70 bg-sand/40 p-2.5"
              >
                {p?.image ? (
                  <Thumb src={p.image} alt={t.product} size={44} />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-terracotta/40 bg-terracotta/10 text-terracotta">
                    ?
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-charcoal">{t.product}</p>
                  <p className="truncate text-xs text-graphite">
                    {t.brand}
                    {t.size ? ` · ${t.size}` : ""}
                  </p>
                </div>
                {p ? <Badge tone="ok">linked</Badge> : <Badge tone="warn">not found</Badge>}
                <Btn variant="danger" small onClick={() => removeTile(i)}>
                  Remove
                </Btn>
              </div>
            );
          })}
        </div>

        {/* Add material by search */}
        <div className="relative mt-3">
          <input
            placeholder="Search a catalogue product to link…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-stone bg-ivory px-3.5 py-2.5 text-sm text-charcoal outline-none transition-colors focus:border-charcoal"
          />
          {matches.length > 0 && (
            <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-stone bg-ivory shadow-card">
              {matches.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addTile(p)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-sand"
                >
                  {p.image && <Thumb src={p.image} alt={p.name} size={36} />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-charcoal">
                      {p.name}
                    </span>
                    <span className="block truncate text-xs text-graphite">
                      {p.type}
                      {p.size ? ` · ${p.size}` : ""}
                    </span>
                  </span>
                  <span className="text-xs text-graphite">add +</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <Btn onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save room"}
        </Btn>
      </div>
    </Card>
  );
}

/**
 * Editor de encuadre de una foto: vista previa (con el MISMO cálculo que el
 * sitio → WYSIWYG) + sliders de posición horizontal/vertical y zoom. Los cambios
 * se guardan al pulsar "Save room".
 */
function CropEditor({
  src,
  crop,
  onChange,
  onReset,
  onClose,
}: {
  src: string;
  crop: ImageCrop;
  onChange: (patch: Partial<ImageCrop>) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  return (
    <div className="mt-4 rounded-2xl border border-stone/70 bg-sand/30 p-4">
      <div className="flex flex-col gap-5 sm:flex-row">
        {/* Vista previa en el mismo recorte que la tarjeta de la galería (4:3) */}
        <div className="aspect-[4/3] w-full max-w-xs shrink-0 overflow-hidden rounded-xl border border-stone bg-stone">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={encodeURI(src)}
            alt="preview"
            className="h-full w-full object-cover"
            style={cropToStyle(crop)}
          />
        </div>

        <div className="flex-1 space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-graphite">
            Position &amp; zoom
          </p>
          <Slider
            label="Horizontal"
            min={0}
            max={100}
            step={1}
            value={crop.x}
            onChange={(v) => onChange({ x: v })}
          />
          <Slider
            label="Vertical"
            min={0}
            max={100}
            step={1}
            value={crop.y}
            onChange={(v) => onChange({ y: v })}
          />
          <Slider
            label="Zoom"
            min={1}
            max={3}
            step={0.05}
            value={crop.zoom}
            onChange={(v) => onChange({ zoom: v })}
            format={(v) => `${v.toFixed(2)}×`}
          />
          <div className="flex items-center gap-2 pt-1">
            <Btn small variant="ghost" onClick={onReset}>
              Reset
            </Btn>
            <Btn small onClick={onClose}>
              Done
            </Btn>
          </div>
          <p className="text-xs text-graphite/80">
            Changes apply when you press <strong>Save room</strong> below.
          </p>
        </div>
      </div>
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  format,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-xs text-graphite">
        <span>{label}</span>
        <span className="font-medium text-charcoal">
          {format ? format(value) : `${Math.round(value)}%`}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-charcoal"
      />
    </label>
  );
}
