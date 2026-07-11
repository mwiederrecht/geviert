// PNG previews of real composed pages, for the showcase site.
//
//   node tools/site-previews.mjs
//
// The SVGs are self-contained (plates are data URIs), so a headless browser can
// screenshot them directly. Chrome and puppeteer-core are found where they live
// on this machine; nothing here belongs in the library's dependencies.

import { pathToFileURL } from 'node:url';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PUPPETEER = process.env.PUPPETEER_CORE
  ?? 'C:/Development/Art/Atelier/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const SHOTS = [
  // [source svg, output png, css width]
  ['examples/out/book/essay-00.svg', 'stilleven-a.png', 640],
  
  ['examples/out/book/essayB-00.svg', 'stilleven-b-edition.png', 900],
  ['examples/out/centering/modern-00.svg', 'centering.png', 640],
  ['examples/out/margin/margin-00.svg', 'margin.png', 640],
  ['examples/out/numeral/numeral-00.svg', 'numeral.png', 640],
  ['examples/out/charts/charts-00.svg', 'tables.png', 640],
  ['examples/out/shabaka/shabaka-00.svg', 'shabaka.png', 640],
];

const out = 'site/public/plates';
mkdirSync(out, { recursive: true });

const puppeteer = (await import(pathToFileURL(PUPPETEER).href)).default;
const browser = await puppeteer.launch({ headless: 'new', executablePath: CHROME });
const page = await browser.newPage();

for (const [src, name, width] of SHOTS) {
  if (!existsSync(src)) { console.warn(`skip (missing): ${src}`); continue; }
  // A bare .svg loads as an image document, not as HTML — so give it a page.
  // The page's true proportion is in the viewBox; do not ask the browser for it.
  const vb = readFileSync(src, 'utf8').match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!vb) { console.warn(`skip (no viewBox): ${src}`); continue; }
  const box = { w: width, h: Math.ceil(width * (+vb[2] / +vb[1])) };
  // Inline the markup: a page served from about:blank may not fetch file://,
  // and these SVGs carry their plates as data URIs anyway.
  await page.setViewport({ width: box.w, height: box.h, deviceScaleFactor: 2 });
  await page.setContent(
    `<style>html,body{margin:0}svg{display:block;width:${box.w}px;height:${box.h}px}</style>` +
    readFileSync(src, 'utf8'));
  await page.waitForSelector('svg');
  await page.evaluate(() => Promise.all([...document.images].map((i) =>
    i.complete ? null : new Promise((r) => i.addEventListener('load', r)))));
  await page.screenshot({ path: join(out, name) });
  console.log(`${name}  ${box.w}x${box.h}`);
}
await browser.close();
