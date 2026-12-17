import type { APIRoute } from 'astro';
import { absoluteUrl } from '../lib/paths';

/** Generated, not a static file, because the sitemap address depends on where the site is deployed. */
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('sitemap-index.xml', site)}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
