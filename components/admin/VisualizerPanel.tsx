"use client";

import { useState } from "react";
import type {
  AdminProduct,
  AdminTemplate,
  VisualizerRooms,
} from "@/lib/admin/store";
import { setVisualizerRooms } from "./api";
import { Btn, Card } from "./ui";
import TemplatesEditor from "./TemplatesEditor";

type Notify = (msg: string, tone?: "ok" | "err") => void;

const ROOMS: { key: keyof VisualizerRooms; label: string; hint: string }[] = [
  {
    key: "bathroom",
    label: "Bathroom",
    hint: "Interactive: visitors can add a vanity, toilet and shower from the catalogue.",
  },
  {
    key: "living",
    label: "Living room",
    hint: "Simple scene with furniture silhouettes.",
  },
  {
    key: "kitchen",
    label: "Kitchen",
    hint: "Simple scene with furniture silhouettes.",
  },
];

/**
 * Pestaña "Visualizer" — controla qué presets de estancia ofrece el
 * visualizador de ambientes ("See it in a room" en la ficha de producto).
 */
export default function VisualizerPanel({
  rooms,
  templates,
  products,
  notify,
  onChanged,
}: {
  rooms: VisualizerRooms;
  templates: AdminTemplate[];
  products: AdminProduct[];
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [draft, setDraft] = useState<VisualizerRooms>(rooms);
  const [busy, setBusy] = useState(false);
  const dirty =
    draft.enabled !== rooms.enabled ||
    draft.bathroom !== rooms.bathroom ||
    draft.living !== rooms.living ||
    draft.kitchen !== rooms.kitchen;
  const noneActive = !draft.bathroom && !draft.living && !draft.kitchen;

  const save = async () => {
    setBusy(true);
    try {
      await setVisualizerRooms(draft);
      notify("Visualizer rooms saved.", "ok");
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
          Room visualizer
        </h2>
        <p className="text-sm text-graphite">
          Every tile in the catalogue has a <strong>“See it in a room”</strong>{" "}
          button that shows it applied to the floor/walls of a 3D room. Choose
          which room presets are offered. The <strong>bathroom</strong> is the
          interactive one: it has <strong>+ slots</strong> for a vanity &amp;
          mirror, a toilet and a shower that visitors fill with real products
          from the catalogue (types <em>Muebles de baño</em> and{" "}
          <em>Grifería</em> — add products there and they appear in the
          pickers automatically).
        </p>
      </div>

      {/* ── Interruptor maestro: mostrar u ocultar TODO el visualizador ──── */}
      <Card>
        <label className="flex cursor-pointer items-start justify-between gap-4">
          <span>
            <span className="block font-medium text-charcoal">
              Show the room visualizer on the site
            </span>
            <span className="mt-0.5 block text-xs text-graphite">
              Master switch. When off, the <strong>“See it in a room”</strong>{" "}
              button is removed from every product and the floating button on the
              catalogue disappears — nothing below has any effect until it&apos;s
              back on.
            </span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={draft.enabled}
            onClick={() => setDraft((d) => ({ ...d, enabled: !d.enabled }))}
            className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
              draft.enabled ? "bg-charcoal" : "bg-stone"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-ivory shadow transition-all ${
                draft.enabled ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </label>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone/50 pt-3">
          <p className="text-xs text-graphite/80">
            {!draft.enabled
              ? "The room visualizer is hidden from the whole site."
              : "Changes apply to the site after saving."}
          </p>
          <Btn small onClick={save} disabled={busy || !dirty}>
            {busy ? "Saving…" : "Save"}
          </Btn>
        </div>
      </Card>

      {/* El resto solo importa cuando el visualizador está activo. */}
      {draft.enabled && (
        <>
          <Card>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-graphite">
              Room presets offered
            </p>
            <div className="space-y-3">
              {ROOMS.map((r) => (
                <label
                  key={r.key}
                  className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-stone/60 bg-ivory px-4 py-3 transition-colors hover:border-charcoal/40"
                >
                  <span>
                    <span className="block font-medium text-charcoal">
                      {r.label}
                      {r.key === "bathroom" && (
                        <span className="ms-2 rounded-full bg-terracotta/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-terracotta">
                          interactive
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs text-graphite">
                      {r.hint}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={draft[r.key]}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, [r.key]: e.target.checked }))
                    }
                    className="mt-1 h-4 w-4 accent-charcoal"
                  />
                </label>
              ))}
            </div>
            {noneActive && (
              <p className="mt-3 text-xs text-terracotta/90">
                ⚠ With every room preset hidden, only photo scenes (if any) will
                show. If there are none either, the button disappears.
              </p>
            )}
          </Card>

          {/* ── Escenas fotográficas (foto con huecos + azulejo debajo) ──── */}
          <div className="pt-2">
            <TemplatesEditor
              templates={templates}
              products={products}
              notify={notify}
              onChanged={onChanged}
            />
          </div>
        </>
      )}
    </div>
  );
}
