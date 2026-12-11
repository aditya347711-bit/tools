import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'out');

if (!fs.existsSync(outDir)) {
  console.error('[postbuild] out/ directory not found. Run next build first.');
  process.exit(1);
}

const extraLocales = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'specs', 'locales.json'), 'utf8')
);
const RTL_LOCALES = new Set(['ar', 'ur']);

// 1. Stamp <html lang="..." dir="..."> on every localized static HTML shell in out/<locale>/
let localizedHtmlCount = 0;

function stampLocaleHtml(dir, locale, dirAttr) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      stampLocaleHtml(full, locale, dirAttr);
    } else if (entry.name.endsWith('.html')) {
      const raw = fs.readFileSync(full, 'utf8');
      const updated = raw.replace(
        /<html\b([^>]*)>/i,
        `<html$1 lang="${locale}" dir="${dirAttr}">`
      ).replace(/\s+lang="en"/i, '').replace(/\s+dir="ltr"/i, '');
      // Cleanly normalize attributes on <html ...>
      const normalized = raw.replace(/<html\b[^>]*>/i, (tag) => {
        let next = tag
          .replace(/\s+lang="[^"]*"/gi, '')
          .replace(/\s+dir="[^"]*"/gi, '');
        return next.replace(/<html/i, `<html lang="${locale}" dir="${dirAttr}"`);
      });
      if (normalized !== raw) {
        fs.writeFileSync(full, normalized, 'utf8');
      }
      localizedHtmlCount++;
    }
  }
}

for (const locale of extraLocales) {
  const dirAttr = RTL_LOCALES.has(locale) ? 'rtl' : 'ltr';
  stampLocaleHtml(path.join(outDir, locale), locale, dirAttr);
}

// 2. Write .nojekyll for GitHub Pages (required so _next/ directory is served!)
fs.writeFileSync(path.join(outDir, '.nojekyll'), '', 'utf8');

// 3. Collect static assets under out/_next/static/ for offline precaching
const precacheUrls = ['/', '/index.html', '/404.html', '/icon.svg', '/favicon.ico', '/playground.html'];

function collectStaticFiles(dir, urlPrefix) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const urlPath = `${urlPrefix}/${entry.name}`;
    if (entry.isDirectory()) {
      collectStaticFiles(full, urlPath);
    } else if (/\.(js|css|woff2?|svg|png|ico|wasm)$/i.test(entry.name)) {
      precacheUrls.push(urlPath);
    }
  }
}

collectStaticFiles(path.join(outDir, '_next', 'static'), '/_next/static');

const swSource = `const CACHE_NAME = 'jellykit-site-next-offline-v1';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isStatic =
    url.pathname.startsWith('/_next/') ||
    url.pathname.startsWith('/pdfjs/') ||
    url.pathname.startsWith('/tex/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/playground.html' ||
    url.pathname === '/icon.svg' ||
    url.pathname === '/favicon.ico' ||
    url.pathname === '/logo.png' ||
    url.pathname === '/og.png';

  if (isStatic) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        const shell = await caches.match('/index.html');
        return shell || Response.error();
      })
  );
});
`;

fs.writeFileSync(path.join(outDir, 'sw.js'), swSource, 'utf8');
console.log(
  `[postbuild] Stamped ${localizedHtmlCount} localized HTML files, created .nojekyll and sw.js (${precacheUrls.length} precache entries).`
);
