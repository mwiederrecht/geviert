// Print-ready PDF from a geviert SVG, at true physical size, via headless
// Chrome (one instance, no server).
//
//   node tools/svg-to-pdf.mjs examples/out/pages/plate-mb89.svg out.pdf
//
// The SVG's viewBox is in Didot points (0.376 mm each); the page is emitted
// at exactly that physical size.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: node tools/svg-to-pdf.mjs <in.svg> <out.pdf>');
  process.exit(1);
}

const svg = readFileSync(input, 'utf8');
const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
if (!vb) { console.error('SVG has no viewBox'); process.exit(1); }
const DIDOT_MM = 0.376;
const wmm = (+vb[1] * DIDOT_MM).toFixed(2);
const hmm = (+vb[2] * DIDOT_MM).toFixed(2);

const CHROME_CANDIDATES = [
  process.env.CHROME,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const chrome = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!chrome) { console.error('Chrome not found; set CHROME=path'); process.exit(1); }

const dir = mkdtempSync(join(tmpdir(), 'geviert-pdf-'));
try {
  const html = `<!doctype html><meta charset="utf-8">
<style>@page{size:${wmm}mm ${hmm}mm;margin:0}html,body{margin:0}svg{display:block;width:${wmm}mm;height:${hmm}mm}</style>
${svg.replace(/<svg /, '<svg preserveAspectRatio="xMinYMin meet" ')}`;
  const page = join(dir, 'page.html');
  writeFileSync(page, html);
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--no-pdf-header-footer',
    `--print-to-pdf=${resolve(output)}`, pathToFileURL(page).href,
  ], { stdio: 'pipe', timeout: 60000 });
  console.log(`${output} (${wmm} × ${hmm} mm)`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
