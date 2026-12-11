import { createContext, createElement, useCallback, useContext, type ReactNode } from 'react';
import enDict from './locales/en.json';
import m3_1 from './tools/m3_1.json';
import m3_2 from './tools/m3_2.json';
import m3_3 from './tools/m3_3.json';
import m4_1 from './tools/m4_1.json';
import m4_2 from './tools/m4_2.json';
import m4_3 from './tools/m4_3.json';
import m4_4 from './tools/m4_4.json';
import m4_5 from './tools/m4_5.json';
import m5_1 from './tools/m5_1.json';
import m5_2 from './tools/m5_2.json';
import m5_3 from './tools/m5_3.json';
import m5_4 from './tools/m5_4.json';
import m5_5 from './tools/m5_5.json';
import m6_1 from './tools/m6_1.json';
import m6_2 from './tools/m6_2.json';
import m6_3 from './tools/m6_3.json';
import m7_1 from './tools/m7_1.json';
import m7_2 from './tools/m7_2.json';
import m8_1 from './tools/m8_1.json';
import m8_2 from './tools/m8_2.json';
import m8_3 from './tools/m8_3.json';
import m9_1 from './tools/m9_1.json';
import m9_2 from './tools/m9_2.json';
import m9_3 from './tools/m9_3.json';
import m9_4 from './tools/m9_4.json';
import m10_1 from './tools/m10_1.json';
import m10_2 from './tools/m10_2.json';
import type { LocaleCode } from '../types/tool';
import { setSavedLocale, usePreferences } from '../state/preferences';
import { isRtlLocaleCode, isValidLocale } from '../utils/router';

export interface LocaleInfo {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LOCALES: readonly LocaleInfo[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', dir: 'ltr' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', dir: 'ltr' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish', dir: 'ltr' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', dir: 'ltr' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', dir: 'ltr' },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', dir: 'ltr' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', dir: 'ltr' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl' },
  { code: 'bho', nativeName: 'भोजपुरी', englishName: 'Bhojpuri', dir: 'ltr' },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili', dir: 'ltr' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', dir: 'ltr' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' }
] as const;

export type LocaleDict = typeof enDict & {
  tools: Record<string, { name: string; shortDesc?: string }>;
};

const loadedLocales = new Map<LocaleCode, Partial<LocaleDict>>([['en', enDict as LocaleDict]]);

const mergedEnglishTools: Record<string, { name: string; shortDesc?: string }> = {
  ...((enDict as LocaleDict).tools || {}),
  ...m3_1,
  ...m3_2,
  ...m3_3,
  ...m4_1,
  ...m4_2,
  ...m4_3,
  ...m4_4,
  ...m4_5,
  ...m5_1,
  ...m5_2,
  ...m5_3,
  ...m5_4,
  ...m5_5,
  ...m6_1,
  ...m6_2,
  ...m6_3,
  ...m7_1,
  ...m7_2,
  ...m8_1,
  ...m8_2,
  ...m8_3,
  ...m9_1,
  ...m9_2,
  ...m9_3,
  ...m9_4,
  ...m10_1,
  ...m10_2
};

// Dynamic chunk loader map for non-English locale JSON bundles
const localeImporters: Partial<Record<LocaleCode, () => Promise<{ default: Partial<LocaleDict> }>>> = {
  zh: () => import('./locales/zh.json'),
  ja: () => import('./locales/ja.json'),
  es: () => import('./locales/es.json'),
  fr: () => import('./locales/fr.json'),
  de: () => import('./locales/de.json'),
  hi: () => import('./locales/hi.json'),
  pt: () => import('./locales/pt.json'),
  ru: () => import('./locales/ru.json'),
  te: () => import('./locales/te.json'),
  ta: () => import('./locales/ta.json'),
  pl: () => import('./locales/pl.json'),
  nl: () => import('./locales/nl.json'),
  kn: () => import('./locales/kn.json'),
  vi: () => import('./locales/vi.json'),
  id: () => import('./locales/id.json'),
  ur: () => import('./locales/ur.json'),
  bho: () => import('./locales/bho.json'),
  mai: () => import('./locales/mai.json'),
  ko: () => import('./locales/ko.json'),
  bn: () => import('./locales/bn.json'),
  ar: () => import('./locales/ar.json')
};

