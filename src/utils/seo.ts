import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import type { CategoryId, LocaleCode, ParsedRoute } from '../types/tool';
import { ALL_LOCALE_CODES, CATEGORY_IDS } from './router';

export interface SeoLocaleDict {
  meta?: {
    homeTitle?: string;
    homeDescription?: string;
  };
  nav?: Record<string, string>;
  categories?: Record<string, { name?: string; description?: string }>;
  tools?: Record<string, { name?: string; shortDesc?: string }>;
}

interface ProgressData {
  tools?: Record<string, { category?: CategoryId; milestone?: string; status?: string }>;
}

const CATEGORY_SEARCH_INTENT_KEYWORDS: Record<CategoryId, readonly string[]> = {
  images: [
    'online image converter',
    'free image editor',
    'compress image without upload',
    'resize photo online',
    'remove exif metadata',
    'png jpg webp converter'
  ],
  pdf: [
    'free pdf tools online',
    'merge pdf without upload',
    'compress pdf online free',
    'split pdf pages',
    'pdf editor offline',
    'pdf converter browser'
  ],
  data: [
    'json formatter online',
    'csv to json converter',
    'json validator',
    'data workbench browser',
    'sql formatter online',
    'yaml json converter'
  ],
  developer: [
    'developer tools online',
    'base64 encode decode online',
    'regex tester online',
    'jwt decoder',
    'code formatter minifier',
    'hash generator online'
  ],
  text: [
    'online text tools',
    'word counter free',
    'case converter online',
    'text diff checker',
    'markdown editor preview',
    'online latex editor'
  ],
  design: [
    'color converter hex rgb hsl oklch',
    'wcag contrast checker',
    'css gradient generator',
    'svg optimizer online',
    'color palette generator'
  ],
  files: [
    'zip extractor online',
    'create zip in browser',
    'hex viewer online',
    'file type detector',
    'batch file renamer'
  ],
  utilities: [
    'unit converter online',
    'qr code generator free',
    'barcode generator',
    'emi loan sip calculator',
    'online timer stopwatch'
  ],
  media: [
    'online audio editor',
    'audio trimmer browser',
    'audio spectrogram',
    'video to gif converter',
    'client side audio converter'
  ],
  business: [
    'free invoice generator pdf',
    'receipt maker online',
    'quote generator free',
    'roi margin calculator',
    'expense report template'
  ],
  security: [
    'aes 256 encryption online',
    'encrypt file in browser',
    'password generator strong',
    'totp 2fa generator',
    'rsa ssh key generator'
  ],
  social: [
    'social media image resizer',
    'youtube thumbnail resizer',
    'instagram post size maker',
    'x thread splitter',
    'open graph preview generator'
  ]
};

const INFO_PAGE_KEYWORDS: Record<
  'recent' | 'favorites' | 'career' | 'contact' | 'privacy' | 'settings',
  readonly string[]
> = {
  recent: ['recently used tools', 'tool history', 'quick access browser tools', 'toolbox recent'],
  favorites: ['favorite browser tools', 'saved online tools', 'bookmarked utilities', 'toolbox favorites'],
  career: ['sponsor toolbox', 'developer sponsorships', 'browser tools collaboration'],
  contact: ['contact toolbox', 'feedback bug report', 'toolbox support'],
  privacy: [
    'zero upload tools',
    'client side privacy tools',
    'offline browser tools privacy',
    'no tracking web tools'
  ],
  settings: ['toolbox settings', 'dark mode', 'language selector rtl', 'clear local storage']
};

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'your',
  'directly',
  'browser',
  'locally',
  'local',
  'zero',
  'uploads',
  'upload',
  'free',
  'tool',
  'tools',
  'using',
  'that',
  'this',
  'without',
  'leaving',
  'device',
  'client',
  'side',
  '100%'
]);

let cachedProgressTools: Record<string, { category?: CategoryId }> | null = null;

function getProgressTools(): Record<string, { category?: CategoryId }> {
  if (!cachedProgressTools) {
    try {
      const raw = JSON.parse(
        fs.readFileSync(path.join(process.cwd(), 'specs', 'progress.json'), 'utf8')
      ) as ProgressData;
      cachedProgressTools = raw.tools ?? {};
    } catch {
      cachedProgressTools = {};
    }
  }
  return cachedProgressTools;
}

function getToolCategory(slug: string): CategoryId {
  return getProgressTools()[slug]?.category ?? 'utilities';
}

function getToolSlugsForCategory(category: CategoryId): string[] {
  const map = getProgressTools();
  const slugs: string[] = [];
  for (const [slug, info] of Object.entries(map)) {
    if (info.category === category) {
      slugs.push(slug);
    }
  }
  return slugs;
}

export function titleCaseSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function dedupeKeywords(items: Array<string | undefined | null>, maxCount = 24): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    if (!item) continue;
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= maxCount) break;
  }
  return out;
}

function extractTermsFromDesc(shortDesc: string): string[] {
  return shortDesc
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    .slice(0, 8);
}

