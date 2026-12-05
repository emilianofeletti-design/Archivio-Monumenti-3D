/**
 * Resolves project-relative asset paths (e.g. "/src/assets/images/...") so they
 * load reliably in Vite dev ("/"), root domains, and GitHub Pages project subpaths
 * (e.g. "https://username.github.io/repo-name/") when built with `base: './'`.
 */
export function resolveAssetUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/i.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
