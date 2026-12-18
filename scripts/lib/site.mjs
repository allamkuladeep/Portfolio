/**
 * Where the site lives, read from the same environment variables as site.config.ts,
 * for the scripts that check the build output.
 */

const env = (key) => process.env[key]?.trim() || undefined;

/** "/", "/preview" and "preview/" all become a path with a slash at both ends. */
export const withSlashes = (path) => {
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
};

/** Origin the pages name in their canonical and Open Graph tags. */
export const siteUrl = (env('SITE_URL') ?? 'http://localhost:4321').replace(/\/+$/, '');

/** Path the site is served under. */
export const basePath = withSlashes(env('BASE_PATH') ?? '/');
