/**
 * Renders the Open Graph image, public/og.png, at 1200 x 630.
 *
 * Run it after a build, when the name or the hero headline changes, and commit
 * the result. The words come from the built home page, so the image cannot
 * drift from the site. The fonts come from the same npm packages the site uses.
 * It drives the Chrome that is installed on the machine; nothing is downloaded.
 *
 *   npm run build && npm run og
 */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';

const OUT = fileURLToPath(new URL('../public/og.png', import.meta.url));
const font = (path) =>
  readFileSync(fileURLToPath(new URL(`../node_modules/@fontsource-variable/${path}`, import.meta.url))).toString(
    'base64',
  );
const face = (family, style, weight, path) =>
  `@font-face{font-family:"${family}";font-style:${style};font-weight:${weight};src:url(data:font/woff2;base64,${font(path)}) format("woff2")}`;

const server = await startServer({ dir: 'dist' });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(server.url);
  const words = await page.evaluate(() => ({
    name: document.querySelector('.mast-name')?.textContent?.trim() ?? '',
    kicker: document.querySelector('.hero .label')?.textContent?.trim() ?? '',
    headline: document.querySelector('.hero-title')?.innerHTML ?? '',
  }));
  if (!words.name || !words.headline) throw new Error('The built home page has no name or headline to draw.');

  // The same paper, ink, accent, typefaces, and rules as the site's light theme.
  await page.setContent(`<!doctype html>
<meta charset="utf-8">
<style>
${face('Newsreader', 'normal', '200 800', 'newsreader/files/newsreader-latin-opsz-normal.woff2')}
${face('Newsreader', 'italic', '200 800', 'newsreader/files/newsreader-latin-opsz-italic.woff2')}
${face('Instrument Sans', 'normal', '400 700', 'instrument-sans/files/instrument-sans-latin-wght-normal.woff2')}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;padding:56px 72px;background:#f6f2ea;color:#1b1a17;display:flex;flex-direction:column}
.sans{font:600 22px/1.4 "Instrument Sans",sans-serif;letter-spacing:.08em;text-transform:uppercase}
.name{padding-bottom:20px;border-bottom:1px solid #1b1a17;font-weight:700}
.kicker{margin-top:auto;color:#9b2c1f}
h1{margin:20px 0 8px;font:400 62px/1.1 "Newsreader",serif;letter-spacing:-.018em;font-variant-numeric:lining-nums;text-wrap:balance}
</style>
<p class="sans name">${words.name}</p>
<p class="sans kicker">${words.kicker}</p>
<h1>${words.headline}</h1>`);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.screenshot({ path: OUT, type: 'png' });
  console.log(`Wrote ${OUT}`);
} finally {
  await browser.close();
  await server.close();
}
