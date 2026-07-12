// Render every composed page in examples/out to PNG: the manual's specimen
// stock. Each specimen is a real page from a real book, with its source and
// seed recorded, because a specimen without provenance is an anecdote.
//
//   node tools/manual-specimens.mjs   → site/public/manual-plates/*.jpg + manifest.json

import puppeteer from 'puppeteer-core';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => p && existsSync(p));
const OUT = 'site/public/manual-plates';
mkdirSync(OUT, { recursive: true });

// book → the seed its builder used (printed with every specimen)
const SEEDS = {
  book: 'stilleven-essay-1', centering: 'centering-modern', margin: 'margin-1',
  numeral: 'numeral-3', charts: 'tables-1', bloom: 'fodder-2',
  field: 'seed-7', shabaka: 'shabaka-1', bauhaus: 'bauhaus-1',
};

const sources = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const full = join(dir, f);
    if (statSync(full).isDirectory()) { walk(full); continue; }
    if (!f.endsWith('.svg')) continue;
    sources.push(full);
  }
};
walk('examples/out');
sources.sort();
console.log(sources.length, 'pages of prior work found');

const browser = await puppeteer.launch({ headless: 'new', executablePath: CHROME });
const page = await browser.newPage();

const manifest = [];
let n = 0;
for (const src of sources) {
  const svg = readFileSync(src, 'utf8');
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!vb) continue;
  const w = 460, h = Math.round(w * (+vb[2] / +vb[1]));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  // load via a file URL so file:/// image hrefs inside the SVGs resolve
  writeFileSync('_spec_tmp.html', `<meta charset="utf-8"><style>html,body{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>` + svg);
  await page.goto('file:///' + process.cwd().replace(/\\/g, '/') + '/_spec_tmp.html');
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.complete ? null : new Promise((r) => i.addEventListener('load', r)))));
  const name = `spec-${String(n).padStart(3, '0')}.jpg`;
  await page.screenshot({ path: join(OUT, name), type: 'jpeg', quality: 72 });
  const book = src.replace(/\\/g, '/').split('/')[2];
  manifest.push({ file: name, source: src.replace(/\\/g, '/'), book,
    seed: SEEDS[book] ?? 'as published', aspect: +(+vb[1] / +vb[2]).toFixed(4) });
  n++;
}
await browser.close();
try { (await import('node:fs')).unlinkSync('_spec_tmp.html'); } catch {}
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log(n, 'specimens rendered to', OUT);
