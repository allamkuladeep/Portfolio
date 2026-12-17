/**
 * Gate: content guard. Reads the build output and fails when:
 *
 *   - a built page contains "TODO" (gaps stay in source and never render),
 *   - a built page contains a phone number, a tel:, sms:, or callto: link, or a JSON-LD telephone,
 *   - the resume PDF contains a phone number or a tel: link,
 *   - a launch item is missing: the resume PDF, or the certification's Credly link.
 *
 *   node scripts/content-guard.mjs                     strict, as in CI
 *   node scripts/content-guard.mjs --allow-incomplete  missing launch items are warnings
 *   node scripts/content-guard.mjs --dir dist-base     check another build directory
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const allowIncomplete = args.includes('--allow-incomplete');
const dirFlag = args.indexOf('--dir');
const dir = dirFlag >= 0 && args[dirFlag + 1] ? args[dirFlag + 1] : 'dist';

/**
 * 10 to 13 digits, allowing the spaces, dots, dashes, and brackets people put
 * in phone numbers, and not part of a longer word, number, or path.
 */
const PHONE = /(?<![\w.,/+-])\+?\(?\d(?:[\s.()-]{0,2}\d){9,12}(?![\w/-])/g;
const PHONE_LINK = /\b(?:tel|sms|callto):/i;

const errors = [];
const warnings = [];

const walk = (folder) =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(folder, entry.name)) : [join(folder, entry.name)],
  );

const phonesIn = (text) => [...text.matchAll(PHONE)].map((match) => match[0].trim());

/** What a visitor or a crawler can read: text, JSON-LD, and meta tag values. Styles and scripts are left out. */
function readableText(html) {
  const metaValues = [...html.matchAll(/<meta\b[^>]*\bcontent="([^"]*)"/gi)].map((match) => match[1]);
  const jsonLd = [...html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(
    (match) => match[1],
  );
  const text = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;|&#xa0;/gi, ' ')
    .replace(/&#(?:x2b|43);/gi, '+')
    .replace(/&#(?:x2d|45);/gi, '-');
  return [text, ...jsonLd, ...metaValues].join('\n');
}

function checkPage(file) {
  const name = relative(dir, file).split(sep).join('/');
  const html = readFileSync(file, 'utf8');
  if (html.includes('TODO')) errors.push(`${name}: contains "TODO".`);
  if (PHONE_LINK.test(html)) errors.push(`${name}: contains a tel:, sms:, or callto: link.`);
  if (/"telephone"/i.test(html)) errors.push(`${name}: the JSON-LD data has a telephone property.`);
  for (const phone of phonesIn(readableText(html))) errors.push(`${name}: looks like a phone number: "${phone}".`);
}

async function checkPdf(file) {
  const name = relative(dir, file).split(sep).join('/');
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({ data: new Uint8Array(readFileSync(file)), verbosity: 0 });
  let document;
  try {
    document = await task.promise;
  } catch (error) {
    errors.push(`${name}: could not be read as a PDF (${error.message}).`);
    return;
  }
  const found = new Set();
  let characters = 0;
  for (let number = 1; number <= document.numPages; number += 1) {
    const page = await document.getPage(number);
    const items = (await page.getTextContent()).items.map((item) => item.str ?? '');
    characters += items.join('').length;
    // A number can be split across text runs, so look at the runs joined both ways.
    for (const text of [items.join(' '), items.join('')]) phonesIn(text).forEach((phone) => found.add(phone));
    for (const annotation of await page.getAnnotations()) {
      const url = annotation.url ?? annotation.unsafeUrl ?? '';
      if (PHONE_LINK.test(url)) errors.push(`${name}: page ${number} has a phone link.`);
    }
  }
  for (const phone of found) errors.push(`${name}: looks like a phone number: "${phone}".`);
  // A scanned resume has no text layer, so the check above would pass without reading anything.
  if (characters === 0) errors.push(`${name}: has no text layer, so it cannot be checked for a phone number.`);
  await task.destroy();
}

if (!existsSync(dir)) {
  console.error(`Content guard: ${dir} does not exist. Run "npm run build" first.`);
  process.exit(1);
}

const files = walk(dir);
const pages = files.filter((file) => file.endsWith('.html'));
if (pages.length === 0) errors.push(`${dir} has no HTML pages.`);
pages.forEach(checkPage);
for (const file of files.filter((name) => name.toLowerCase().endsWith('.pdf'))) await checkPdf(file);

// Launch items. Without them the site is not ready to publish.
const missing = [];
if (!existsSync(join(dir, 'resume.pdf'))) {
  missing.push('The resume PDF is missing. Add public/resume.pdf, a copy without the phone number.');
}
const home = join(dir, 'index.html');
if (!existsSync(home) || !readFileSync(home, 'utf8').includes('data-check="credly-link"')) {
  missing.push('The certification has no Credly link. Set CREDLY_URL in site.config.ts.');
}
(allowIncomplete ? warnings : errors).push(...missing);

for (const warning of warnings) console.warn(`  WARN  ${warning}`);
for (const error of errors) console.error(`  FAIL  ${error}`);
const summary = `Content guard: ${pages.length} pages checked in ${dir}, ${errors.length} failures, ${warnings.length} warnings.`;
if (errors.length > 0) {
  console.error(summary);
  process.exit(1);
}
console.log(summary);
