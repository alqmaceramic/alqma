"use client";

import { useMemo, useRef, useState } from "react";
import type { AdminCutout, AdminProduct, AdminTemplate } from "@/lib/admin/store";
import { parseTileSize } from "@/lib/tile-pattern";
import CutoutScene from "@/components/CutoutScene";
import { deleteImage, templateAction, uploadImage } from "./api";
import { Badge, Btn, Card, Input } from "./ui";

type Notify = (msg: string, tone?: "ok" | "err") => void;

/**
 * Editor de ESCENAS FOTOGRÁFICAS del visualizador (pestaña Visualizer).
 *
 * Flujo: sube una foto de un ambiente real con las zonas de azulejo BORRADAS a
 * transparencia (PNG) → arrastra la línea suelo/pared y ajusta la inclinación
 * del suelo y la escala del azulejo hasta que asome perfecto por los huecos.
 * La vista previa usa EXACTAMENTE el mismo renderizador que el sitio (WYSIWYG).
 */

function Slider({
  label,
  value,
  min,
  max,
  step,
  fmt,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  fmt: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block text-xs text-charcoal">
      {label}: <strong>{fmt(value)}</strong>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-terracotta"
      />
    </label>
  );
}

function TemplateCard({
  template,
  previewTiles,
  notify,
  onChanged,
}: {
  template: AdminTemplate;
  previewTiles: AdminProduct[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [cutout, setCutout] = useState<AdminCutout>(template.cutout);
  const [active, setActive] = useState(template.active);
  const [title, setTitle] = useState(
    typeof template.title === "string"
      ? template.title
      : (template.title?.en ?? template.folder),
  );
  const [floorId, setFloorId] = useState(previewTiles[0]?.id ?? "");
  const [wallId, setWallId] = useState(previewTiles[1]?.id ?? previewTiles[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  // Arrastre de la línea de suelo (vertical, en % de la foto).
  const dragging = useRef(false);

  const titleBase =
    typeof template.title === "string"
      ? template.title
      : (template.title?.en ?? template.folder);
  const dirty =
    JSON.stringify(cutout) !== JSON.stringify(template.cutout) ||
    active !== template.active ||
    title !== titleBase;

  const tileOf = (id: string) => {
    const p = previewTiles.find((t) => t.id === id) ?? previewTiles[0];
    return p?.image ? { image: p.image, size: p.size } : null;
  };
  const patch = (p: Partial<AdminCutout>) => setCutout((c) => ({ ...c, ...p }));

  const onLinePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    patch({ floorLine: Math.min(98, Math.max(5, Math.round(y * 10) / 10)) });
  };

  const save = async () => {
    setBusy(true);
    try {
      await templateAction({
        action: "save",
        folder: template.folder,
        data: { title: { en: title }, active, cutout },
      });
      notify(`Scene “${template.folder}” saved.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  const uploadPhoto = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      if (template.photo) await deleteImage(template.photo);
      await uploadImage({
        file: files[0],
        relDir: `visualizer-templates/${template.folder}`,
      });
      notify("Photo uploaded.", "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeTemplate = async () => {
    if (!window.confirm(`Delete scene “${template.folder}”?`)) return;
    setBusy(true);
    try {
      await templateAction({ action: "delete", folder: template.folder });
      notify(`Scene “${template.folder}” deleted.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="font-semibold text-charcoal">{template.folder}</p>
          {template.photo ? (
            <Badge tone="ok">photo ready</Badge>
          ) : (
            <Badge tone="warn">no photo yet</Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <label className="flex select-none items-center gap-2 rounded-full border border-stone bg-ivory px-3 py-1.5 text-xs text-charcoal">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-3.5 w-3.5 accent-charcoal"
            />
            Visible on site
          </label>
          <label className="cursor-pointer">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/webp,image/*"
              className="hidden"
              onChange={(e) => uploadPhoto(e.target.files)}
            />
            <span className="inline-flex items-center rounded-full bg-charcoal px-4 py-1.5 text-xs font-medium text-ivory transition-colors hover:bg-terracotta">
              {template.photo ? "Replace photo" : "+ Upload photo (PNG)"}
            </span>
          </label>
          <Btn small variant="ghost" onClick={removeTemplate} disabled={busy}>
            Delete
          </Btn>
        </div>
      </div>

      {/* Título (EN — pide traducción ES/AR cuando quieras) */}
      <div className="mt-3 max-w-sm">
        <span className="mb-1 block text-xs font-medium uppercase tracking-[0.14em] text-graphite">
          Title (EN)
        </span>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      {template.photo ? (
        <>
          {/* Lienzo WYSIWYG: la MISMA escena que ve el visitante + la línea de
              suelo arrastrable. Con margen y sin recorte alrededor. */}
          <div className="mt-3 rounded-2xl border border-stone/70 bg-sand/40 p-4 md:p-6">
            <CutoutScene
              photo={template.photo}
              cutout={cutout}
              floor={cutout.hasFloor ? tileOf(floorId) : null}
              wall={cutout.hasWall ? tileOf(wallId) : null}
            >
              {/* Overlay de edición: línea suelo/pared arrastrable */}
              <div
                className="absolute inset-0 touch-none"
                onPointerMove={onLinePointer}
                onPointerUp={() => (dragging.current = false)}
                onPointerLeave={() => (dragging.current = false)}
              >
                <div
                  className="absolute inset-x-0 flex -translate-y-1/2 items-center"
                  style={{ top: `${cutout.floorLine}%` }}
                >
                  <div className="h-0.5 w-full bg-terracotta/90 shadow" />
                </div>
                <button
                  type="button"
                  aria-label="Drag the floor line"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    dragging.current = true;
                  }}
                  onPointerMove={(e) => {
                    if (!dragging.current) return;
                    const overlay = e.currentTarget.parentElement;
                    if (!overlay) return;
                    const rect = overlay.getBoundingClientRect();
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    patch({
                      floorLine: Math.min(98, Math.max(5, Math.round(y * 10) / 10)),
                    });
                  }}
                  onPointerUp={() => (dragging.current = false)}
                  className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 cursor-ns-resize rounded-full border-2 border-ivory bg-terracotta px-3 py-1 text-[11px] font-semibold text-ivory shadow active:scale-95"
                  style={{ top: `${cutout.floorLine}%` }}
                >
                  ↕ floor line
                </button>
              </div>
            </CutoutScene>
            <p className="mt-2 text-[11px] leading-relaxed text-graphite/80">
              The tile shows through the <strong>transparent</strong> areas of
              your photo. Drag the <span className="text-terracotta">floor line</span>{" "}
              so the wall tile fills holes above it and the floor tile fills holes
              below. Preview tiles are only for editing — visitors see the tile
              they picked.
            </p>
          </div>

          {/* Controles */}
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {/* Suelo */}
            <div className="rounded-xl border border-stone/70 bg-ivory p-3.5">
              <label className="mb-2 flex select-none items-center justify-between gap-2 text-xs font-medium uppercase tracking-[0.14em] text-graphite">
                Floor
                <span className="flex items-center gap-1.5 normal-case tracking-normal">
                  <input
                    type="checkbox"
                    checked={cutout.hasFloor}
                    onChange={(e) => patch({ hasFloor: e.target.checked })}
                    className="h-3.5 w-3.5 accent-charcoal"
                  />
                  has floor holes
                </span>
              </label>
              <select
                value={floorId}
                onChange={(e) => setFloorId(e.target.value)}
                disabled={!cutout.hasFloor}
                className="mb-2 w-full rounded-lg border border-stone bg-ivory px-3 py-2 text-sm text-charcoal outline-none focus:border-charcoal disabled:opacity-50"
              >
                {previewTiles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} · {t.size}
                  </option>
                ))}
              </select>
              <Slider
                label="Floor perspective"
                value={cutout.floorTilt}
                min={0}
                max={85}
                step={1}
                fmt={(v) => `${Math.round(v)}°`}
                onChange={(v) => patch({ floorTilt: v })}
              />
              <div className="mt-2">
                <Slider
                  label="Floor tile ratio (px/cm)"
                  value={cutout.floorScale}
                  min={0.4}
                  max={4}
                  step={0.05}
                  fmt={(v) => v.toFixed(2)}
                  onChange={(v) => patch({ floorScale: v })}
                />
              </div>
              <label className="mt-2.5 flex select-none items-center gap-2 text-xs text-charcoal">
                <input
                  type="checkbox"
                  checked={cutout.floorLandscape}
                  onChange={(e) => patch({ floorLandscape: e.target.checked })}
                  className="h-3.5 w-3.5 accent-charcoal"
                />
                Floor tile laid horizontally
              </label>
            </div>

            {/* Pared */}
            <div className="rounded-xl border border-stone/70 bg-ivory p-3.5">
              <label className="mb-2 flex select-none items-center justify-between gap-2 text-xs font-medium uppercase tracking-[0.14em] text-graphite">
                Wall
                <span className="flex items-center gap-1.5 normal-case tracking-normal">
                  <input
                    type="checkbox"
                    checked={cutout.hasWall}
                    onChange={(e) => patch({ hasWall: e.target.checked })}
                    className="h-3.5 w-3.5 accent-charcoal"
                  />
                  has wall holes
                </span>
              </label>
              <select
                value={wallId}
                onChange={(e) => setWallId(e.target.value)}
                disabled={!cutout.hasWall}
                className="mb-2 w-full rounded-lg border border-stone bg-ivory px-3 py-2 text-sm text-charcoal outline-none focus:border-charcoal disabled:opacity-50"
              >
                {previewTiles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} · {t.size}
                  </option>
                ))}
              </select>
              <Slider
                label="Floor line (wall / floor split)"
                value={cutout.floorLine}
                min={5}
                max={98}
                step={0.5}
                fmt={(v) => `${Math.round(v)}%`}
                onChange={(v) => patch({ floorLine: v })}
              />
              <div className="mt-2">
                <Slider
                  label="Wall tile ratio (px/cm)"
                  value={cutout.wallScale}
                  min={0.4}
                  max={4}
                  step={0.05}
                  fmt={(v) => v.toFixed(2)}
                  onChange={(v) => patch({ wallScale: v })}
                />
              </div>
              <label className="mt-2.5 flex select-none items-center gap-2 text-xs text-charcoal">
                <input
                  type="checkbox"
                  checked={cutout.wallLandscape}
                  onChange={(e) => patch({ wallLandscape: e.target.checked })}
                  className="h-3.5 w-3.5 accent-charcoal"
                />
                Wall tile laid horizontally
              </label>
            </div>
          </div>
        </>
      ) : (
        <div className="mt-3 rounded-2xl border border-dashed border-stone bg-ivory p-6 text-center text-sm text-graphite">
          Upload a photo of a real room with the tile areas erased to{" "}
          <strong>transparency</strong> (a PNG with holes). The chosen tile will
          show through those holes.
        </div>
      )}

      <div className="mt-4 flex justify-end">
        <Btn small onClick={save} disabled={busy || !dirty}>
          {busy ? "Saving…" : "Save scene"}
        </Btn>
      </div>
    </Card>
  );
}

