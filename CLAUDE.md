# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**new.alqmaceramic.com** (canonical/primary; the apex `alqmaceramic.com` + `www` 308-redirect here via Vercel) — one-page informational site for **New Alqma Ceramic** (AR: القمة الجديدة للسيراميك), the parent company (importer/distributor of Spanish ceramic in Libya) of the Elhadiri Ceramic shop. **Next.js 14 (App Router) · TypeScript · Tailwind · Framer Motion.** Trilingual ES/EN/AR (Arabic = RTL).

- **Homepage** (`app/page.tsx`) composes `components/alqma/*` ("dark luxe" design: fixed `night/soot/seam/bone/fog/ember` palette in `tailwind.config.ts`, pure grayscale monochrome (`ember` = the white accent, despite the name) — deliberately NOT the seasonal theme system and deliberately unlike Elhadiri's warm terracotta). Page **texts** live in `data/alqma-content.json` (`Record<Lang, AlqmaCopy>`, typed in `lib/alqma.ts`, editable from `/admin`); company data (contact, retail division link) in `lib/alqma.ts`.
- **Legacy Elhadiri pages** (`/galeria`, `/catalogo`, `/blog`) still exist but are unlinked and out of the sitemap; the folder-driven catalogue below still powers them plus the Alqma page's brand names and room photos. The Elhadiri shop site lives in its own repo (`ceramica-premium`).
- Gotcha: mobile-menu anchor links must not rely on native anchor scrolling — the menu collapse animation cancels Chrome's smooth scroll (see `goTo()` in `components/alqma/AlqmaHeader.tsx`).

## Commands

```bash
npm run dev              # runs generate:catalog, then next dev (port 3000)
npm run build            # runs generate:catalog, then next build
npm run generate:catalog # rebuild src/generated/catalog.ts from /public/catalog folders
npm run lint
```

- **Type-check:** `node node_modules/typescript/bin/tsc --noEmit` — use the local binary; `npx tsc` pulls the wrong package. `scripts/` is excluded from the typecheck (it uses Playwright/Sharp, optional deps).
- **No test suite exists.**
- **Asset pipeline (optional, needs `npm i -D playwright sharp tsx` + `npx playwright install chromium`):** `npm run collect:assets` (scraper; **dry-run by default**, add `-- --download` only after confirming reseller image rights; respects robots.txt, no hotlinking) → `npm run optimize:images` (→ webp) → `npm run generate:placeholders`.
- **Seed helpers (one-time migration scripts, safe to ignore/delete):** `scripts/seed-catalog.ts`, `scripts/seed-sections.ts`.

## Core architecture: the catalogue is folder-driven

**Folders under `/public/catalog/` are the single source of truth.** A scanner generates a manifest the UI reads — the browser can't read folders directly.

```
/public/catalog/{folders}  →  scripts/generate-catalog.ts  →  src/generated/catalog.ts  →  data/catalog.ts (typed façade + helpers)  →  components
```

- **`src/generated/catalog.ts` is AUTO-GENERATED — never edit by hand.** Re-run `npm run generate:catalog` after any folder change (it auto-runs on `dev`/`build`). Exports: `catalogProducts`, `roomPhotos`, `siteBrands`, `siteCategories`.
- **A folder's name is what shows on the site.** Rename a folder → the site label changes after regenerating.
- Components import from **`data/catalog.ts`** (types + filter/search/localize helpers), not the generated file.

The four content areas each map to a folder under `/public/catalog/`:

| Folder | Drives | Notes |
|---|---|---|
| `active-products/{Type}/{Product}/{Size}/img` | **Gallery** (`ProductGallery`) | Top folder = product **TYPE** (Cerámica/Grifería/Muebles de baño). `{Size}` is optional — images placed directly in `{Product}/` become a variant with no size (used for fixtures/vanities). |
| `room-photos/{Room}/` (+ `used-tiles.json`) | **Inspiration / Ambientes** (`Inspiration`) | `used-tiles.json` links a room to catalogue products (matched by type+product+size slug); missing/invalid file → room still renders. |
| `brands/{Brand}/` (or `types/`) (+ `info.json`) | **Brand marquee** (`BrandShowcase`) | Scanner accepts `brands` **or** `types` as the container name. |
| `categories/{Category}/` (+ `info.json`) | **Categories** (`Categories`) | |
| `inactive-products/` | nothing (hidden) | Move a product folder here to hide it. |

**Gotcha — "brand" means "type":** in `CatalogProduct`, the `brand`/`brandSlug` fields hold the top-level `active-products` folder, which is the product **type** (Cerámica, Grifería, …), *not* a manufacturer. The Gallery's first filter is "Tipo/Type" and is **required** (no "All" — one type at a time). The manufacturer brands (New Tiles, GeoTiles…) only appear in the decorative marquee from `brands/`.

`info.json` (brands/categories) carries optional `description`/`category` as a plain string **or** a `{es,en,ar}` object, plus `order`, and for brands `url` + `status` ("active"|"pending").

## Admin panel (`/admin`) — local-only content manager

A built-in UI to manage the folder-driven catalogue without editing files by hand. **Local only** — the `app/api/admin/*` route handlers (Node runtime) return **403 in production**, so it only works under `npm run dev`. No auth (by design).

- **`lib/admin/store.ts`** (server-only, import its TYPES with `import type` from client): reads the live folder tree and writes changes. Mirrors the generator's `slugify`/`normalizeSize` so links match. Robust catalog-dir resolution (handles the `npm --prefix` dev cwd). All writes are path-checked to stay inside `/public/catalog` and are UTF-8 safe (accents survive round-trip — don't test the endpoints with Windows `curl`, which mangles UTF-8; use the browser/fetch).
- **Flow:** UI (`components/admin/*`) → `components/admin/api.ts` → `/api/admin/*` → `store.ts` writes folders → `regenerate()` runs `generate:catalog` (HMR refreshes the site) → optional `publish()` does git add/commit/push to `origin/main`.
- **UI is in English.** Tabs: **Page content** (default) — every text of the Alqma one-page in EN/ES/AR, saved whole to `data/alqma-content.json` via `/api/admin/alqma` (`PagePanel.tsx`); Room photos — gallery rooms + material linker; Brands — info.json fields + images. The old Catalogue/Stock/Tours/Visualizer/Filters/Theme tabs were removed from the UI, but their components and API routes remain in the repo.
- **Translatable text fields** use a `LocalizedField` (EN base + ES + AR) and save `{en,es,ar}` objects (see i18n section). Workflow: enter English, then ask Claude to fill ES/AR later.
- After any save the manifest auto-regenerates; the **Publish to GitHub** button commits + pushes.

