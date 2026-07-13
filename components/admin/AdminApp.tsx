"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminState } from "@/lib/admin/store";
import { getState, publish, roomAction } from "./api";
import { Btn, Input } from "./ui";
import RoomCardEditor from "./RoomsPanel";
import MetaPanel from "./MetaPanel";
import PagePanel from "./PagePanel";

// El sitio es ahora la one-page de Alqma: el panel edita sus textos ("Page
// content") más las carpetas que la alimentan (fotos de ambientes y marcas).
// Las pestañas del antiguo catálogo (tours, visualizer, stock, filters, theme)
// se retiraron de la UI; sus componentes siguen en el repo por si vuelven.
type Tab = "page" | "rooms" | "meta";
type Toast = { msg: string; tone: "ok" | "err" } | null;

const TABS: { id: Tab; label: string }[] = [
  { id: "page", label: "Page content" },
  { id: "rooms", label: "Room photos" },
  { id: "meta", label: "Brands" },
];

export default function AdminApp() {
  const [state, setState] = useState<AdminState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("page");
  const [toast, setToast] = useState<Toast>(null);
  const [busy, setBusy] = useState(false);
  const [newRoom, setNewRoom] = useState("");

  const load = useCallback(async () => {
    try {
      setState(await getState());
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const notify = useCallback((msg: string, tone: "ok" | "err" = "ok") => {
    setToast({ msg, tone });
    window.clearTimeout((notify as unknown as { _t?: number })._t);
    (notify as unknown as { _t?: number })._t = window.setTimeout(
      () => setToast(null),
      4000,
    );
  }, []);

  const doPublish = async (mode: "regenerate" | "publish") => {
    setBusy(true);
    try {
      const r = await publish(mode);
      notify(
        mode === "publish"
          ? `Published to GitHub. ${r.output?.slice(0, 80) ?? ""}`
          : "Site updated.",
        "ok",
      );
      await load();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  const addRoom = async () => {
    const name = newRoom.trim();
    if (!name) return;
    setBusy(true);
    try {
      await roomAction({ action: "create", name });
      notify(`Room "${name}" created.`, "ok");
      setNewRoom("");
      await load();
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div dir="ltr" lang="en" className="min-h-screen bg-sand/40">
      {/* Barra superior */}
      <header className="sticky top-0 z-20 border-b border-stone/60 bg-ivory/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-baseline gap-3">
            <span className="text-lg font-semibold tracking-tightest text-charcoal">
              Alqma · content panel
            </span>
            <a href="/" className="text-sm text-graphite transition-colors hover:text-charcoal">
              view site →
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Btn variant="ghost" small onClick={() => doPublish("regenerate")} disabled={busy}>
              Refresh site
            </Btn>
            <Btn onClick={() => doPublish("publish")} disabled={busy}>
              {busy ? "Working…" : "Publish to GitHub"}
            </Btn>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl gap-1 px-6">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`-mb-px border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                tab === t.id
                  ? "border-charcoal text-charcoal"
                  : "border-transparent text-graphite hover:text-charcoal"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div
            className={`rounded-full px-5 py-2.5 text-sm font-medium shadow-card ${
              toast.tone === "ok"
                ? "bg-charcoal text-ivory"
                : "bg-terracotta text-ivory"
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-6 py-8">
        {error && (
          <div className="rounded-2xl border border-terracotta/40 bg-terracotta/10 p-5 text-sm text-terracotta">
            {error}
          </div>
        )}
        {!state && !error && <p className="text-graphite">Loading…</p>}

        {tab === "page" && <PagePanel notify={notify} />}

        {state && tab === "rooms" && (
          <div className="space-y-5">
            <p className="text-sm text-graphite">
              Edit each room&apos;s photos, tag the categories it belongs to, and
              link the materials (ceramics) that appear in it. Links marked{" "}
              <strong>“not found”</strong> are the ones to fix. Type text in
              English; tell me when to translate to Spanish &amp; Arabic.
            </p>

            {/* Añadir ambiente */}
            <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone/70 bg-ivory p-4 shadow-soft">
              <div className="flex-1 min-w-[220px]">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-graphite">
                  New room name
                </span>
                <Input
                  value={newRoom}
                  onChange={(e) => setNewRoom(e.target.value)}
                  placeholder="e.g. Modern Bathroom 2"
                />
              </div>
              <Btn onClick={addRoom} disabled={busy || !newRoom.trim()}>
                {busy ? "Working…" : "+ Add room"}
              </Btn>
            </div>

            {state.rooms.map((room) => (
              <RoomCardEditor
                key={room.folder}
                room={room}
                products={state.products}
                categoryOptions={state.categories.map((c) => c.folder)}
                notify={notify}
                onChanged={load}
              />
            ))}
          </div>
        )}

        {state && tab === "meta" && (
          <MetaPanel
            categories={state.categories}
            brands={state.brands}
            notify={notify}
            onChanged={load}
          />
        )}
      </main>
    </div>
  );
}
