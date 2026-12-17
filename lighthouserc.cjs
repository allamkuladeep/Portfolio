/**
 * Gate: Lighthouse. Three pages, three runs each, and the median must score 95
 * or more in all four categories.
 *
 * Lighthouse's default settings are the mobile ones: a phone-sized screen and a
 * throttled network and CPU. Nothing here changes them. Reports stay on disk in
 * .lighthouseci/ and are not uploaded anywhere.
 */

const base = (() => {
  const trimmed = (process.env.BASE_PATH ?? '/').trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
})();
const port = 4330;
const root = `http://localhost:${port}${base}`;
const atLeast95 = ['error', { minScore: 0.95, aggregationMethod: 'median' }];

module.exports = {
  ci: {
    collect: {
      startServerCommand: `node scripts/serve.mjs --port ${port}`,
      startServerReadyPattern: 'Serving',
      url: [
        root,
        // The case study with the interactive diagram, which is the heaviest page.
        `${root}work/enterprise-rag-platform/`,
        `${root}built/`,
      ],
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'categories:performance': atLeast95,
        'categories:accessibility': atLeast95,
        'categories:best-practices': atLeast95,
        'categories:seo': atLeast95,
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci/report',
    },
  },
};