## i18n (`lib/i18n.tsx`)

Client-side provider (`LanguageProvider` wraps the app in `app/layout.tsx`); persists choice to `localStorage`; sets `<html lang/dir>` (Arabic → `rtl`). `useI18n()` returns `d` (the active dictionary, typed — all three langs must stay in sync) plus translator helpers.

- **UI chrome** translates via the `d.*` dictionaries.
- **Folder-driven names** translate via maps keyed by the Spanish string, applied through helpers: `pType` (product types), `pCat` (categories), `pFin` (finishes), `pTitle` (product titles). Missing key → returns the original. **To translate a new folder name, add it to `typeLabels` / `categoryLabels` / `productTitles` in `lib/i18n.tsx` (es/en/ar).**
- **Folder-driven *content* (room title/description, category title, category/brand description/category)** is localized per-language as `{en,es,ar}` objects inside `used-tiles.json` / `info.json`, resolved by **`localize(value, lang)`** in `data/catalog.ts` (fallback chain: requested → **en** → es → ar → first non-empty; empty strings count as missing). Edit these in `/admin` (type English first, fill ES/AR later). A plain string is treated as legacy Spanish (shown via fallback). Category **titles** prefer the localized `info.json` title, falling back to `pCat(folder)`. Product/type/brand *names* stay folder-based (model names aren't translated).
- **Brand names are intentionally NOT translated** (proper nouns). Product *model* names (e.g. "Calacatta Brillo Rect") are likewise left as-is.

## Conventions & gotchas

- **No `src/` for app code:** `app/`, `components/`, `data/`, `lib/` live at the repo root. The `@/*` alias maps to root (so `@/data/catalog`, `@/components/...`). Only the generated manifest lives under `src/`.
- **Folder/image paths contain spaces and accents** (e.g. `/catalog/active-products/Cerámica/...`). Always `encodeURI()` these when rendering `<img>`/background — see `TileBackground.tsx`, `CategoryCard.tsx`. `BrandImage.tsx` wraps `next/image` and serves `.svg` unoptimized.
- **`AnimatePresence mode="popLayout"` needs ref-forwarding children.** `CollectionCard` is `forwardRef` → `motion.button` for this reason; breaking it spams console warnings and freezes the page.
- **Dev-server stale state:** running `next build` while `next dev` is running clobbers `.next` and serves a blank page (404 on chunks). Fix: stop dev, `rm -rf .next`, restart. After many HMR edits the gallery's default type can get stuck — a full browser reload fixes it.
- Palette/design tokens are in `tailwind.config.ts` (ivory/sand/stone/clay/terracotta/charcoal/graphite); shared CSS utilities (`.btn-primary`, `.container-x`, `.eyebrow`, marquee keyframe) in `app/globals.css`.

## Docs

- `docs/folder-catalog-workflow.md` — end-user guide for managing content by folders (how to add/rename/hide brands, categories, products, sizes, room photos).
- `asset-report/` — output + legal notes from the image scraper.
