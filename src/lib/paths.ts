/**
 * Every internal link goes through href(), so the base path lives in one place.
 *
 *   href()                -> "/"            (or "/preview/")
 *   href('work/foo/')     -> "/work/foo/"   (or "/preview/work/foo/")
 *   href('#work')         -> "/#work"       (or "/preview/#work")
 */
const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export function href(path = ''): string {
  return base + path.replace(/^\/+/, '');
}

/** Absolute URL for head tags that need one (canonical, Open Graph, sitemap). */
export function absoluteUrl(path: string, siteUrl: URL | undefined): string {
  return new URL(href(path), siteUrl).toString();
}