export function registerLocaleDict(locale: LocaleCode, dict: Partial<LocaleDict> | null | undefined): void {
  if (dict && !loadedLocales.has(locale)) {
    loadedLocales.set(locale, dict);
  }
}

export function getLoadedLocaleDict(locale: LocaleCode): Partial<LocaleDict> | undefined {
  return loadedLocales.get(locale);
}

export async function loadLocaleBundle(locale: LocaleCode): Promise<Partial<LocaleDict> | undefined> {
  if (loadedLocales.has(locale)) return loadedLocales.get(locale);
  const importer = localeImporters[locale];
  if (!importer) return undefined;
  try {
    const mod = await importer();
    if (mod?.default) {
      loadedLocales.set(locale, mod.default);
      return mod.default;
    }
  } catch {
    // Fallback gracefully to English
  }
  return undefined;
}

export function getLocale(): LocaleCode {
  if (typeof document !== 'undefined' && isValidLocale(document.documentElement.lang)) {
    return document.documentElement.lang;
  }
  return 'en';
}

export async function setLocale(locale: LocaleCode): Promise<void> {
  await loadLocaleBundle(locale);
  setSavedLocale(locale);
}

export function isRtlLocale(locale?: LocaleCode): boolean {
  return isRtlLocaleCode(locale ?? getLocale());
}

export function titleCaseSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => {
      if (/^(pdf|csv|tsv|json|yaml|xml|html|css|js|sql|svg|png|jpg|webp|avif|gif|ico|bmp|url|jwt|ip|ipv6|cidr|utm|http|api|totp|rsa|ssh|qr|ean|upc|dpi|bmi|roi|roas|cpc|cpm|ctr|emi|cagr|sip|vat|exif|mp3|wav)$/i.test(word)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function getNested(obj: unknown, keyPath: string): unknown {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = keyPath.split('.');
  let curr: unknown = obj;
  for (const part of parts) {
    if (!curr || typeof curr !== 'object' || !(part in curr)) return undefined;
    curr = (curr as Record<string, unknown>)[part];
  }
  return curr;
}

export function translate(
  locale: LocaleCode,
  key: string,
  vars?: Record<string, string | number>
): string {
  const activeDict = loadedLocales.get(locale);
  const raw =
    getNested(activeDict, key) ?? getNested(enDict, key) ?? key;

  if (typeof raw !== 'string') return key;
  if (!vars) return raw;

  return raw.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}

export function getToolMeta(
  slug: string,
  locale: LocaleCode = getLocale()
): { name: string; shortDesc: string } {
  const activeDict = loadedLocales.get(locale) as LocaleDict | undefined;
  const localizedEntry = locale === 'en' ? undefined : activeDict?.tools?.[slug];
  const fallbackEntry = mergedEnglishTools[slug];
  const name = localizedEntry?.name || fallbackEntry?.name || titleCaseSlug(slug);
  const shortDesc =
    localizedEntry?.shortDesc ||
    fallbackEntry?.shortDesc ||
    `Run ${name} locally in your browser with zero uploads.`;
  return { name, shortDesc };
}

const RouteLocaleContext = createContext<LocaleCode | null>(null);

export function LocaleProvider({
  locale,
  children
}: {
  locale: LocaleCode;
  children: ReactNode;
}) {
  return createElement(RouteLocaleContext.Provider, { value: locale }, children);
}

export function useT() {
  const routeLocale = useContext(RouteLocaleContext);
  const { locale: prefLocale } = usePreferences();
  const locale = routeLocale ?? prefLocale;

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale]
  );

  const toolMeta = useCallback(
    (slug: string) => getToolMeta(slug, locale),
    [locale]
  );

  return {
    t,
    locale,
    isRtl: isRtlLocaleCode(locale),
    toolMeta,
    setLocale
  };
}
