// «الشبكة» — compose the Arabic booklet in a REAL browser and print it.
//
//   node tools/build-shabaka.mjs        → examples/out/shabaka/ALSHABAKA.pdf
//
// Arabic must be measured shaped: the width of a word is the width of its
// joined, contextual forms, which no per-codepoint table can know. So the
// composition itself runs inside headless Chrome with useBrowserFonts, where
// measure() asks canvas about the very glyph run it will draw. The composed
// pages render to SVG in-page, come back as strings, and print to PDF at A5.

import puppeteer from 'puppeteer-core';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { SHABAKA, META } from '../examples/arabic/shabaka-text.mjs';

const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe']
  .find((p) => p && existsSync(p));
const OUT = 'examples/out/shabaka';
mkdirSync(OUT, { recursive: true });

const lib = readFileSync('dist/geviert.js', 'utf8');
const PAGE = `<!doctype html><meta charset="utf-8"><script>${lib}</script><body>`;

const browser = await puppeteer.launch({ headless: 'new', executablePath: CHROME });
const page = await browser.newPage();
await page.setContent(PAGE);

const svgs = await page.evaluate(async (story, meta) => {
  const G = Geviert;
  // Sakkal Majalla is the Windows bookface for Arabic; the fallbacks keep the
  // composition honest on machines without it.
  const AR = "'Sakkal Majalla', 'Traditional Arabic', 'Segoe UI', serif";
  await G.useBrowserFonts({ families: { ar: AR, arb: AR } });

  const PAPER = '#f5f2e9', INK = '#1f2023', GREEN = '#00744a';
  const A5 = { w: 419.53, h: 595.28 };
  const T = G.typeSystem({ module: 11, roles: {
    body: G.style(13, 9, { font: 'ar' }),                    // 22 = 2 modules
    chapter: G.style(24, 20, { font: 'arb', weight: 'bold', color: GREEN }),  // 44 = 2 body lines
    numeral: G.style(30, 14, { font: 'arb', weight: 'bold', color: GREEN }),  // 44
    caption: G.style(10, 12, { font: 'ar' }),                // 22
  } }).roles;

  const makeGrid = ({ side }) => G.grid({
    page: A5, margins: { inner: 38, head: 44, outer: 44, tail: 64 },
    columns: 2, columnGutter: 16, line: T.body.lineHeight, rows: 6, rowGutterLines: 1, side,
  });

  const { pages } = G.composeDocument({
    grid: makeGrid, styles: T, story, seed: 'shabaka-1',
    direction: 'rtl', bodyAlign: 'justify', textSpan: 1,
    folio: { start: 2, placement: 'center' }, ink: INK,
    paragraphDevice: 'indent',
  });

  // the folios count in the book's own numerals
  for (const p of pages) for (const it of p.items) {
    if (it.role === 'folio' && it.lines) it.lines = it.lines.map((s) => s.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]));
  }

  // title page: the word, huge, hung from a green rule at the right edge
  const tg = makeGrid({ side: 'right' });
  const ta = tg.typeArea;
  pages.unshift({ grid: tg, side: 'right', items: [
    { kind: 'rule', rect: { x: ta.x, y: tg.field(0, 1, 1, 1).y, w: ta.w, h: 0 }, width: 2, color: GREEN },
    { kind: 'text', dir: 'rtl', rect: { ...tg.field(0, 1, 2, 2), y: tg.field(0, 1, 1, 1).y + 16 },
      text: meta.title, style: G.style(64, 24, { font: 'arb', weight: 'bold' }), color: INK },
    { kind: 'text', dir: 'rtl', rect: tg.field(0, 3, 2, 1), text: meta.subtitle, style: T.body, color: INK },
    { kind: 'text', dir: 'rtl', rect: tg.field(0, 5, 2, 1), text: 'GEVIERT', style: T.caption, color: GREEN },
  ] });
  // colophon
  const cg = makeGrid({ side: 'left' });
  pages.push({ grid: cg, side: 'left', items: [
    { kind: 'text', dir: 'rtl', rect: cg.field(0, 3, 2, 3), text: meta.colophon, style: T.caption, color: INK },
  ] });

  return pages.map((p) => G.renderPage({ grid: p.grid, items: p.items, background: PAPER }));
}, SHABAKA, META);

await browser.close();

svgs.forEach((svg, i) => writeFileSync(`${OUT}/shabaka-${String(i).padStart(2, '0')}.svg`, svg));
const html = '<!doctype html><meta charset="utf-8"><style>@page{size:148mm 210mm;margin:0}html,body{margin:0}.pg{width:148mm;height:210mm;page-break-after:always}svg{display:block;width:148mm;height:210mm}</style>' +
  svgs.map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(`${OUT}/_shabaka.html`, html);
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer',
  `--print-to-pdf=${process.cwd()}\\${OUT.replace(/\//g, '\\')}\\ALSHABAKA.pdf`,
  `file:///${process.cwd().replace(/\\/g, '/')}/${OUT}/_shabaka.html`]);
console.log(`${OUT}/ALSHABAKA.pdf — ${svgs.length} pages`);
