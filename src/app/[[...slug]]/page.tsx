import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import App from '../../App';
import type { LocaleDict } from '../../i18n';
import type { LocaleCode } from '../../types/tool';
import { ALL_LOCALE_CODES, NON_EN_LOCALES, parseRoutePath } from '../../utils/router';
import { getSiteOrigin } from '../../utils/site-url';

const IS_STATIC_EXPORT = process.env.NEXT_OUTPUT_EXPORT === '1';

export const dynamic = 'force-static';

const ROOT_DIR = process.cwd();

let cachedRoutes: string[] | null = null;
let cachedToolSlugs: Set<string> | null = null;
let cachedEnDict: LocaleDict | null = null;
const cachedLocaleDicts = new Map<string, Partial<LocaleDict>>();

function getRoutes(): string[] {
  if (!cachedRoutes) {
    cachedRoutes = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'specs', 'routes.json'), 'utf8')
    ) as string[];
  }
  return cachedRoutes;
}

function getKnownToolSlugs(): Set<string> {
  if (!cachedToolSlugs) {
    cachedToolSlugs = new Set(
      getRoutes()
        .filter((r) => r.startsWith('/tools/'))
        .map((r) => r.slice('/tools/'.length, -1))
    );
  }
  return cachedToolSlugs;
}

function getEnglishDict(): LocaleDict {
  if (cachedEnDict) return cachedEnDict;
  const enBase = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'src', 'i18n', 'locales', 'en.json'), 'utf8')
  ) as LocaleDict;
  const mergedTools: Record<string, { name: string; shortDesc?: string }> = {
    ...(enBase.tools || {})
  };
  const toolsDir = path.join(ROOT_DIR, 'src', 'i18n', 'tools');
  if (fs.existsSync(toolsDir)) {
    for (const file of fs.readdirSync(toolsDir).sort()) {
      if (!file.endsWith('.json')) continue;
      const chunk = JSON.parse(
        fs.readFileSync(path.join(toolsDir, file), 'utf8')
      ) as Record<string, { name: string; shortDesc?: string }>;
      Object.assign(mergedTools, chunk);
    }
  }
  cachedEnDict = { ...enBase, tools: mergedTools };
  return cachedEnDict;
}

function getLocaleDict(locale: LocaleCode): Partial<LocaleDict> | undefined {
  if (locale === 'en') return getEnglishDict();
  if (cachedLocaleDicts.has(locale)) return cachedLocaleDicts.get(locale);
  const filePath = path.join(ROOT_DIR, 'src', 'i18n', 'locales', `${locale}.json`);
  if (!fs.existsSync(filePath)) return undefined;
  const dict = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<LocaleDict>;
  cachedLocaleDicts.set(locale, dict);
  return dict;
}

function titleCaseSlug(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function slugSegmentsToRawPath(segments?: string[]): string {
  if (!segments || segments.length === 0) return '/';
  return `/${segments.join('/')}/`;
}

export async function generateStaticParams(): Promise<Array<{ slug?: string[] }>> {
  const routes = getRoutes();
  const params: Array<{ slug?: string[] }> = [];

  if (IS_STATIC_EXPORT) {
    for (const route of routes) {
      const baseSegs = route.split('/').filter(Boolean);
      params.push({ slug: baseSegs });
      for (const loc of NON_EN_LOCALES) {
        params.push({ slug: [loc, ...baseSegs] });
      }
    }
    return params;
  }

  // On Vercel / server mode, prerender core English landing & category pages at build time;
  // all tool and localized routes render on-demand and cache indefinitely via force-static ISR.
  for (const route of routes) {
    if (route.startsWith('/tools/')) continue;
    params.push({ slug: route.split('/').filter(Boolean) });
  }
  return params;
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rawPath = slugSegmentsToRawPath(slug);
  const parsed = parseRoutePath(rawPath, 'en');
  const locale = parsed.locale;
  const enDict = getEnglishDict();
  const dict = getLocaleDict(locale) ?? enDict;
  const siteOrigin = getSiteOrigin();

  const canonicalRoute =
    locale === 'en'
      ? rawPath
      : rawPath === `/${locale}/`
        ? '/'
        : rawPath.slice(locale.length + 1) || '/';

  let title = 'ToolBox — 548+ Free Offline Browser Tools';
  let description =
    'Images, PDFs, data, code, files, and LaTeX processed 100% locally in your browser. Zero uploads, zero tracking.';

  if (parsed.kind === 'home') {
    title = dict.meta?.homeTitle || enDict.meta.homeTitle;
    description = dict.meta?.homeDescription || enDict.meta.homeDescription;
  } else if (parsed.kind === 'tool') {
    const toolEntry = dict.tools?.[parsed.slug] || enDict.tools?.[parsed.slug];
    const name = toolEntry?.name || titleCaseSlug(parsed.slug);
    title = `${name} — ToolBox`;
    description =
      toolEntry?.shortDesc ||
      `Free offline ${name} running directly in your browser with ToolBox. Nothing leaves your device.`;
  } else if (parsed.kind === 'category') {
    const label =
      dict.categories?.[parsed.category]?.name ||
      enDict.categories?.[parsed.category]?.name ||
      titleCaseSlug(parsed.category);
    title = `${label} — ToolBox`;
    description = `${label} on ToolBox — 548+ private, 100% offline browser tools.`;
  } else if (parsed.kind !== 'not-found') {
    const label =
      dict.nav?.[parsed.kind] || enDict.nav?.[parsed.kind] || titleCaseSlug(parsed.kind);
    title = `${label} — ToolBox`;
    description = `${label} on ToolBox — 548+ private, 100% offline browser tools.`;
  }

  const canonicalUrl = `${siteOrigin}${rawPath}`;
  const languages: Record<string, string> = {
    'x-default': `${siteOrigin}${canonicalRoute}`
  };
  for (const loc of ALL_LOCALE_CODES) {
    const locPath = loc === 'en' ? canonicalRoute : `/${loc}${canonicalRoute}`;
    languages[loc] = `${siteOrigin}${locPath}`;
  }

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonicalUrl,
      images: [`${siteOrigin}/og.png`]
    }
  };
}

export default async function CatchAllPage({
  params
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const rawPath = slugSegmentsToRawPath(slug);
  const parsed = parseRoutePath(rawPath, 'en');

  if (
    parsed.kind === 'not-found' ||
    (parsed.kind === 'tool' && !getKnownToolSlugs().has(parsed.slug))
  ) {
    notFound();
  }

  const initialDict = parsed.locale === 'en' ? undefined : getLocaleDict(parsed.locale);

  return (
    <App
      initialPath={rawPath}
      initialLocale={parsed.locale}
      initialDict={initialDict}
    />
  );
}
