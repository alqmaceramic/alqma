"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { AlqmaCopy } from "@/lib/alqma";
import type { Lang } from "@/lib/i18n";
import { getAlqmaContent, setAlqmaContent } from "./api";
import { Btn, Card, LocalizedField, type LocObj } from "./ui";

type Notify = (msg: string, tone?: "ok" | "err") => void;
type Content = Record<Lang, AlqmaCopy>;
type Path = (string | number)[];
type Update = (lang: Lang, path: Path, value: string) => void;

const LANGS: Lang[] = ["en", "es", "ar"];

/** Lee un valor anidado ("hero.titleA", items[2].body…). */
function get(obj: unknown, path: Path): string {
  let o: unknown = obj;
  for (const k of path) {
    if (o == null || typeof o !== "object") return "";
    o = (o as Record<string | number, unknown>)[k];
  }
  return typeof o === "string" ? o : "";
}

/** Campo trilingüe ligado a una ruta del contenido. Definido FUERA del panel
 *  para que su identidad sea estable (si no, cada pulsación remonta el input
 *  y se pierde el foco). */
function Tri({
  content,
  update,
  label,
  path,
  textarea,
}: {
  content: Content;
  update: Update;
  label: string;
  path: Path;
  textarea?: boolean;
}) {
  const value: LocObj = {
    en: get(content.en, path),
    es: get(content.es, path),
    ar: get(content.ar, path),
  };
  const onChange = (v: LocObj) => {
    for (const lang of LANGS) {
      if (v[lang] !== value[lang]) update(lang, path, v[lang]);
    }
  };
  return <LocalizedField label={label} value={value} onChange={onChange} textarea={textarea} />;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-graphite">
        {title}
      </h3>
      <div className="space-y-4">{children}</div>
    </Card>
  );
}

/**
 * Editor de la one-page de Alqma: todos los textos (EN/ES/AR) de
 * data/alqma-content.json, agrupados por sección. "Save page" escribe el
 * archivo; en dev el sitio se refresca solo (HMR).
 */
