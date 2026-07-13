"use client";

import { useState } from "react";
import { THEMES, swatch } from "@/lib/themes";
import { setTheme } from "./api";

type Notify = (msg: string, tone?: "ok" | "err") => void;

export default function ThemePanel({
  activeTheme,
  notify,
  onChanged,
}: {
  activeTheme: string;
  notify: Notify;
  onChanged: () => Promise<void> | void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const apply = async (id: string) => {
    setBusy(id);
    try {
      await setTheme(id);
      notify(`Theme “${id}” applied to the whole site.`, "ok");
      await onChanged();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
          Seasonal theme
        </h2>
        <p className="text-sm text-graphite">
          Change the colour scheme of the <strong>whole site</strong>. Pick a
          season; <strong>Original</strong> keeps the current palette. After
          choosing, hit <strong>Publish to GitHub</strong> to make it live.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {THEMES.map((t) => {
          const v = t.vars;
          const isActive = t.id === activeTheme;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => apply(t.id)}
              disabled={busy !== null}
              className={`group overflow-hidden rounded-2xl border-2 text-left shadow-soft transition-all disabled:opacity-60 ${
                isActive
                  ? "border-charcoal"
                  : "border-stone/70 hover:border-charcoal"
              }`}
            >
              {/* Mini preview con la paleta del tema */}
              <div className="p-4" style={{ background: swatch(v.ivory) }}>
                <div
                  className="rounded-xl p-4"
                  style={{ background: swatch(v.sand) }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ background: swatch(v.terracotta) }}
                    />
                    <span
                      className="text-sm font-semibold"
                      style={{ color: swatch(v.charcoal) }}
                    >
                      Aa
                    </span>
                    <span
                      className="text-xs"
                      style={{ color: swatch(v.graphite) }}
                    >
                      sample
                    </span>
                  </div>
                  <div
                    className="mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium"
                    style={{ background: swatch(v.charcoal), color: swatch(v.ivory) }}
                  >
                    Button
                  </div>
                </div>
                {/* Franja de muestras */}
                <div className="mt-3 flex gap-1.5">
                  {[v.ivory, v.sand, v.stone, v.clay, v.terracotta, v.charcoal].map(
                    (c, i) => (
                      <span
                        key={i}
                        className="h-4 flex-1 rounded-sm ring-1 ring-black/5"
                        style={{ background: swatch(c) }}
                      />
                    ),
                  )}
                </div>
              </div>
              {/* Pie */}
              <div className="flex items-center justify-between bg-ivory px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-charcoal">{t.label}</p>
                  <p className="text-xs text-graphite">{t.note}</p>
                </div>
                {isActive ? (
                  <span className="rounded-full bg-charcoal px-3 py-1 text-xs font-medium text-ivory">
                    ● Active
                  </span>
                ) : (
                  <span className="rounded-full border border-stone px-3 py-1 text-xs font-medium text-graphite group-hover:border-charcoal group-hover:text-charcoal">
                    {busy === t.id ? "…" : "Use"}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
