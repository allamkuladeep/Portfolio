/**
 * Smoke test and accessibility scan of the built site in dist/.
 * Each block names the requirement it checks (.kiro/specs/portfolio-site/requirements.md).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../site.config';
import { gates } from '../src/data/gates';
import { profile } from '../src/data/profile';
import { ragStages } from '../src/data/rag-stages';

const DIST = 'dist';
const PHONE = { width: 360, height: 640 };
const DESKTOP = { width: 1280, height: 800 };
const LIGHT_PAPER = 'rgb(246, 242, 234)';
const DARK_PAPER = 'rgb(22, 21, 18)';

/** Every built page, as a path under the site root: "", "built/", "work/<name>/", "404.html". */
function findPages(dir: string, prefix = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return entry.name.startsWith('_') ? [] : findPages(join(dir, entry.name), `${prefix}${entry.name}/`);
    }
    if (entry.name === 'index.html') return [prefix];
    return entry.name.endsWith('.html') ? [`${prefix}${entry.name}`] : [];
  });
}

const htmlOf = (path: string): string =>
  readFileSync(join(DIST, path.endsWith('.html') ? path : `${path}index.html`), 'utf8');

const pages = existsSync(DIST) ? findPages(DIST).sort() : [];
const indexed = pages.filter((path) => path !== '404.html');
const caseStudyPages = pages.filter((path) => path.startsWith('work/'));
/** Pages with a React island. Only these may load JavaScript files. */
const islandPages = pages.filter((path) => htmlOf(path).includes('<astro-island'));
const ragPage = islandPages[0] ?? '';
const label = (path: string): string => `/${path}`;
const publicUrl = (path: string): string => `${site.url}${site.base}${path}`;

/** The five case studies the brief names, in its order (R2.1). */
const FEATURED = [
  'Enterprise RAG platform',
  'Spec-driven AI-SDLC harness',
  'Evolve platform re-architecture',
  'Smart metering at Accenture',
  'Facilisight Manager at 75F',
];

/** Records what a page loads and logs, from before it starts loading. */
function watch(page: Page, baseURL: string) {
  const origin = new URL(baseURL).origin;
  const seen = { offOrigin: [] as string[], scripts: [] as string[], errors: [] as string[] };
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
    if (url.origin !== origin) seen.offOrigin.push(request.url());
    if (request.resourceType() === 'script') seen.scripts.push(url.pathname);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') seen.errors.push(message.text());
  });
  page.on('pageerror', (error) => seen.errors.push(error.message));
  return seen;
}

/** Scrolls the island into view, which is what makes it load, and waits until its nodes are buttons. */
async function hydrate(page: Page) {
  if ((await page.locator('astro-island').count()) === 0) return;
  await page.locator('.rag').scrollIntoViewIfNeeded();
  await expect(page.locator('.rag-node[role="button"]')).toHaveCount(ragStages.length);
}

test('the build has the expected pages', () => {
  expect(pages).toContain('');
  expect(pages).toContain('built/');
  expect(pages).toContain('404.html');
  expect(caseStudyPages.length).toBeGreaterThanOrEqual(FEATURED.length);
  expect(islandPages).toHaveLength(1);
});

// ── Every page: R1.3, R6.2, R6.3, R7.1, R7.2, R8.1, R8.2 ────────────────────