export default function PagePanel({ notify }: { notify: Notify }) {
  const [content, setContent] = useState<Content | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    getAlqmaContent()
      .then((c) => setContent(c as unknown as Content))
      .catch((e) => setError(String(e)));
  }, []);

  const update = useCallback<Update>((lang, path, value) => {
    setContent((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      let o: Record<string | number, unknown> = next[lang] as unknown as Record<
        string | number,
        unknown
      >;
      for (let i = 0; i < path.length - 1; i++) {
        o = o[path[i]] as Record<string | number, unknown>;
      }
      o[path[path.length - 1]] = value;
      return next;
    });
    setDirty(true);
  }, []);

  const save = async () => {
    if (!content) return;
    setBusy(true);
    try {
      await setAlqmaContent(content);
      setDirty(false);
      notify("Page content saved. The site refreshes automatically in dev.", "ok");
    } catch (e) {
      notify(String(e), "err");
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <div className="rounded-2xl border border-terracotta/40 bg-terracotta/10 p-5 text-sm text-terracotta">
        {error}
      </div>
    );
  }
  if (!content) return <p className="text-graphite">Loading…</p>;

  const tri = { content, update };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-graphite">
          Every text on the Alqma one-page, in the three languages. Type English
          first and ask Claude to fill Spanish &amp; Arabic later. Hit{" "}
          <strong>Save page</strong> when done, then{" "}
          <strong>Publish to GitHub</strong> to make it live.
        </p>
        <Btn onClick={save} disabled={busy || !dirty}>
          {busy ? "Saving…" : dirty ? "Save page" : "Saved"}
        </Btn>
      </div>

      <Section title="Hero (top of page)">
        <Tri {...tri} label="Eyebrow (small line above title)" path={["hero", "eyebrow"]} />
        <Tri {...tri} label="Title — line 1" path={["hero", "titleA"]} />
        <Tri {...tri} label="Title — line 2 (orange italic)" path={["hero", "titleB"]} />
        <Tri {...tri} label="Subtitle" path={["hero", "subtitle"]} textarea />
        <div className="grid gap-4 sm:grid-cols-2">
          <Tri {...tri} label="Primary button" path={["hero", "ctaPrimary"]} />
          <Tri {...tri} label="Secondary button (link to Elhadiri)" path={["hero", "ctaSecondary"]} />
          <Tri {...tri} label="Location line" path={["hero", "location"]} />
          <Tri {...tri} label="Scroll hint" path={["hero", "scroll"]} />
        </div>
      </Section>

      <Section title="Navigation (menu labels)">
        <div className="grid gap-4 sm:grid-cols-2">
          {content.en.nav.map((item, i) => (
            <Tri
              {...tri}
              key={item.href}
              label={`Menu ${i + 1} (${item.href})`}
              path={["nav", i, "label"]}
            />
          ))}
        </div>
      </Section>

      <Section title="Who we are">
        <Tri {...tri} label="Eyebrow" path={["about", "eyebrow"]} />
        <Tri {...tri} label="Title" path={["about", "title"]} />
        <Tri {...tri} label="Paragraph 1" path={["about", "body1"]} textarea />
        <Tri {...tri} label="Paragraph 2" path={["about", "body2"]} textarea />
        <div className="grid gap-4 sm:grid-cols-3">
          {content.en.about.stats.map((_, i) => (
            <div key={i} className="space-y-3">
              <Tri {...tri} label={`Stat ${i + 1} — label`} path={["about", "stats", i, "label"]} />
              {i === 0 ? (
                <p className="text-xs text-graphite">
                  Value is automatic: number of active brand folders.
                </p>
              ) : (
                <Tri {...tri} label={`Stat ${i + 1} — value`} path={["about", "stats", i, "value"]} />
              )}
            </div>
          ))}
        </div>
        <Tri {...tri} label="Image alt text" path={["about", "imageAlt"]} />
      </Section>

      <Section title="What we do (numbered list)">
        <Tri {...tri} label="Eyebrow" path={["pillars", "eyebrow"]} />
        <Tri {...tri} label="Title" path={["pillars", "title"]} />
        <Tri {...tri} label="Subtitle" path={["pillars", "subtitle"]} textarea />
        {content.en.pillars.items.map((_, i) => (
          <div key={i} className="rounded-xl border border-stone/60 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-graphite">
              Item {String(i + 1).padStart(2, "0")}
            </p>
            <div className="space-y-3">
              <Tri {...tri} label="Title" path={["pillars", "items", i, "title"]} />
              <Tri {...tri} label="Body" path={["pillars", "items", i, "body"]} textarea />
            </div>
          </div>
        ))}
      </Section>

      <Section title="Brand portfolio">
        <Tri {...tri} label="Eyebrow" path={["brands", "eyebrow"]} />
        <Tri {...tri} label="Title" path={["brands", "title"]} />
        <Tri {...tri} label="Subtitle" path={["brands", "subtitle"]} textarea />
        <p className="text-xs text-graphite">
          The brand names themselves come from the folders in{" "}
          <code>/public/catalog/brands</code> (see the “Categories &amp; brands” tab).
        </p>
      </Section>

      <Section title="Elhadiri Ceramic (retail card)">
        <Tri {...tri} label="Eyebrow" path={["retail", "eyebrow"]} />
        <Tri {...tri} label="Title" path={["retail", "title"]} />
        <Tri {...tri} label="Body" path={["retail", "body"]} textarea />
        <div className="grid gap-4 sm:grid-cols-2">
          <Tri {...tri} label="Button" path={["retail", "cta"]} />
          <Tri {...tri} label="Badge (small text next to button)" path={["retail", "badge"]} />
        </div>
        <Tri {...tri} label="Image alt text" path={["retail", "imageAlt"]} />
      </Section>

      <Section title="Contact">
        <Tri {...tri} label="Eyebrow" path={["contact", "eyebrow"]} />
        <Tri {...tri} label="Title" path={["contact", "title"]} />
        <Tri {...tri} label="Subtitle" path={["contact", "subtitle"]} textarea />
        <div className="grid gap-4 sm:grid-cols-2">
          <Tri {...tri} label="Label: address" path={["contact", "addressLabel"]} />
          <Tri {...tri} label="Label: phone" path={["contact", "phoneLabel"]} />
          <Tri {...tri} label="Label: WhatsApp" path={["contact", "whatsappLabel"]} />
          <Tri {...tri} label="Label: email" path={["contact", "emailLabel"]} />
          <Tri {...tri} label="Label: hours" path={["contact", "hoursLabel"]} />
          <Tri {...tri} label="Hours text" path={["contact", "hoursValue"]} />
          <Tri {...tri} label="WhatsApp button" path={["contact", "whatsappCta"]} />
          <Tri {...tri} label="Maps button" path={["contact", "mapsCta"]} />
        </div>
        <p className="text-xs text-graphite">
          The address, phone and WhatsApp numbers themselves are company data in{" "}
          <code>lib/content.ts</code> (shared with Elhadiri Ceramic).
        </p>
      </Section>

      <Section title="Footer">
        <Tri {...tri} label="Tagline" path={["footer", "tagline"]} textarea />
        <Tri {...tri} label="Note (about Elhadiri)" path={["footer", "note"]} textarea />
        <Tri {...tri} label="Rights line" path={["footer", "rights"]} />
      </Section>

      <div className="flex justify-end">
        <Btn onClick={save} disabled={busy || !dirty}>
          {busy ? "Saving…" : dirty ? "Save page" : "Saved"}
        </Btn>
      </div>
    </div>
  );
}
