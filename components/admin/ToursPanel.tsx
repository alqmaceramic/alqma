"use client";

import { useRef, useState } from "react";
import type { AdminRoom } from "@/lib/admin/store";
import { deleteImage, setRoomTour, uploadImage } from "./api";
import { Badge, Btn, Card, Thumb } from "./ui";

type Notify = (msg: string, tone?: "ok" | "err") => void;

/** Extrae el src del iframe pegado, o la URL directa (solo para previsualizar). */
function tourSrc(embed: string): string | null {
  if (!embed) return null;
  const m = embed.match(/src\s*=\s*["']([^"']+)["']/i);
  const url = m ? m[1] : embed.trim();
  return /^https?:\/\//i.test(url) ? url : null;
}

function TourRow({
  room,
  notify,
  onChanged,
}: {
  room: AdminRoom;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [enabled, setEnabled] = useState(room.tour3d?.enabled ?? false);
  const [embed, setEmbed] = useState(room.tour3d?.embed ?? "");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const src = tourSrc(embed);
  const hasPanos = room.panoramas.length > 0;
  const hasTour = hasPanos || (Boolean(src) && enabled);
  const dirty =
    enabled !== (room.tour3d?.enabled ?? false) ||
    embed.trim() !== (room.tour3d?.embed ?? "");

  const save = async () => {
    setBusy(true);
    try {
      await setRoomTour({ folder: room.folder, enabled, embed });
      notify(
        embed.trim()
          ? `3D tour saved for “${room.folder}”.`
          : `3D tour removed from “${room.folder}”.`,
        "ok",
      );
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  const uploadPanos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadImage({
          file,
          relDir: `room-photos/${room.folder}/pano`,
        });
      }
      notify(
        `${files.length} panorama${files.length > 1 ? "s" : ""} uploaded to “${room.folder}”.`,
        "ok",
      );
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removePano = async (url: string) => {
    try {
      await deleteImage(url);
      notify("Panorama removed.", "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    }
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {room.images[0] ? (
            <Thumb src={room.images[0]} alt={room.folder} size={48} />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-stone bg-ivory text-graphite">
              —
            </div>
          )}
          <div>
            <p className="font-semibold text-charcoal">{room.folder}</p>
            {hasTour ? (
              <a
                href={`/3d/${room.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-graphite underline-offset-2 hover:text-charcoal hover:underline"
              >
                preview /3d/{room.slug} →
              </a>
            ) : (
              <p className="text-xs text-graphite/70">no tour yet</p>
            )}
          </div>
        </div>
        {hasPanos && <Badge tone="ok">own 360° viewer active</Badge>}
      </div>

      {/* ── Visor propio: panorámicas 360º ─────────────────────────────── */}
      <div className="mt-4 rounded-xl border border-stone/70 bg-ivory p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-graphite">
            Own 360° panoramas (recommended)
          </p>
          <label className="cursor-pointer">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => uploadPanos(e.target.files)}
            />
            <span className="inline-flex items-center rounded-full bg-charcoal px-4 py-1.5 text-xs font-medium text-ivory transition-colors hover:bg-terracotta">
              {uploading ? "Uploading…" : "+ Upload panorama"}
            </span>
          </label>
        </div>
        <p className="mb-3 text-xs text-graphite/80">
          Upload <strong>equirectangular 360° photos</strong> (2:1, e.g.
          8192×4096 — most 360° cameras and phone pano apps export this). They
          play in the site’s <strong>own branded viewer</strong> — no external
          service. With panoramas present, the Panoee embed below is ignored.
        </p>
        {hasPanos ? (
          <div className="flex flex-wrap gap-2">
            {room.panoramas.map((p) => (
              <div key={p} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={encodeURI(p)}
                  alt=""
                  className="h-16 w-32 rounded-lg border border-stone object-cover"
                />
                <button
                  type="button"
                  onClick={() => removePano(p)}
                  title="Remove panorama"
                  className="absolute -right-1.5 -top-1.5 hidden h-6 w-6 items-center justify-center rounded-full bg-charcoal text-xs text-ivory shadow group-hover:flex"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-graphite/60">No panoramas yet.</p>
        )}
      </div>

      {/* ── Respaldo: embed de Panoee ──────────────────────────────────── */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <label className="block text-xs font-medium uppercase tracking-[0.14em] text-graphite">
            Panoee embed code (fallback)
          </label>
          <label className="flex select-none items-center gap-2 text-xs text-charcoal">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-3.5 w-3.5 accent-charcoal"
            />
            Use Panoee embed
          </label>
        </div>
        <textarea
          value={embed}
          onChange={(e) => setEmbed(e.target.value)}
          rows={3}
          placeholder='Paste the <iframe …src="https://tour.panoee.net/…"></iframe> from Panoee — or just the tour URL'
          className="w-full rounded-xl border border-stone bg-ivory px-3.5 py-2.5 font-mono text-xs text-charcoal outline-none transition-colors focus:border-charcoal"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {src ? (
            <Badge tone="ok">✓ tour link detected</Badge>
          ) : embed.trim() ? (
            <Badge tone="warn">⚠ no valid tour URL found in the code</Badge>
          ) : null}
          {enabled && !src && (
            <Badge tone="warn">button won’t show without a valid tour</Badge>
          )}
          {hasPanos && (enabled || !!embed.trim()) && (
            <Badge tone="warn">own panoramas take priority over the embed</Badge>
          )}
          <div className="ml-auto">
            <Btn small onClick={save} disabled={busy || !dirty}>
              {busy ? "Saving…" : "Save"}
            </Btn>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function ToursPanel({
  rooms,
  notify,
  onChanged,
}: {
  rooms: AdminRoom[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          3D tours
        </h2>
        <p className="text-sm text-graphite">
          Two ways to add a 360° tour to a room. <strong>Best:</strong> upload
          your own equirectangular panoramas — they play in the site’s built-in
          branded viewer (drag, zoom, gyroscope, no external service).{" "}
          <strong>Fallback:</strong> paste a <strong>Panoee</strong> embed. A
          small <strong>3D</strong> button then appears on that room in the
          gallery and opens <strong>/3d/&lt;room&gt;</strong>. After saving, hit{" "}
          <strong>Publish to GitHub</strong> to go live.
        </p>
      </div>

      {rooms.length === 0 ? (
        <p className="text-sm text-graphite/80">
          No rooms yet — add rooms in the “Gallery (rooms)” tab first.
        </p>
      ) : (
        rooms.map((room) => (
          <TourRow
            key={room.folder}
            room={room}
            notify={notify}
            onChanged={onChanged}
          />
        ))
      )}
    </div>
  );
}
