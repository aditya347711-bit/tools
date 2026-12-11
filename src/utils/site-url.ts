export function getSiteOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, '');
  }
  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) {
    return prodHost.startsWith('http') ? prodHost.replace(/\/+$/, '') : `https://${prodHost}`;
  }
  const previewHost = process.env.VERCEL_URL?.trim();
  if (previewHost) {
    return previewHost.startsWith('http') ? previewHost.replace(/\/+$/, '') : `https://${previewHost}`;
  }
  return 'https://jellykitsite.github.io';
}