for (const path of pages) {
  test.describe(`page ${label(path)}`, () => {
    test('has its head tags, landmarks, and contact links', async ({ page, baseURL }) => {
      const seen = watch(page, baseURL!);
      const response = await page.goto(`./${path}`);
      expect(response?.status()).toBe(200);

      // R7.1, R7.2
      await expect(page).toHaveTitle(/\S/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', publicUrl(path));
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', publicUrl(path));
      // The 404 page stays out of search results.
      await expect(page.locator('meta[name="robots"][content="noindex"]')).toHaveCount(path === '404.html' ? 1 : 0);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /\S/);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /\S/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', publicUrl('og.png'));
      await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
      await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');

      // R6.3
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('banner')).toHaveCount(1);
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.getByRole('contentinfo')).toHaveCount(1);
      await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();

      // R1.3, and the footer colophon
      const footer = page.getByRole('contentinfo');
      await expect(footer.locator(`a[href="mailto:${site.email}"]`)).toBeVisible();
      await expect(footer.locator(`a[href="${site.linkedinUrl}"]`)).toBeVisible();
      await expect(footer.locator(`a[href="${site.base}built/"]`)).toBeVisible();

      // R6.2: the skip link is the first stop and moves focus to the content.
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'Skip to content' });
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(page.locator('main')).toBeFocused();

      // R8.1, R8.2
      await hydrate(page);
      expect(seen.offOrigin, 'requests that left the origin').toEqual([]);
      expect(seen.errors, 'console errors').toEqual([]);
      if (islandPages.includes(path)) {
        expect(seen.scripts.length).toBeGreaterThan(0);
        expect(seen.scripts.every((script) => script.startsWith(`${site.base}_astro/`))).toBe(true);
      } else {
        expect(seen.scripts, 'script files on a page with no island').toEqual([]);
      }
    });

    // R5.5, and the design system in design.md section 3: six sizes, 13px minimum, no double rules.
    for (const viewport of [PHONE, DESKTOP]) {
      test(`fits and keeps to the type scale at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(`./${path}`);
        await hydrate(page);
        const measured = await page.evaluate(() => {
          const sizes = new Set<number>();
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const element = walker.currentNode.parentElement;
            if (!walker.currentNode.textContent?.trim() || !element) continue;
            if (element.closest('script, style, noscript')) continue;
            const style = getComputedStyle(element);
            if (style.display === 'none' || element.getClientRects().length === 0) continue;
            sizes.add(parseFloat(style.fontSize));
          }
          const doubleRules = [...document.querySelectorAll('*')].filter((element) => {
            const style = getComputedStyle(element);
            return [style.borderTopStyle, style.borderRightStyle, style.borderBottomStyle, style.borderLeftStyle].includes(
              'double',
            );
          }).length;
          const root = document.documentElement;
          return { sizes: [...sizes].sort((a, b) => a - b), doubleRules, overflow: root.scrollWidth - root.clientWidth };
        });
        expect(measured.overflow, 'horizontal overflow in pixels').toBeLessThanOrEqual(0);
        expect(measured.sizes.length, `text sizes in use: ${measured.sizes.join(', ')}`).toBeLessThanOrEqual(6);
        expect(measured.sizes[0]).toBeGreaterThanOrEqual(13);
        expect(measured.doubleRules).toBe(0);
      });
    }

    // R6: axe in both themes, at phone and desktop widths.
    for (const colorScheme of ['light', 'dark'] as const) {
      for (const viewport of [PHONE, DESKTOP]) {
        test(`passes axe in the ${colorScheme} theme at ${viewport.width}px`, async ({ page }) => {
          await page.emulateMedia({ colorScheme });
          await page.setViewportSize(viewport);
          await page.goto(`./${path}`);
          await expect(page.locator('body')).toHaveCSS(
            'background-color',
            colorScheme === 'dark' ? DARK_PAPER : LIGHT_PAPER,
          );
          await hydrate(page);
          const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          const violations = results.violations.map(
            (violation) => `${violation.id} (${violation.nodes.length}): ${violation.nodes[0]?.html ?? ''}`,
          );
          expect(violations).toEqual([]);
        });
      }
    }
  });
}

test('titles and descriptions are unique (R7.1)', async ({ page }) => {
  const titles: string[] = [];
  const descriptions: string[] = [];
  for (const path of pages) {
    await page.goto(`./${path}`);
    titles.push(await page.title());
    descriptions.push((await page.locator('meta[name="description"]').getAttribute('content')) ?? '');
  }
  expect(new Set(titles).size).toBe(pages.length);
  expect(new Set(descriptions).size).toBe(pages.length);
});

// ── Home page: R1, R2.1, R3, R7.3 ───────────────────────────────────────────

test.describe('home page on a phone', () => {
  test.use({ viewport: PHONE });

  test('shows the name, the positioning line, and a way to make contact in the first screen (R1.1)', async ({
    page,
  }) => {
    await page.goto('./');
    const name = page.getByRole('banner').getByRole('link', { name: profile.name });
    await expect(name).toBeInViewport({ ratio: 1 });

    const headline = page.getByRole('heading', { level: 1 });
    await expect(headline).toBeInViewport({ ratio: 1 });
    const words = (await headline.innerText()).trim().split(/\s+/);
    expect(words.length).toBeLessThanOrEqual(25);
    expect(words.join(' ')).toBe(`${profile.hero.lead} ${profile.hero.emphasis}`);

    await expect(page.getByRole('banner').getByRole('link', { name: 'Contact' })).toBeInViewport({ ratio: 1 });
    await expect(page.locator(`main a[href="mailto:${site.email}"]`).first()).toBeInViewport({ ratio: 1 });
  });
});

test.describe('home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
  });

  test('gives the three scale figures directly after the hero copy and before the case studies (R1.2)', async ({
    page,
  }) => {
    const strip = page.locator('dl.scale');
    for (const figure of profile.scale) {
      await expect(strip.locator('div', { hasText: figure.value })).toContainText(figure.label);
    }
    await expect(strip).toContainText('100K+');
    await expect(strip).toContainText('10M+');
    await expect(strip).toContainText('1M+');
    const stripBox = await strip.boundingBox();
    const workBox = await page.locator('#work').boundingBox();
    expect(stripBox!.y + stripBox!.height).toBeLessThanOrEqual(workBox!.y);
  });

  test('states each scale figure no more than twice (design revision 2)', async ({ page }) => {
    const text = await page.locator('body').innerText();
    for (const figure of profile.scale) {
      expect(text.split(figure.value).length - 1, `times ${figure.value} appears`).toBeLessThanOrEqual(2);
    }
  });

  test('lists the five case studies in order, before the experience timeline (R2.1)', async ({ page }) => {
    const links = page.locator('#work li h3 a');
    expect((await links.allInnerTexts()).slice(0, FEATURED.length)).toEqual(FEATURED);
    const workBox = await page.locator('#work').boundingBox();
    const experienceBox = await page.locator('#experience').boundingBox();
    expect(workBox!.y).toBeLessThan(experienceBox!.y);
    // Each row links to a page that exists.
    for (const href of await links.evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href') ?? ''))) {
      expect(caseStudyPages.map((path) => `${site.base}${path}`)).toContain(href);
    }
  });

  test('has About, the six skill groups, three roles, the certification, and Contact (R3.1)', async ({ page }) => {
    await expect(page.locator('#about')).toContainText('senior full-stack and cloud engineer');
    await expect(page.locator('#skills > ul > li')).toHaveCount(6);
    for (const group of profile.skills) {
      const row = page.locator('#skills > ul > li', { hasText: group.group });
      await expect(row.locator('.skill-items li')).toHaveCount(group.items.length);
    }
    await expect(page.locator('#experience ol > li')).toHaveCount(3);
    for (const role of profile.experience) {
      await expect(page.locator('#experience')).toContainText(role.employer);
    }
    await expect(page.locator('#certification')).toContainText(profile.certification.name);
    await expect(page.locator('#certification')).toContainText(profile.certification.issuer);
    await expect(page.locator('#contact')).toBeVisible();
  });

  test('links the certification to Credly when the URL is configured (R3.2)', async ({ page }) => {
    const link = page.locator('[data-check="credly-link"]');
    if (site.credlyUrl) {
      await expect(link).toHaveAttribute('href', site.credlyUrl);
      expect(site.credlyUrl).toMatch(/^https:\/\//);
    } else {
      await expect(link).toHaveCount(0);
    }
  });

  test('shows skills as plain lists with no ratings (R3.3)', async ({ page }) => {
    await expect(page.locator('progress, meter, [role="progressbar"], [role="meter"]')).toHaveCount(0);
    expect(await page.locator('#skills').innerText()).not.toMatch(/%|\d\s*\/\s*\d/);
  });

  test('offers email and LinkedIn only as contact (R3.4)', async ({ page }) => {
    const hrefs = await page
      .locator('#contact a')
      .evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href') ?? ''));
    const allowed = [`mailto:${site.email}`, site.linkedinUrl, `${site.base}resume.pdf`];
    expect(hrefs).toContain(`mailto:${site.email}`);
    expect(hrefs).toContain(site.linkedinUrl);
    expect(hrefs.filter((href) => !allowed.includes(href))).toEqual([]);
    await expect(page.locator('form')).toHaveCount(0);
  });

  test('offers the resume as a PDF when the file is in place (R1.4)', async ({ page, request }) => {
    const link = page.locator('[data-check="resume-link"]');
    if (site.hasResume) {
      await expect(link).toHaveAttribute('href', `${site.base}resume.pdf`);
      const response = await request.get('./resume.pdf');
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/pdf');
    } else {
      await expect(link).toHaveCount(0);
    }
  });

  test('carries JSON-LD Person data without a phone number (R7.3, R1.5)', async ({ page }) => {
    const text = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(text ?? '{}');
    expect(data['@type']).toBe('Person');
    expect(data.name).toBe(profile.name);
    expect(data.url).toBe(publicUrl(''));
    expect(data.sameAs).toContain(site.linkedinUrl);
    expect(data).not.toHaveProperty('telephone');
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  });
});

// ── Themes and motion: R5.2, R5.3 ───────────────────────────────────────────

test.describe('themes', () => {
  test('default to the system preference (R5.2)', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('./');
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_PAPER);
    await expect(page.getByRole('button', { name: 'Light theme' })).toBeVisible();

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_PAPER);
    await expect(page.getByRole('button', { name: 'Dark theme' })).toBeVisible();
  });

  test('switch with the toggle, and the choice is remembered (R5.2)', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./');
    await page.getByRole('button', { name: 'Dark theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_PAPER);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.goto('./built/');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_PAPER);

    await page.getByRole('button', { name: 'Light theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_PAPER);
  });
});

test.describe('motion', () => {
  const motionOn = (page: Page) =>
    page.evaluate(() => {
      let longest = 0;
      let animated = 0;
      for (const element of document.querySelectorAll('*')) {
        const style = getComputedStyle(element);
        for (const value of style.transitionDuration.split(',')) {
          const seconds = value.trim().endsWith('ms') ? parseFloat(value) / 1000 : parseFloat(value);
          longest = Math.max(longest, seconds);
        }
        if (style.animationName !== 'none') animated += 1;
      }
      return { longest, animated, scroll: getComputedStyle(document.documentElement).scrollBehavior };
    });

  test('is limited to short state transitions (R5.3)', async ({ page }) => {
    await page.goto(`./${ragPage}`);
    await hydrate(page);
    const motion = await motionOn(page);
    expect(motion.animated).toBe(0);
    expect(motion.longest).toBeGreaterThan(0);
    expect(motion.longest).toBeLessThanOrEqual(0.2);
  });

  test('stops when the system asks for reduced motion (R5.3)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`./${ragPage}`);
    await hydrate(page);
    const motion = await motionOn(page);
    expect(motion.longest).toBe(0);
    expect(motion.scroll).toBe('auto');
  });
});

// ── Case studies: R2.2, R2.3 ────────────────────────────────────────────────

for (const path of caseStudyPages) {
  test(`${label(path)} has Problem, Approach, and Outcome sections (R2.2)`, async ({ page }) => {
    await page.goto(`./${path}`);
    await expect(page.locator('.prose h2')).toHaveText(['Problem', 'Approach', 'Outcome']);
    await expect(page.locator('.figures > div')).not.toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'More case studies' }).getByRole('link')).toHaveCount(2);
  });
}

for (const viewport of [PHONE, DESKTOP]) {
  test(`the first three case studies each have an SVG diagram with a text alternative at ${viewport.width}px (R2.3)`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('./');
    const hrefs = await page
      .locator('#work li h3 a')
      .evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href') ?? ''));
    for (const href of hrefs.slice(0, 3)) {
      await page.goto(href);
      const figure = page.locator('figure');
      await expect(figure).toHaveCount(1);
      // The outer SVG is the one with a label. It is a picture until the stepper hydrates.
      const diagram = figure.locator('svg[aria-label]:visible');
      await expect(diagram).toHaveCount(1);
      await expect(diagram).toHaveAttribute('aria-label', /\S/);
      expect((await figure.locator('figcaption').innerText()).length).toBeGreaterThan(60);
    }
  });
}

// ── RAG stepper: R2.4, R2.5 ─────────────────────────────────────────────────

test.describe('RAG stepper', () => {
  const node = (page: Page, index: number) =>
    page.getByRole('button', { name: `${index + 1} ${ragStages[index]!.name}`, exact: true });
  const panel = (page: Page) => page.locator('.rag-panel');
  const expectStage = async (page: Page, index: number) => {
    const stage = ragStages[index]!;
    await expect(panel(page)).toContainText(`Stage ${index + 1} of ${ragStages.length}`);
    await expect(panel(page)).toContainText(stage.name);
    await expect(panel(page)).toContainText(stage.why);
    await expect(node(page, index)).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('.rag-node[aria-current="step"]')).toHaveCount(1);
  };

  test.beforeEach(async ({ page }) => {
    await page.goto(`./${ragPage}`);
  });

  test('has the six stages the brief names, each with one sentence on why it exists (R2.4)', () => {
    expect(ragStages.map((stage) => stage.name)).toEqual([
      'Ingest',
      'Chunk',
      'Retrieve',
      'Rerank',
      'Cited answer',
      'Evaluation gate',
    ]);
    for (const stage of ragStages) expect(stage.why.length).toBeGreaterThan(40);
  });

  test('starts at stage 1 and shows any stage when its node is clicked (R2.4)', async ({ page }) => {
    await expect(panel(page)).toContainText(ragStages[0]!.why);
    await hydrate(page);
    await expectStage(page, 0);
    for (const index of [3, 5, 1, 0, 2, 4]) {
      await node(page, index).click();
      await expectStage(page, index);
    }
  });

  test('steps through all six stages with Next and Previous, and wraps (R2.4)', async ({ page }) => {
    await hydrate(page);
    const next = page.getByRole('button', { name: 'Next stage' });
    for (let index = 1; index < ragStages.length; index += 1) {
      await next.click();
      await expectStage(page, index);
    }
    await next.click();
    await expectStage(page, 0);
    await page.getByRole('button', { name: 'Previous stage' }).click();
    await expectStage(page, ragStages.length - 1);
  });

  test('works by keyboard (R2.5)', async ({ page }) => {
    await hydrate(page);
    await node(page, 2).focus();
    await page.keyboard.press('Enter');
    await expectStage(page, 2);
    await page.keyboard.press('ArrowRight');
    await expect(node(page, 3)).toBeFocused();
    await expectStage(page, 3);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(node(page, 1)).toBeFocused();
    await expectStage(page, 1);
    await node(page, 5).focus();
    await page.keyboard.press('Space');
    await expectStage(page, 5);
    // The six nodes and the two buttons are tab stops, in order.
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Previous stage' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expectStage(page, 4);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Next stage' })).toBeFocused();
    await page.keyboard.press('Space');
    await expectStage(page, 5);
  });

  for (const viewport of [PHONE, DESKTOP]) {
    test(`does not move the page while stepping at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(`./${ragPage}`);
      await hydrate(page);
      const next = page.getByRole('button', { name: 'Next stage' });
      const position = async () => {
        const box = await next.boundingBox();
        const scrollY = await page.evaluate(() => window.scrollY);
        return Math.round(box!.y + scrollY);
      };
      const start = await position();
      for (let index = 1; index < ragStages.length; index += 1) {
        await next.click();
        await expectStage(page, index);
        expect(await position(), `position of Next at stage ${index + 1}`).toBe(start);
      }
    });
  }

  test.describe('by touch', () => {
    test.use({ hasTouch: true, viewport: PHONE });

    test('steps when a node or a button is tapped (R2.5)', async ({ page }) => {
      await hydrate(page);
      await node(page, 4).tap();
      await expectStage(page, 4);
      await page.getByRole('button', { name: 'Next stage' }).tap();
      await expectStage(page, 5);
      // Every node is at least 24 by 24 CSS pixels (R6.4).
      for (let index = 0; index < ragStages.length; index += 1) {
        const box = await node(page, index).boundingBox();
        expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(24);
      }
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('lists all six stages and their sentences (R2.5)', async ({ page }) => {
      const items = page.locator('.rag-fallback li');
      await expect(items).toHaveCount(ragStages.length);
      for (const [index, stage] of ragStages.entries()) {
        await expect(items.nth(index)).toContainText(stage.name);
        await expect(items.nth(index)).toContainText(stage.why);
        await expect(items.nth(index)).toBeVisible();
      }
      // Controls that need JavaScript are hidden, and the diagram is still a picture with a label.
      await expect(page.locator('.rag-controls')).toBeHidden();
      await expect(page.locator('.theme-toggle')).toBeHidden();
      await expect(page.locator('.rag-svg')).toHaveAttribute('role', 'img');
    });
  });
});

