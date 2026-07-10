// Headless check of the showcase, against a local server or the live domain.
//
//   npx http-server site/public -p 8899   (or any static server)
//   node tools/verify-site.mjs http://localhost:8899
//   node tools/verify-site.mjs https://geviert.melissawiederrecht.com --shots
//
// Checks, per viewport: the page does not scroll sideways, no image is broken,
// no script errored, and BOTH live editions composed (folio, spec, page count).

import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://localhost:8899';
const shots = process.argv.includes('--shots');
const SHOT_DIR = process.env.SHOT_DIR ?? '.';

const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
].find((p) => p && existsSync(p));
if (!CHROME) { console.error('Chrome not found; set CHROME=path'); process.exit(1); }

const VIEWPORTS = [[1600, 1000, 'desk', 'light'], [1024, 900, 'laptop', 'dark'], [430, 900, 'phone', 'dark']];

const browser = await puppeteer.launch({ headless: 'new', executablePath: CHROME });
let failed = 0;

for (const [w, h, tag, theme] of VIEWPORTS) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' });

  // both editions are lazy iframes: scroll them into view and let them compose
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise((r) => setTimeout(r, 3200));
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 800));

  const frames = page.frames().filter((f) => /field-[ab]/.test(f.url()));
  const editions = [];
  for (const f of frames) {
    try {
      editions.push(await f.evaluate(() => ({
        which: location.pathname.replace(/.*\/|\.html/g, ''),
        folio: document.getElementById('folio').textContent,
        spec: document.getElementById('spec').textContent,
        zoom: document.getElementById('zoom').textContent,
        leaves: document.querySelectorAll('.page').length,
      })));
    } catch { /* frame gone */ }
  }

  const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).length);

  const ok = editions.length === 2 && !hscroll && !broken && !errs.length;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${tag.padEnd(7)} ${w}x${h} ${theme.padEnd(6)} editions=${editions.length} hscroll=${hscroll} broken=${broken}${errs.length ? ' ERR ' + errs[0] : ''}`);
  for (const e of editions) console.log(`       ${e.which}: ${e.leaves} leaves at ${e.zoom}, ${e.folio} — ${e.spec}`);

  if (shots) await page.screenshot({ path: `${SHOT_DIR}/site-${tag}.png`, fullPage: true });
  await page.close();
}

await browser.close();
if (failed) { console.error(`\n${failed} viewport(s) failed`); process.exit(1); }
console.log('\nall viewports ok');
