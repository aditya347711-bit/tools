import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { ALL_LOCALE_CODES } from '../utils/router';
import { getSiteOrigin } from '../utils/site-url';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteOrigin = getSiteOrigin();
  const routes = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'specs', 'routes.json'), 'utf8')
  ) as string[];

  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of ALL_LOCALE_CODES) {
    const isEn = locale === 'en';
    for (const route of routes) {
      const localizedPath = isEn ? route : route === '/' ? `/${locale}/` : `/${locale}${route}`;
      const isHome = route === '/';
      const isTool = route.startsWith('/tools/');
      const isInfo =
        route === '/recent/' ||
        route === '/favorites/' ||
        route === '/career/' ||
        route === '/contact/' ||
        route === '/privacy/' ||
        route === '/settings/';

      let priority = 0.8;
      let changeFrequency: 'daily' | 'weekly' | 'monthly' = 'weekly';

      if (isHome) {
        priority = isEn ? 1.0 : 0.9;
        changeFrequency = 'daily';
      } else if (isTool) {
        priority = isEn ? 0.9 : 0.7;
        changeFrequency = 'weekly';
      } else if (isInfo) {
        priority = isEn ? 0.6 : 0.5;
        changeFrequency = 'monthly';
      } else {
        // Category page
        priority = isEn ? 0.9 : 0.8;
        changeFrequency = 'weekly';
      }

      entries.push({
        url: `${siteOrigin}${localizedPath}`,
        lastModified,
        changeFrequency,
        priority
      });
    }
  }

  return entries;
}