function buildToolKeywords(
  slug: string,
  toolName: string,
  shortDesc: string,
  category: CategoryId,
  categoryName: string
): string[] {
  const lowerName = toolName.toLowerCase();
  const slugWords = slug.replace(/-/g, ' ');
  const descTerms = extractTermsFromDesc(shortDesc);
  const catSynonyms = CATEGORY_SEARCH_INTENT_KEYWORDS[category] ?? [];

  return dedupeKeywords([
    toolName,
    `${lowerName} online`,
    `${lowerName} free`,
    `free ${lowerName}`,
    `${lowerName} without upload`,
    `offline ${lowerName}`,
    `browser ${lowerName}`,
    slugWords,
    `${slugWords} online`,
    categoryName,
    `${categoryName} tool`,
    ...descTerms,
    ...catSynonyms.slice(0, 4),
    'no upload tool',
    '100% client side'
  ]);
}

function buildCategoryKeywords(
  category: CategoryId,
  categoryName: string,
  slugs: readonly string[],
  dict: SeoLocaleDict,
  enDict: SeoLocaleDict
): string[] {
  const sampleNames = slugs
    .slice(0, 8)
    .map((s) => dict.tools?.[s]?.name || enDict.tools?.[s]?.name || titleCaseSlug(s));

  return dedupeKeywords([
    categoryName,
    `${categoryName} tools`,
    `free ${categoryName.toLowerCase()} tools online`,
    `offline ${categoryName.toLowerCase()} tools`,
    `private ${categoryName.toLowerCase()} tools`,
    ...CATEGORY_SEARCH_INTENT_KEYWORDS[category],
    ...sampleNames
  ]);
}

export function buildPageMetadata({
  parsed,
  rawPath,
  siteOrigin,
  dict,
  enDict
}: {
  parsed: ParsedRoute;
  rawPath: string;
  siteOrigin: string;
  dict: SeoLocaleDict;
  enDict: SeoLocaleDict;
}): Metadata {
  const locale = parsed.locale;
  const canonicalRoute =
    locale === 'en'
      ? rawPath
      : rawPath === `/${locale}/`
        ? '/'
        : rawPath.slice(locale.length + 1) || '/';

  let title = dict.meta?.homeTitle || enDict.meta?.homeTitle || 'ToolBox — 548+ Free Offline Browser Tools';
  let description =
    dict.meta?.homeDescription ||
    enDict.meta?.homeDescription ||
    'Images, PDFs, data, code, files, and LaTeX processed 100% locally in your browser.';
  let keywords: string[] = dedupeKeywords([
    'free online tools',
    'offline browser tools',
    'privacy first web tools',
    'no upload pdf tools',
    'image converter online',
    'json formatter',
    'base64 encoder decoder',
    'qr code generator',
    'latex editor online',
    'video audio editor browser',
    'client side utilities',
    'toolbox',
    ...CATEGORY_IDS.map(
      (id) => dict.categories?.[id]?.name || enDict.categories?.[id]?.name || id
    )
  ]);

  if (parsed.kind === 'home') {
    description = `${description} 548+ free offline tools for PDF, images, data, code, files, security, media, and LaTeX.`;
  } else if (parsed.kind === 'tool') {
    const category = getToolCategory(parsed.slug);
    const toolEntry = dict.tools?.[parsed.slug] || enDict.tools?.[parsed.slug];
    const name = toolEntry?.name || titleCaseSlug(parsed.slug);
    const shortDesc =
      toolEntry?.shortDesc ||
      `Free offline ${name} running directly in your browser with ToolBox. Nothing leaves your device.`;
    const catName =
      dict.categories?.[category]?.name ||
      enDict.categories?.[category]?.name ||
      titleCaseSlug(category);

    title = locale === 'en' ? `${name} Online Free — ToolBox` : `${name} — ToolBox`;
    description = `${shortDesc} 100% free, private, and offline in your browser — zero file uploads.`;
    keywords = buildToolKeywords(parsed.slug, name, shortDesc, category, catName);
  } else if (parsed.kind === 'category') {
    const catName =
      dict.categories?.[parsed.category]?.name ||
      enDict.categories?.[parsed.category]?.name ||
      titleCaseSlug(parsed.category);
    const catDesc =
      dict.categories?.[parsed.category]?.description ||
      enDict.categories?.[parsed.category]?.description ||
      '';
    const slugs = getToolSlugsForCategory(parsed.category);
    title =
      locale === 'en'
        ? `${catName} Tools Online Free (${slugs.length} Tools) — ToolBox`
        : `${catName} (${slugs.length}) — ToolBox`;
    description = `${catDesc ? `${catDesc} ` : ''}${slugs.length} free offline ${catName.toLowerCase()} tools processed 100% locally in your browser with zero uploads.`;
    keywords = buildCategoryKeywords(parsed.category, catName, slugs, dict, enDict);
  } else if (parsed.kind !== 'not-found') {
    const label =
      dict.nav?.[parsed.kind] || enDict.nav?.[parsed.kind] || titleCaseSlug(parsed.kind);
    title = `${label} — ToolBox`;
    description = `${label} on ToolBox — 548+ private, 100% offline browser tools with zero server uploads.`;
    keywords = dedupeKeywords([
      label,
      `${label} ToolBox`,
      ...INFO_PAGE_KEYWORDS[parsed.kind],
      'free offline browser tools'
    ]);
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
    keywords,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1
      }
    },
    alternates: {
      canonical: canonicalUrl,
      languages
    },
    openGraph: {
      type: 'website',
      siteName: 'ToolBox',
      locale,
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: `${siteOrigin}/og.png`,
          width: 1200,
          height: 630,
          alt: title
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      creator: '@arorabuilds',
      title,
      description,
      images: [`${siteOrigin}/og.png`]
    }
  };
}

