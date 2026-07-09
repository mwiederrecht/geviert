// STILLEVEN, edition B — the SAME essay, the SAME plates, a completely
// different book. Landscape, light ground, grotesque type, a fine six-column
// grid with three wide text columns, cool ink, plates that run wide.
// Proof that the programme, not the page, is the work.
// Run: node examples/essay-b.mjs

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../examples/fonts/bahnschrift.js';
import '../examples/fonts/arialn.js';
import { composeDocument, grid, style, typeSystem, renderPage } from '../src/index.js';
import { aspect } from '../tools/image-size.mjs';
import { ESSAY, CAPTIONS } from './stilleven-text.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'book');
mkdirSync(out, { recursive: true });

// A different world entirely: warm paper, black ink, one hot accent.
const BG = '#f3f1ea', INK = '#16161a', ACCENT = '#b8121b';
const plate = (n) => 'data:image/jpeg;base64,' +
  readFileSync(join(out, 'plates', `plate-${String(n).padStart(2, '0')}.jpg`)).toString('base64');

// Bahnschrift (Microsoft's DIN 1451) on a 30pt module: the engineer's grotesque,
// the letterform of German road signs and Swiss timetables.
const T = typeSystem({
  module: 30,
  roles: {
    display: style(24, 6, { font: 'bahnschrift', weight: 'bold' }), // 30
    body: style(9, 6, { font: 'bahnschrift' }),                     // 15 → 2×15
    caption: style(7, 3, { font: 'arialn' }),                       // 10 → 3×10
  },
}).roles;

// Landscape A5-ish spread page, fine 6-column grid, text in 3 wide columns.
const MARGINS = { inner: 40, head: 76, outer: 52, tail: 44 }; // deep head, shallow tail: the reverse gesture
const makeGrid = ({ side }) => grid({
  page: ['A4', 'landscape'], margins: MARGINS,
  columns: 6, columnGutter: 12,
  line: 15, rows: 4, rowGutterLines: 1, side,
});

// One graded vocabulary for every plate (MB p.11). Sizes snap to the two-column
// text rhythm, so a plate always fills whole text columns. Which size a page
// settles on — and whether its plates stand in a band — is decided per page by
// the composer, and varies with the seed. That is where the variety now lives.
const SIZES = [
  { cols: 2, rows: 2 },   // one text column, square-ish
  { cols: 2, rows: 3 },   // one text column, tall
  { cols: 4, rows: 2 },   // two text columns
  { cols: 6, rows: 3 },   // full width — the hero
];

const figures = CAPTIONS.map((caption, i) => {
  const href = plate(i + 1);
  // Heroes are the argument's hinges; the rest are studies.
  const hero = [1, 7, 12, 15, 20].includes(i + 1);
  return {
    id: `plate-${i + 1}`,
    anchor: `(Plate ${i + 1})`,
    sizes: hero ? SIZES : SIZES.slice(0, 2),
    aspect: aspect(href),   // the plate's true proportion, read from the file
    aspectWeight: 2,
    href,
    caption,
  };
});

const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story: ESSAY, figures,
  seed: 'stilleven-B-7',
  folio: { start: 2, placement: 'outer' },
  ink: INK,
  textSpan: 2, // three text columns across the six-column grid
});

// Cover: type-driven, no photograph. The plate becomes a small square.
const coverGrid = makeGrid({ side: 'right' });
const cover = renderPage({
  grid: coverGrid, background: BG,
  items: [
    { rect: coverGrid.field(0, 0, 3, 1), kind: 'text', text: 'STILLEVEN', style: style(58, 10, { font: 'bahnschrift', weight: 'bold' }), color: INK },
    { rect: coverGrid.field(0, 1, 3, 1), kind: 'text', text: 'On generativity, and impossibility made true through art', style: style(13, 5, { font: 'bahnschrift' }), color: ACCENT },
    { rect: coverGrid.field(4, 0, 2, 4), kind: 'image', href: plate(12) },
    { rect: coverGrid.field(0, 3, 2, 1), kind: 'text', text: 'Second edition · seed stilleven-B-7 · twenty plates', style: T.caption, color: INK, anchor: 'bottom' },
  ],
});

const colGrid = makeGrid({ side: (pages.length + 1) % 2 === 0 ? 'left' : 'right' });
const colophon = renderPage({
  grid: colGrid, background: BG,
  items: [
    { rect: colGrid.field(0, 2, 3, 2), kind: 'text', style: T.caption, color: INK, text:
      'Edition B. Set in Bahnschrift (DIN 1451), 9 on 15, with captions in Arial Narrow, 7 on 10, three of which stand to two lines of text: ' +
      'the register is kept on a thirty-point module. Six columns, four field rows, landscape, deep at the head and shallow at the tail; ' +
      'text runs three columns wide, plates one, two or three columns, each preferring the span nearest its own square proportion. Nothing here was placed by hand. The same essay, the same twenty plates, ' +
      'the same programme, a different constant set: seed “stilleven-B-7”. Compare edition A and observe that neither is the original. ' +
      'Typeset by GEVIERT. Flowers from the studio library of Melissa Wiederrecht, 2026.' },
    { rect: colGrid.field(4, 2, 2, 2), kind: 'image', href: plate(20) },
  ],
});

const svgs = [cover, ...pages.map((p) => renderPage({ grid: p.grid, items: p.items, background: BG })), colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `essayB-${String(i).padStart(2, '0')}.svg`), svg));
const html = '<!doctype html><meta charset="utf-8"><style>@page{size:297mm 210mm;margin:0}html,body{margin:0;background:#fff}.pg{width:297mm;height:210mm;page-break-after:always}svg{display:block;width:297mm;height:210mm}</style>' +
  svgs.map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_essayB.html'), html);

console.log(`edition B · pages: cover + ${pages.length} + colophon`);
console.log('fits:', report.fits, '| leftover:', report.leftoverWords,
  '| drifts:', report.figures.map((f) => f.drift ?? '?').join(','));
