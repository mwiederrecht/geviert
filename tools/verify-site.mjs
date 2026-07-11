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
  // Walk the real site: the front page embeds edition A; edition B has its own
  // page; each concept page must actually run its demo (its output populated).
  const walk = [
    ['/', async () => {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await new Promise((r) => setTimeout(r, 2600));
      const f = page.frames().find((f) => /field-a/.test(f.url()));
      return f ? await f.evaluate(() => document.getElementById('folio').textContent + ' — ' +
        document.getElementById('spec').textContent) : null;
    }],
    ['/the-field', async () => {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await new Promise((r) => setTimeout(r, 2800));
      const a = page.frames().find((f) => /field-a/.test(f.url()));
      const b = page.frames().find((f) => /field-b/.test(f.url()));
      if (!a || !b) return null;
      const fa = await a.evaluate(() => document.getElementById('folio').textContent);
      const fb = await b.evaluate(() => document.getElementById('folio').textContent);
      return `A ${fa} · B ${fb}`;
    }],
    ['/concepts/measure', async () => {
      await new Promise((r) => setTimeout(r, 1500));
      const v = await page.evaluate(() => document.getElementById('verdict')?.textContent);
      return v && v.includes('words a line') ? v : null;
    }],
    ['/concepts/line-breaking', async () => {
      await new Promise((r) => setTimeout(r, 1500));
      const v = await page.evaluate(() => document.getElementById('score')?.textContent);
      return v && v.includes('strain') ? v : null;
    }],
    ['/concepts/baseline', async () => {
      await new Promise((r) => setTimeout(r, 1500));
      const v = await page.evaluate(() => document.getElementById('dev')?.textContent);
      return v && v.includes('worst deviation') ? v : null;
    }],
    ['/concepts/charts', async () => {
      await new Promise((r) => setTimeout(r, 1500));
      const v = await page.evaluate(() => document.getElementById('err')?.textContent);
      return v && v.includes('value') ? v.slice(0, 40) : null;
    }],
    ['/concepts/taste', async () => {
      await new Promise((r) => setTimeout(r, 2200));
      const n = await page.evaluate(() => document.querySelectorAll('#page [data-baseline], #page img').length);
      return n > 4 ? n + ' items composed' : null;
    }],
  ];

  let pageFails = 0;
  for (const [path, probe] of walk) {
    await page.goto(BASE + path, { waitUntil: 'networkidle0' });
    const got = await probe();
    const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).length);
    const ok = got !== null && !hscroll && !broken;
    if (!ok) pageFails++;
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${path.padEnd(26)} ${got ?? 'demo did not run'}${hscroll ? ' HSCROLL' : ''}${broken ? ' broken imgs ' + broken : ''}`);
    if (shots && ok) await page.screenshot({ path: `${SHOT_DIR}/site-${tag}${path.replace(/\W+/g, '_')}.png`, fullPage: false });
  }

  if (pageFails || errs.length) failed++;
  console.log(`${pageFails || errs.length ? 'FAIL' : 'ok  '} ${tag} ${w}x${h} ${theme}${errs.length ? ' ERR ' + errs[0] : ''}`);
  await page.close();
}

await browser.close();
if (failed) { console.error(`\n${failed} viewport(s) failed`); process.exit(1); }
console.log('\nall viewports ok');
