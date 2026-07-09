// STILLEVEN, the all-out edition: the full essay, twenty plates, one
// composeDocument call. Run: node examples/essay.mjs → examples/out/book/

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../examples/fonts/georgia.js';
import { composeDocument, grid, style, typeSystem, renderPage } from '../src/index.js';
import { ESSAY, CAPTIONS } from './stilleven-text.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'book');
mkdirSync(out, { recursive: true });

const BG = '#100f0d', INK = '#e9e3d2', GOLD = '#c8a24b';
const plate = (n) => 'data:image/jpeg;base64,' +
  readFileSync(join(out, 'plates', `plate-${String(n).padStart(2, '0')}.jpg`)).toString('base64');

const T = typeSystem({
  module: 26,
  roles: {
    display: style(22, 4, { font: 'georgia', weight: 'bold' }),
    body: style(10, 3, { font: 'georgia' }),
    caption: style(8, 5, { font: 'georgia', italic: true }),
  },
}).roles;

const story = ESSAY;

// ————— captions, precocious and true —————
const CAPS = CAPTIONS;
// Few graded sizes (MB p.11). Tuned so the plate load per page leaves the
// essay room to breathe: mostly single-column, a full-width plate now and then.
const GRADE = ['l','s','m','s','s','m','l','s','m','s','s','l','s','m','l','s','m','s','s','l'];
const SIZES = { s: { cols: 1, rows: 2 }, m: { cols: 1, rows: 3 }, l: { cols: 2, rows: 3 } };
const figures = CAPS.map((caption, i) => ({
  id: `plate-${i + 1}`,
  anchor: `(Plate ${i + 1})`,
  ...SIZES[GRADE[i]],
  href: plate(i + 1),
  caption,
}));

const MARGINS = { inner: 34, head: 48, outer: 64, tail: 88 };
const makeGrid = ({ side }) => grid({
  page: 'A4', margins: MARGINS,
  columns: 2, columnGutter: 18,
  line: 13, rows: 8, rowGutterLines: 1, side,
});

const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story, figures,
  seed: 'stilleven-essay-1',
  folio: { start: 2, placement: 'outer' },
  ink: INK,
});

// cover + half-title + colophon
const coverGrid = makeGrid({ side: 'right' });
const cover = renderPage({
  grid: coverGrid, background: BG,
  items: [
    { rect: { x: 0, y: 0, w: coverGrid.page.w, h: coverGrid.page.h }, kind: 'image', href: plate(1) },
    { rect: coverGrid.field(0, 4, 2, 1), kind: 'text', text: 'STILLEVEN', style: style(44, 8, { font: 'georgia', weight: 'bold' }), color: INK },
    { rect: coverGrid.field(0, 5, 2, 1), kind: 'text', text: 'On generativity, and impossibility made true through art', style: T.caption, color: GOLD },
  ],
});
const colGrid = makeGrid({ side: (pages.length + 1) % 2 === 0 ? 'left' : 'right' });
const colophon = renderPage({
  grid: colGrid, background: BG,
  items: [
    { rect: colGrid.field(0, 4, 2, 2), kind: 'text', style: T.caption, color: GOLD, text:
      'Set in Georgia, 10 on 13, on a two-column grid of twelve fields with mirrored margins and folios on the fore edge, ' +
      'composed entirely by programme from a space of valid books; this is seed “stilleven-essay-1”. ' +
      'Twenty plates from a library of eighty flower heads in the Dutch manner, studio of Melissa Wiederrecht, 2026. ' +
      'Typeset by GEVIERT, das Geviert, the em quad. The bouquet that never existed is the only one that still does.' },
  ],
});

const svgs = [cover, ...pages.map((p) => renderPage({ grid: p.grid, items: p.items, background: BG })), colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `essay-${String(i).padStart(2, '0')}.svg`), svg));
const html = '<!doctype html><meta charset="utf-8"><style>@page{size:210mm 297mm;margin:0}html,body{margin:0;background:#000}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}</style>' +
  svgs.map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_essay.html'), html);

const wordCount = story.map((p) => (typeof p === 'string' ? p : p.text)).join(' ').split(/\s+/).length;
console.log(`words: ${wordCount} · pages: cover + ${pages.length} + colophon`);
console.log('fits:', report.fits, '| leftover:', report.leftoverWords,
  '| drifts:', report.figures.map((f) => f.drift ?? '?').join(','));
