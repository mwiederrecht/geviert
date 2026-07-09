// THE CENTERING — a third book. New essay, new plates (public domain, wildly
// varied aspect ratios), new grid, new type. THE RULES ARE UNCHANGED.
// Run: node examples/centering.mjs → examples/out/centering/

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../examples/fonts/constantia.js';
import '../examples/fonts/bahnschrift.js';
import { composeDocument, grid, style, typeSystem, renderPage } from '../src/index.js';
import { aspect } from '../tools/image-size.mjs';
import { ESSAY, CAPTIONS, CREDITS, PLATE_FILES } from './centering-text.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'centering');
mkdirSync(out, { recursive: true });

// Blueprint: a cold paper, iron ink, one oxidised-red accent.
const BG = '#eceae4', INK = '#1b1c1e', ACCENT = '#8c3b25';
const plate = (n) => 'data:image/jpeg;base64,' +
  readFileSync(join(out, 'plates', `c${String(n).padStart(2, '0')}.jpg`)).toString('base64');

// Constantia against Bahnschrift: a serif that carries the argument, an
// engineer's grotesque that labels it. Module 26: body 10/3, caption 7/6.
const T = typeSystem({
  module: 26,
  roles: {
    display: style(21, 5, { font: 'constantia', weight: 'bold' }),  // 26
    body: style(10, 3, { font: 'constantia' }),                     // 13 → 2×13
    caption: style(7, 6, { font: 'bahnschrift' }),                  // 13
  },
}).roles;

// EIGHT columns, TWO wide text columns (textSpan 4). Figures therefore run
// either one text column (4) or the full measure (8) — and their ROW span is
// free, so the plates' own proportions decide their depth. Nothing else changed.
const MARGINS = { inner: 46, head: 54, outer: 62, tail: 92 };
const makeGrid = ({ side }) => grid({
  page: 'A4', margins: MARGINS,
  columns: 8, columnGutter: 10,
  line: 13, rows: 9, rowGutterLines: 1, side,
});

const SIZES = [
  { cols: 4, rows: 2 }, { cols: 4, rows: 3 }, { cols: 4, rows: 4 }, { cols: 4, rows: 5 },
  { cols: 8, rows: 3 }, { cols: 8, rows: 4 }, { cols: 8, rows: 5 },
];

const figures = CAPTIONS.map((caption, i) => {
  const href = plate(PLATE_FILES[i]);  // caption i sits beneath ITS image
  return {
    id: `plate-${i + 1}`,
    anchor: `(Plate ${i + 1})`,
    sizes: SIZES,
    aspect: aspect(href),  // 0.55 … 1.95 — the plates are not all square
    aspectWeight: 3,
    href,
    caption,
  };
});

const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story: ESSAY, figures,
  seed: 'centering-1',
  folio: { start: 2, placement: 'outer' },
  ink: INK,
  textSpan: 4,
});

// Cover: the tower, the title hung on a field line.
const coverGrid = makeGrid({ side: 'right' });
const cover = renderPage({
  grid: coverGrid, background: '#141514',
  items: [
    { rect: { x: 0, y: 0, w: coverGrid.page.w, h: coverGrid.page.h }, kind: 'image', href: plate(1) },
    // a plate of ink so the title is legible over the tower — the frame is
    // allowed to be visible on the cover of a book about visible frames
    { rect: { x: 0, y: coverGrid.rows[5].y - 18, w: coverGrid.page.w, h: coverGrid.page.h - coverGrid.rows[5].y + 18 }, kind: 'block', fill: '#141514' },
    { rect: coverGrid.field(0, 5, 8, 1), kind: 'text', text: 'THE CENTERING', style: style(40, 6, { font: 'constantia', weight: 'bold' }), color: '#efece4' },
    { rect: coverGrid.field(0, 6, 8, 2), kind: 'text', color: ACCENT, style: style(11, 4, { font: 'bahnschrift' }),
      text: 'On the frame that must be destroyed, the dome that needed none, and the one art in which the scaffold may be exhibited beside the arch' },
  ],
});

const colGrid = makeGrid({ side: (pages.length + 1) % 2 === 0 ? 'left' : 'right' });
const colophon = renderPage({
  grid: colGrid, background: BG,
  items: [
    { rect: colGrid.field(0, 1, 8, 1), kind: 'text', text: 'COLOPHON', style: T.display, color: INK },
    { rect: colGrid.field(0, 3, 4, 5), kind: 'text', style: T.caption, color: INK, text:
      'Set in Constantia, 10 on 13, with captions in Bahnschrift, on a grid of eight columns and nine field rows; ' +
      'the text runs two columns wide, the plates one column or the full measure, each choosing the depth nearest its own proportion. ' +
      'Margins mirror; folios stand on the fore edge. Composed entirely by programme, seed “centering-1”, from a space of valid books. ' +
      'No page was laid out by hand. Typeset by GEVIERT — das Geviert, the em quad — the library whose grid holds this page and prints on none of it.' },
    { rect: colGrid.field(4, 3, 4, 5), kind: 'text', style: T.caption, color: INK, text: CREDITS },
  ],
});

const svgs = [cover, ...pages.map((p) => renderPage({ grid: p.grid, items: p.items, background: BG })), colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `centering-${String(i).padStart(2, '0')}.svg`), svg));

// …and one page with its own centring shown: the grid drawn in red, struck nowhere.
const shown = renderPage({ grid: pages[1].grid, items: pages[1].items, background: BG, showGrid: true, showBaselines: true });
writeFileSync(join(out, 'centering-grid-shown.svg'), shown);

const html = '<!doctype html><meta charset="utf-8"><style>@page{size:210mm 297mm;margin:0}html,body{margin:0;background:#000}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}</style>' +
  [...svgs, shown].map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_centering.html'), html);

const words = ESSAY.map((p) => (typeof p === 'string' ? p : p.text)).join(' ').split(/\s+/).length;
console.log(`THE CENTERING · ${words} words · cover + ${pages.length} + colophon + grid-shown`);
console.log('fits:', report.fits, '| leftover:', report.leftoverWords);
console.log('drifts:', report.figures.map((f) => f.drift ?? '?').join(','));
