# ToolBox — Next.js Edition

**548+ free, offline, privacy-first browser tools** built with **Next.js App Router**, **React**, **TypeScript**, and **Tailwind CSS v4**. Every image conversion, PDF operation, archive extraction, encryption task, audio DSP effect, and LaTeX compilation runs **100% locally inside your browser tab** — zero server uploads, zero tracking, zero backend costs.

An independent browser toolbox inspired by [Abhinav Jha’s Jellykit](https://jellykit.site/) (unaffiliated with jellykit.site), originally authored by Vishal Arora ([`@arorabuilds`](https://x.com/arorabuilds)) and converted to Next.js App Router for fast Vercel and static deployments.

---

## Table of Contents

- [Tool Categories (12 Categories · 548 Tools)](#tool-categories-12-categories--548-tools)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Development](#local-development)
- [Available Scripts](#available-scripts)
- [Build Pipeline & Asset Staging](#build-pipeline--asset-staging)
- [Deploying to Vercel](#deploying-to-vercel)
- [Static Export (GitHub Pages / Static Hosting)](#static-export-github-pages--static-hosting)
- [Testing & Verification](#testing--verification)
- [Privacy & Local Storage](#privacy--local-storage)
- [License](#license)

---

## Tool Categories (12 Categories · 548 Tools)

| Category | Capabilities |
| --- | --- |
| **Images** | Format conversion (PNG, JPG, WebP, AVIF, BMP, ICO, GIF), compression, cropping, resizing, filters, redaction, EXIF removal, and device/window mockups |
| **PDF** | Merge, split, organize, rotate, crop, flatten, compress, rasterized redaction, sign, annotate, watermark, Bates/page numbering, password protect/unlock, and DOCX/HTML/Markdown/PPTX/Images to PDF |
| **Data** | JSON/CSV/TSV studio workbenches, schema validation, diffs, chart builders, SQL conversion, and descriptive statistics |
| **Developer** | Encoders/decoders (Base64, Base32, Hex, URL, JWT), formatters/minifiers, regex tester & library, IPv4/IPv6 CIDR calculators, HTTP request/cURL/Fetch/Axios generators, and sandboxed playgrounds |
| **Text** | Case converters, word/character/sentence counters, extractors, diffs, GFM Markdown editor/preview with KaTeX, and an offline **LaTeX Editor** powered by BusyTeX WebAssembly (`@siglum/engine`) |
| **Design** | Color converters (Hex, RGB, HSL, OKLCH, CMYK), WCAG contrast checker, color-blindness simulator, CSS & SVG generators, and local font inspector |
| **Files** | ZIP archive browser/creator/toolkit, windowed hex viewer, magic-byte file detector, duplicate finder, and batch renamer |
| **Utilities** | Unit converters, scientific calculators, finance/mortgage/loan/SIP/EMI calculators, timers, QR code generators/readers, and barcodes |
| **Media** | Client-side Web Audio DSP (pitch, tempo, trim, fade, normalize, spectrogram, DTMF, noise/tone synths) and Canvas/MediaRecorder video & GIF tools |
| **Business** | Invoices, proforma invoices, purchase orders, quotes, receipts, expense reports, and margin/ROI/ROAS calculators |
| **Security** | AES-256-GCM file & text encryption (`PBKDF2-SHA256`), Web Crypto RSA/ECDSA/Ed25519/SSH key generators, TOTP 2FA, password generators, and PII redactor |
| **Social** | Platform-sized graphic makers (X, Instagram, LinkedIn, YouTube, Open Graph), caption/hashtag formatters, and thread splitters |

---

## Core Features

- **100% Client-Side Execution**: Powered by browser Web APIs (`Canvas`, `Web Crypto`, `Web Audio`, `IndexedDB`, `FileReader`) and bundled WebAssembly (`pdfjs-dist`, `@siglum/engine` BusyTeX).
- **Universal File Router**: Drop any file anywhere (`drag & drop`), paste from clipboard (`Cmd/Ctrl + V`), or pick a file (`Cmd/Ctrl + O`) — magic-byte detection automatically identifies the file format and suggests matching tools with instant file handoff.
- **Command Palette (`Cmd/Ctrl + K`)**: Instant keyboard search across all 548 tools by name, slug, keyword, category, or file extension.
- **22 Locales with Automatic RTL**: Full UI and tool metadata parity across English (`en`) plus 21 languages (`zh`, `ja`, `es`, `fr`, `de`, `hi`, `pt`, `ru`, `te`, `ta`, `pl`, `nl`, `kn`, `vi`, `id`, `ur`, `bho`, `mai`, `ko`, `bn`, `ar`), with automatic `dir="rtl"` mirroring for Arabic (`ar`) and Urdu (`ur`).
- **Per-Route SEO Metadata**: Every localized and tool route generates `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph tags, and all 22 `hreflang` alternates.
- **Theme Support & Persistence**: Light, Dark, and System color themes with zero-FOUC startup script, plus local favorites and recent tools history.
- **Offline Service Worker (`sw.js`)**: Automatically registers in production for offline caching of app chunks, PDF.js assets, and TeX bundles.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **UI**: React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/postcss`), `lucide-react`
- **Fonts**: `@fontsource-variable/space-grotesk`, `@fontsource-variable/jetbrains-mono`, `@fontsource-variable/noto-sans` (self-hosted, zero external font requests)
- **Document & Processing Libraries**: `pdfjs-dist`, `pdf-lib`, `@pdfsmaller/pdf-encrypt-lite`, `@siglum/engine` (BusyTeX WASM), `fflate`, `mammoth`, `marked`, `katex`, `dompurify`, `turndown`, `papaparse`, `js-yaml`, `fast-xml-parser`, `sql-formatter`, `qrcode`, `jsqr`, `jsbarcode`, `exifr`, `gifenc`, `omggif`, `upng-js`, `diff`
- **Testing**: Vitest (`jsdom`) + Playwright

---

## Project Structure

```text
.
├── next.config.mjs              # Next.js config (conditional static export, trailingSlash, Turbopack/Webpack aliases, NFT excludes)
├── vercel.json                  # Vercel framework, build command, and static/SW cache headers
├── tsconfig.json                # Strict TypeScript config
├── postcss.config.mjs           # Tailwind CSS v4 PostCSS config
├── vitest.config.ts             # Vitest unit test config
├── playwright.config.ts         # Playwright E2E config
├── public/                      # Static icons, og.png, sandboxed playground.html (pdfjs/, tex/, sw.js staged at build)
├── scripts/
│   ├── stage-pdfjs-assets.mjs   # Copies pdf.worker.min.mjs, cmaps/, standard_fonts/, and wasm/ into public/pdfjs/
│   ├── stage-tex-assets.mjs     # Generates MV3-safe tex-worker.js and downloads BusyTeX WASM + TeX Live bundles
│   ├── patch-siglum-engine.mjs  # Patches @siglum/engine compiler.js & bundles.js for offline worker & gzip/br handling
│   ├── generate-sw.mjs          # Generates runtime offline Service Worker (public/sw.js) for Vercel/server mode
│   ├── build-export.mjs         # Cross-platform full static export runner (NEXT_OUTPUT_EXPORT=1)
│   ├── postbuild-export.mjs     # Stamps <html lang dir> on localized out/ HTML, creates .nojekyll & precached out/sw.js
│   ├── check-progress.mjs       # Validates 548-tool catalog integrity against specs/routes.json & specs/progress.json
│   └── generate-i18n-check.mjs  # Verifies 100% key, placeholder & brand parity across all 22 locales
├── specs/
│   ├── routes.json              # Canonical 567 routes (home, categories, info pages, 548 tools)
│   ├── locales.json             # 21 non-English locale codes
│   └── progress.json            # Canonical tool milestone mapping
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Root layout, fonts, global styles, metadataBase, anti-FOUC theme/RTL script
│   │   ├── not-found.tsx        # Root 404 page
│   │   └── [[...slug]]/page.tsx # Dynamic catch-all route for all localized pages + generateMetadata + generateStaticParams
│   ├── App.tsx                  # Client app shell, shallow offline-ready navigation, keyboard shortcuts, file drop router
│   ├── components/              # Layout (Sidebar, TopBar, MobileNav, Footer), modals, pages, and ToolShell
│   ├── engines/                 # Pure client-side processing & WASM engines
│   ├── i18n/                    # Translation runtime, per-batch English tool metadata (tools/), and 22 locale bundles (locales/)
│   ├── state/                   # Local preferences, favorites/recents, and file handoff store
│   ├── styles/                  # Tailwind v4 + Neo-Brutalist tactile design tokens (tokens.css)
│   ├── tools/                   # Registry + lazy-loaded tool UIs across all 12 categories
│   ├── types/                   # TypeScript interfaces for routes, locales, and tools
│   └── utils/                   # Route parser/builder, asset resolver, site URL resolver, blake3 shim
└── tests/
    ├── unit/                    # 30 Vitest unit & React UI integration test files (294 tests)
    └── e2e/                     # Playwright offline browser E2E specs
```

---

## Local Development

### Prerequisites

- **Node.js 20+** (tested on Node v24)
- **npm 10+**

### Setup & Run

```bash
npm install
npm run stage:pdfjs
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To also enable the offline **LaTeX Editor** (`@siglum/engine` BusyTeX WASM) locally:

```bash
npm run stage:tex
npm run patch:siglum
```

> **Note:** `npm run stage:tex` downloads BusyTeX WASM and core TeX Live `.data.gz` bundles into `public/tex/`. If you are offline and only want the worker file generated, run `node scripts/stage-tex-assets.mjs --worker-only`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Next.js development server (Turbopack) at `http://localhost:3000` |
| `npm run build` | Vercel-friendly production build: stages PDF.js, best-effort TeX staging, patches `@siglum/engine`, generates `public/sw.js`, and runs `next build` |
| `npm run start` | Serves the built production Next.js server (`next start`) |
| `npm run build:export` | Full static export (`NEXT_OUTPUT_EXPORT=1`) generating all 12,474 localized pages into `out/` plus `.nojekyll` and precached `out/sw.js` |
| `npm run stage:pdfjs` | Stages PDF.js worker, CMaps, standard fonts, and WASM into `public/pdfjs/` |
| `npm run stage:tex` | Generates `public/tex/tex-worker.js` and downloads BusyTeX WASM + TeX Live bundles |
| `npm run patch:siglum` | Applies `@siglum/engine` patches inside `node_modules/` |
| `npm run typecheck` | Runs `tsc --noEmit` |
| `npm run check:progress` | Verifies 548-tool registry parity against `specs/routes.json` and `specs/progress.json` |
| `npm run check:i18n` | Verifies 100% translation key, placeholder, and brand parity across all 22 locales |
| `npm run test:unit` | Runs the Vitest unit test suite (`30` files, `294` tests) |
| `npm run test:e2e` | Runs Playwright E2E tests |

---

## Build Pipeline & Asset Staging

1. **PDF.js Staging (`stage-pdfjs-assets.mjs`)**: Copies `pdf.worker.min.mjs`, `cmaps/`, `standard_fonts/`, and `wasm/` directly from `node_modules/pdfjs-dist` into `public/pdfjs/` (100% local, zero network needed).
2. **TeX Staging (`stage-tex-assets.mjs`)**: Generates `public/tex/tex-worker.js` without `URL.createObjectURL` blobs and downloads BusyTeX WASM + TeX Live bundles into `public/tex/` (during `npm run build`, `--best-effort` is passed so offline environments still build cleanly).
3. **Engine Patching (`patch-siglum-engine.mjs`)**: Patches `@siglum/engine/src/compiler.js` and `bundles.js` so worker initialization requires an explicit same-origin `workerUrl` and handles server-compressed `gzip`/`br` responses cleanly.
4. **Output File Tracing Excludes**: `next.config.mjs` sets `outputFileTracingExcludes` for `./public/tex/**` and `./public/pdfjs/**` so large static WASM/font directories are served directly from CDN instead of being bundled into Vercel serverless functions.

---

## Deploying to Vercel

This project is configured out of the box for Vercel via [`vercel.json`](./vercel.json) and [`next.config.mjs`](./next.config.mjs):

1. Import the GitHub repository in **Vercel**.
2. **Root Directory**:
   - If deploying from the standalone `tools` repository, leave Root Directory as `./`.
   - If deploying from the monorepo (`jellykitsite.github.io`), set **Root Directory** to `next-app`.
3. Click **Deploy** — Vercel auto-detects Next.js and runs `npm run build`.

### Why Vercel Builds Stay Fast (~16s)

Instead of eagerly prerendering all `12,474` `locale × tool` permutations at build time (which slows builds and can exceed Hobby static file limits), `npm run build` prerenders the core English landing/category/info routes at build time and uses `dynamic = 'force-static'` ISR so every `/tools/<slug>/` and `/<locale>/...` route is rendered on-demand on first request and cached permanently at Vercel's Edge CDN. Unknown paths and unknown tool slugs invoke `notFound()` and return HTTP `404`.

### Optional Environment Variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional canonical origin override (e.g. `https://tools.yourdomain.com`). If unset, automatically falls back to `VERCEL_PROJECT_PRODUCTION_URL`, then `VERCEL_URL`, then `https://jellykitsite.github.io`. |
| `NEXT_PUBLIC_BASE_PATH` | Optional subpath base prefix for assets (defaults to `/`). |

---

## Static Export (GitHub Pages / Static Hosting)

To export the entire site as static HTML/JS/CSS into `out/` (for GitHub Pages, Cloudflare Pages, Netlify Drop, S3, or Nginx):

```bash
npm run build:export
```

This runs `NEXT_OUTPUT_EXPORT=1`:
- Enables `output: 'export'` in `next.config.mjs`.
- Emits all `12,474+` localized routes into `out/<route>/index.html`.
- Runs `scripts/postbuild-export.mjs` to stamp `<html lang="..." dir="rtl|ltr">` on localized HTML files, create `.nojekyll`, and generate `out/sw.js` with full `/_next/static/` precaching.

---

## Testing & Verification

Run the full verification checks locally:

```bash
npm run typecheck
npm run check:progress
npm run check:i18n
npm run test:unit
```

For Playwright E2E tests against a static export:

```bash
npm run build:export
npx playwright install chromium
npm run test:e2e
```

---

## Privacy & Local Storage

No files, text inputs, keys, or analytics leave your browser. Only optional client-side state is persisted on your device:

- `localStorage` keys: `jk_theme`, `jk_locale`, `jk_sidebar_collapsed`, `jk_favorites`, `jk_recents`
- `IndexedDB` (`jellykit-local-db`): optional local stores (`recentFiles`, `latexProjects`, `texCache`)

You can clear all stored preferences and local data anytime from `/settings/`.

---

## License

[MIT](./LICENSE)