export default function TemplatesEditor({
  templates,
  products,
  notify,
  onChanged,
}: {
  templates: AdminTemplate[];
  products: AdminProduct[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);

  // Azulejos utilizables como muestra (formato parseable + imagen).
  const previewTiles = useMemo(
    () => products.filter((p) => p.image && parseTileSize(p.size) !== null),
    [products],
  );

  const create = async () => {
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    try {
      await templateAction({ action: "create", name });
      notify(`Scene “${name}” created — now upload its photo.`, "ok");
      setNewName("");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Photo scenes
        </h2>
        <p className="text-sm text-graphite">
          Turn a <strong>real room photo</strong> into an interactive scene.
          Erase the tile areas of your photo to <strong>transparency</strong>{" "}
          (export a PNG with holes), upload it, then drag the{" "}
          <strong>floor line</strong> and tune the floor tilt &amp; tile ratio.
          The tile the visitor picks shows through the holes, with the photo’s
          real fixtures, lighting and shadows on top. Scenes appear as rooms in
          the “See it in a room” viewer.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone/70 bg-ivory p-4 shadow-soft">
        <div className="min-w-[220px] flex-1">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-graphite">
            New scene name
          </span>
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Modern bathroom"
          />
        </div>
        <Btn onClick={create} disabled={busy || !newName.trim()}>
          {busy ? "Working…" : "+ Add scene"}
        </Btn>
      </div>

      {templates.map((t) => (
        <TemplateCard
          key={t.folder}
          template={t}
          previewTiles={previewTiles}
          notify={notify}
          onChanged={onChanged}
        />
      ))}
    </div>
  );
}