export function buildPageJsonLd({
  parsed,
  rawPath,
  siteOrigin,
  dict,
  enDict
}: {
  parsed: ParsedRoute;
  rawPath: string;
  siteOrigin: string;
  dict: SeoLocaleDict;
  enDict: SeoLocaleDict;
}): Array<Record<string, unknown>> {
  const locale: LocaleCode = parsed.locale;
  const prefix = locale === 'en' ? '' : `/${locale}`;
  const pageUrl = `${siteOrigin}${rawPath}`;
  const homeUrl = `${siteOrigin}${prefix || '/'}`;
  const homeName = dict.nav?.home || enDict.nav?.home || 'Home';

  if (parsed.kind === 'home') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'ToolBox',
        url: homeUrl,
        inLanguage: locale,
        description: dict.meta?.homeDescription || enDict.meta?.homeDescription || '',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${homeUrl}?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'ToolBox',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        url: homeUrl,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Tool Categories',
        itemListElement: CATEGORY_IDS.map((id, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: dict.categories?.[id]?.name || enDict.categories?.[id]?.name || titleCaseSlug(id),
          url: `${siteOrigin}${prefix}/${id}/`
        }))
      }
    ];
  }

  if (parsed.kind === 'category') {
    const catName =
      dict.categories?.[parsed.category]?.name ||
      enDict.categories?.[parsed.category]?.name ||
      titleCaseSlug(parsed.category);
    const catDesc =
      dict.categories?.[parsed.category]?.description ||
      enDict.categories?.[parsed.category]?.description ||
      '';
    const slugs = getToolSlugsForCategory(parsed.category);

    return [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `${catName} — ToolBox`,
        description: catDesc,
        url: pageUrl,
        inLanguage: locale
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeName, item: homeUrl },
          { '@type': 'ListItem', position: 2, name: catName, item: pageUrl }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: catName,
        numberOfItems: slugs.length,
        itemListElement: slugs.slice(0, 30).map((slug, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name:
            dict.tools?.[slug]?.name ||
            enDict.tools?.[slug]?.name ||
            titleCaseSlug(slug),
          url: `${siteOrigin}${prefix}/tools/${slug}/`
        }))
      }
    ];
  }

  if (parsed.kind === 'tool') {
    const category = getToolCategory(parsed.slug);
    const toolEntry = dict.tools?.[parsed.slug] || enDict.tools?.[parsed.slug];
    const name = toolEntry?.name || titleCaseSlug(parsed.slug);
    const shortDesc =
      toolEntry?.shortDesc ||
      `Free offline ${name} running directly in your browser with ToolBox.`;
    const catName =
      dict.categories?.[category]?.name ||
      enDict.categories?.[category]?.name ||
      titleCaseSlug(category);
    const catUrl = `${siteOrigin}${prefix}/${category}/`;

    return [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name,
        description: shortDesc,
        url: pageUrl,
        inLanguage: locale,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript and WebAssembly',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeName, item: homeUrl },
          { '@type': 'ListItem', position: 2, name: catName, item: catUrl },
          { '@type': 'ListItem', position: 3, name, item: pageUrl }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `How do I use ${name} online?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${shortDesc} Add or paste your input, adjust options locally in your browser, and copy or download your result instantly.`
            }
          },
          {
            '@type': 'Question',
            name: `Does ${name} upload my files to a server?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Everything runs 100% locally inside your browser tab using Web APIs and bundled WebAssembly. Zero files are ever uploaded.'
            }
          },
          {
            '@type': 'Question',
            name: `Is ${name} free and available offline?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. ToolBox is completely free with no sign-up, and works offline in your browser after loading.'
            }
          }
        ]
      }
    ];
  }

  if (parsed.kind !== 'not-found') {
    const label =
      dict.nav?.[parsed.kind] || enDict.nav?.[parsed.kind] || titleCaseSlug(parsed.kind);
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${label} — ToolBox`,
        url: pageUrl,
        inLanguage: locale
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeName, item: homeUrl },
          { '@type': 'ListItem', position: 2, name: label, item: pageUrl }
        ]
      }
    ];
  }

  return [];
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
