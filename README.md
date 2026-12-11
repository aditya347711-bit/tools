# ToolBox (Next.js App Router)

Next.js App Router conversion of ToolBox (`clean-app/`), preserving all 548+ offline browser tools, 22 locales (including RTL support for `ar` and `ur`), local-only processing, and SEO metadata (`canonical`, `hreflang`, Open Graph).

## Scripts

Run from inside `next-app/`:

```bash
npm install
npm run dev          # Start Next.js dev server
npm run build        # Vercel-ready Next.js production build (prerenders core routes + on-demand static ISR)
npm run start        # Start production Next.js server
npm run build:export # Full static export to out/ (all 12,474 localized pages + .nojekyll + sw.js)
npm run typecheck    # Run TypeScript check
npm run check:progress
npm run check:i18n
npm run test:unit    # Run Vitest unit suite
```

## Deploying to Vercel

1. Import this repository in Vercel (if deploying from the monorepo, set **Root Directory** to `next-app`; if deploying from the standalone Next.js repo, leave Root Directory at the repo root).
2. Vercel automatically reads `vercel.json` and detects Next.js.
3. Deploy — `npm run build` stages PDF.js assets, attempts BusyTeX WASM/bundle staging (`--best-effort`), patches `@siglum/engine`, generates `public/sw.js`, and runs `next build`.
4. Optional environment variable: `NEXT_PUBLIC_SITE_URL` (falls back automatically to `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`).

## Static Export (GitHub Pages / Static Hosting)

```bash
npm run build:export
```

This sets `NEXT_OUTPUT_EXPORT=1` (`output: 'export'`), statically exports all localized routes to `next-app/out/`, stamps `<html lang="..." dir="...">` onto localized HTML files, and emits `.nojekyll` and `sw.js`.
