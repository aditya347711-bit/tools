export function isExtensionRuntime(): boolean {
  return false;
}

export function resolveAssetUrl(assetPath: string): string {
  const clean = assetPath.replace(/^\/+/, '');
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${clean}`;
}
