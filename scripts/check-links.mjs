/**
 * Gate: link check. Fails when the built site has a broken link or anchor.
 * External links are checked too, except the ones listed in lib/link-check.mjs.
 *
 *   node scripts/check-links.mjs
 */
import { checkLinks, report } from './lib/link-check.mjs';
import { basePath } from './lib/site.mjs';

const ok = report('Link check', await checkLinks({ dir: 'dist', base: basePath }));
process.exit(ok ? 0 : 1);
