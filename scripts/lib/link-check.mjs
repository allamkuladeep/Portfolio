/**
 * Crawls a built site from its home page and its 404 page and reports every
 * broken link and anchor. Used by check-links.mjs and check-base-path.mjs.
 */
import { LinkChecker, LinkState } from 'linkinator';
import { startServer } from '../serve.mjs';
import { siteUrl } from './site.mjs';

/** Links that are not checked. Each one needs a reason. */
const SKIP = [
  // LinkedIn answers automated requests with status 999, whether or not the profile exists.
  '^https://www\\.linkedin\\.com/',
];

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @param {{ dir: string, base: string }} options
 * @returns {Promise<{ passed: boolean, checked: number, skipped: number, broken: { url: string, status?: number, parent?: string }[] }>}
 */
export async function checkLinks({ dir, base }) {
  const server = await startServer({ dir, base });
  try {
    const result = await new LinkChecker().check({
      path: [server.url, `${server.url}404.html`],
      recurse: true,
      checkFragments: true,
      linksToSkip: SKIP,
      // Canonical and Open Graph tags name the public address. Check them against this build instead.
      urlRewriteExpressions: [
        { pattern: new RegExp(`^${escapeRegExp(siteUrl)}(?=[/?#]|$)`), replacement: server.origin },
      ],
      retry: true,
      timeout: 20_000,
    });
    const inState = (state) => result.links.filter((link) => link.state === state);
    return {
      passed: result.passed,
      checked: inState(LinkState.OK).length,
      skipped: inState(LinkState.SKIPPED).length,
      broken: inState(LinkState.BROKEN).map(({ url, status, parent }) => ({
        url: url.replace(server.origin, ''),
        status,
        parent: parent?.replace(server.origin, ''),
      })),
    };
  } finally {
    await server.close();
  }
}

/** Prints the result. Returns true when nothing is broken. */
export function report(label, { passed, checked, skipped, broken }) {
  for (const link of broken) {
    console.error(`  BROKEN ${link.url} (status ${link.status ?? 'none'}) on ${link.parent ?? 'the start page'}`);
  }
  const summary = `${label}: ${checked} links and anchors OK, ${skipped} skipped, ${broken.length} broken.`;
  if (passed && broken.length === 0) console.log(summary);
  else console.error(summary);
  return passed && broken.length === 0;
}