// ── "How this site was built": R11, R10 ─────────────────────────────────────

test.describe('the built page', () => {
  const specFiles = ['requirements.md', 'design.md', 'tasks.md', 'content-outline.md'].map(
    (name) => `.kiro/specs/portfolio-site/${name}`,
  );
  const workflowFile = '.github/workflows/deploy.yml';

  test('lists every gate with its command and threshold (R11.1)', async ({ page }) => {
    await page.goto('./built/');
    const rows = page.locator('[data-check="gates"] > li');
    await expect(rows).toHaveCount(gates.length);
    for (const [index, gate] of gates.entries()) {
      await expect(rows.nth(index)).toContainText(gate.name);
      await expect(rows.nth(index)).toContainText(`npm run ${gate.script}`);
    }
    await expect(page.locator('#gates')).toContainText('below 95');
  });

  test('names the spec files and the workflow, and links to them when the repository is known (R11.1)', async ({
    page,
  }) => {
    await page.goto('./built/');
    const files = page.locator('[data-check="spec-file"]');
    await expect(files).toHaveText([...specFiles, workflowFile]);
    for (const file of [...specFiles, workflowFile]) expect(existsSync(file), `${file} exists`).toBe(true);
    if (site.repoUrl) {
      for (const file of [...specFiles, workflowFile]) {
        await expect(page.locator(`a[href="${site.repoUrl}/blob/${site.repoBranch}/${file}"]`)).toBeVisible();
      }
      await expect(page.locator('[data-check="workflow-runs"]')).toHaveAttribute(
        'href',
        `${site.repoUrl}/actions/workflows/deploy.yml`,
      );
    } else {
      await expect(files.locator('a')).toHaveCount(0);
    }
  });

  test('says who did what (R11.2)', async ({ page }) => {
    await page.goto('./built/');
    await expect(page.locator('#who')).toContainText('Kiro, an AI agent, drafted the specs and wrote the code.');
    await expect(page.locator('#who')).toContainText(
      'I wrote the brief, reviewed the specs, and chose the design before any site code was written.',
    );
  });

  test('describes gates that the package and the workflow really run (R10.1)', () => {
    const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts as Record<string, string>;
    const workflow = readFileSync(workflowFile, 'utf8');
    for (const gate of gates) {
      expect(scripts[gate.script], `package.json has the ${gate.script} script`).toBeTruthy();
      expect(workflow, `the workflow runs ${gate.script}`).toContain(`npm run ${gate.script}`);
    }
  });
});

