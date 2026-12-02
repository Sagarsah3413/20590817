/**
 * Prefix root-relative public/ paths with Vite's BASE_URL so assets load
 * both at '/' (local dev, Vercel, Netlify) and at subpaths like '/20590817/' (GitHub Pages).
 */
export function resolveAssetUrl(path, baseUrl = import.meta.env?.BASE_URL ?? '/') {
  if (!path || /^(https?:|data:|blob:)/i.test(path)) return path;
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  if (path.startsWith(base)) return path;
  return `${base}${path.replace(/^\/+/, '')}`;
}
