import type { MetadataRoute } from 'next';
import { getSiteOrigin } from '../utils/site-url';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const siteOrigin = getSiteOrigin();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/_next/']
      }
    ],
    sitemap: `${siteOrigin}/sitemap.xml`
  };
}