// ── Files for crawlers, and the 404 page: R7.2, R7.4 ────────────────────────

test('publishes a sitemap and robots.txt (R7.4)', async ({ request }) => {
  const index = await request.get('./sitemap-index.xml');
  expect(index.status()).toBe(200);
  expect(await index.text()).toContain(`<loc>${publicUrl('sitemap-0.xml')}</loc>`);

  const sitemap = await (await request.get('./sitemap-0.xml')).text();
  for (const path of indexed) expect(sitemap).toContain(`<loc>${publicUrl(path)}</loc>`);
  expect(sitemap).not.toContain('404');

  const robots = await request.get('./robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain(`Sitemap: ${publicUrl('sitemap-index.xml')}`);
});

test('serves a 1200 by 630 Open Graph image and a favicon (R7.2)', async ({ request }) => {
  const image = await request.get('./og.png');
  expect(image.status()).toBe(200);
  const bytes = await image.body();
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG');
  // Width and height are the first two fields of the IHDR chunk.
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);

  expect((await request.get('./favicon.svg')).status()).toBe(200);
});

test('answers an unknown address with the 404 page', async ({ page }) => {
  const response = await page.goto('./no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await expect(page.getByRole('main').getByRole('link', { name: 'Home' })).toHaveAttribute('href', site.base);
});
