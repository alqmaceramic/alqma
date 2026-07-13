"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Localized } from "@/lib/admin/store";

export type LocObj = { en: string; es: string; ar: string };

/** Normaliza un valor traducible a {en,es,ar}. Una cadena heredada (español) se
 *  coloca en ES; el contenido nuevo se escribe en EN. */
export function normalizeLoc(v: Localized | undefined): LocObj {
  if (!v) return { en: "", es: "", ar: "" };
  if (typeof v === "string") return { en: "", es: v, ar: "" };
  return { en: v.en ?? "", es: v.es ?? "", ar: v.ar ?? "" };
}

/** Compacta a un objeto con solo los idiomas rellenos; "" si está vacío. */
export function cleanLoc(o: LocObj): Localized {
  const out: { en?: string; es?: string; ar?: string } = {};
  if (o.en.trim()) out.en = o.en;
  if (o.es.trim()) out.es = o.es;
  if (o.ar.trim()) out.ar = o.ar;
  return Object.keys(out).length ? out : "";
}

/** Botón del panel. */
export function Btn({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
  small,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
  type?: "button" | "submit";
  small?: boolean;
}) {
  const styles =
    variant === "primary"
      ? "bg-charcoal text-ivory hover:bg-charcoal/85"
      : variant === "danger"
        ? "bg-transparent text-terracotta border border-terracotta/40 hover:bg-terracotta/10"
        : "bg-transparent text-charcoal border border-stone hover:border-charcoal";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        small ? "px-3.5 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
      } ${styles}`}
    >
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-graphite">
        {label}
      </span>
      {children}
    </label>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-xl border border-stone bg-ivory px-3.5 py-2.5 text-sm text-charcoal outline-none transition-colors focus:border-charcoal"
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className="w-full rounded-xl border border-stone bg-ivory px-3.5 py-2.5 text-sm leading-relaxed text-charcoal outline-none transition-colors focus:border-charcoal"
    />
  );
}

/** Campo traducible: inglés (base) + español + árabe. */
export function LocalizedField({
  label,
  value,
  onChange,
  textarea,
}: {
  label: string;
  value: LocObj;
  onChange: (v: LocObj) => void;
  textarea?: boolean;
}) {
  const render = (
    val: string,
    set: (s: string) => void,
    rtl?: boolean,
  ) =>
    textarea ? (
      <Textarea
        rows={2}
        dir={rtl ? "rtl" : undefined}
        value={val}
        onChange={(e) => set(e.target.value)}
      />
    ) : (
      <Input dir={rtl ? "rtl" : undefined} value={val} onChange={(e) => set(e.target.value)} />
    );

  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-graphite">
        {label}
      </span>
      <div className="space-y-2">
        <div>
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-charcoal/70">
            English (base)
          </span>
          {render(value.en, (s) => onChange({ ...value, en: s }))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="mb-1 block text-[10px] uppercase tracking-wider text-graphite">
              Español
            </span>
            {render(value.es, (s) => onChange({ ...value, es: s }))}
          </div>
          <div>
            <span className="mb-1 block text-[10px] uppercase tracking-wider text-graphite">
              العربية
            </span>
            {render(value.ar, (s) => onChange({ ...value, ar: s }), true)}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Botón de archivo que dispara una subida. Muestra estado de carga. */
export function UploadButton({
  onFile,
  label = "Subir imagen",
  accept = "image/*",
}: {
  onFile: (file: File) => Promise<void> | void;
  label?: string;
  accept?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true);
          try {
            await onFile(f);
          } finally {
            setBusy(false);
            if (ref.current) ref.current.value = "";
          }
        }}
      />
      <Btn variant="ghost" small onClick={() => ref.current?.click()} disabled={busy}>
        {busy ? "Subiendo…" : `↑ ${label}`}
      </Btn>
    </>
  );
}

/** Miniatura con botón de borrar opcional. */
export function Thumb({
  src,
  alt,
  onDelete,
  size = 64,
}: {
  src: string;
  alt: string;
  onDelete?: () => void;
  size?: number;
}) {
  return (
    <div
      className="group relative overflow-hidden rounded-xl border border-stone bg-stone"
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={encodeURI(src)}
        alt={alt}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Eliminar"
          className="absolute end-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-charcoal/70 text-xs text-ivory opacity-0 transition-opacity group-hover:opacity-100"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "ok" | "warn";
}) {
  const styles =
    tone === "ok"
      ? "bg-charcoal/8 text-charcoal"
      : tone === "warn"
        ? "bg-terracotta/12 text-terracotta"
        : "bg-sand text-graphite";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}
    >
      {children}
    </span>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-stone/70 bg-ivory p-5 shadow-soft">
      {children}
    </div>
  );
}
