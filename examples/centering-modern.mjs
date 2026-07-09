// THE CENTERING, modern edition. Same essay, same plates, same rules —
// but designed like a contemporary art book instead of a 1961 manual:
// duotone plates on one palette, pictures bled off the paper, a marginal
// caption column, huge plate numerals, one hero per section, air everywhere.
// Run: node examples/centering-modern.mjs

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../examples/fonts/bahnschrift.js';
import '../examples/fonts/constantia.js';
import { composeDocument, grid, style, typeSystem, renderPage, measure } from '../src/index.js';
import { aspect } from '../tools/image-size.mjs';
import { ESSAY, CAPTIONS, CREDITS, PLATE_FILES } from './centering-text.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'centering');
mkdirSync(out, { recursive: true });

// Ink, paper, and one signal colour. The plates are forced into this palette.
const PAPER = '#f5f4f1', INK = '#111214', SIGNAL = '#ff3b1f', MUTE = '#8b8d92';
const DUO = { shadow: '#14161b', highlight: '#f5f4f1' };

const plate = (n) => 'data:image/jpeg;base64,' +
  readFileSync(join(out, 'plates', `c${String(n).padStart(2, '0')}.jpg`)).toString('base64');

// All-grotesque, wide leading, big display. Module 32: body 10/6, caption 7/9.
const T = typeSystem({
  module: 32,
  roles: {
    display: style(26, 6, { font: 'bahnschrift', weight: 'bold' }),  // 32
    body: style(10, 6, { font: 'bahnschrift' }),                     // 16 → 2×16
    caption: style(7, 9, { font: 'bahnschrift' }),                   // 16
  },
}).roles;

// Six columns, ONE wide text column of four, leaving a two-column margin for
// captions and air (MB p.55: "a special narrow column can be placed next to
// the text columns"). Deep head, deep tail: a gallery wall, not a page.
const MARGINS = { inner: 56, head: 104, outer: 44, tail: 104 };
const makeGrid = ({ side }) => grid({
  page: 'A4', margins: MARGINS,
  columns: 6, columnGutter: 14,
  line: 16, rows: 6, rowGutterLines: 1, side,
});

// Two sizes only — the quietest possible vocabulary (MB p.11) — plus heroes.
const SIZES = [{ cols: 3, rows: 2 }, { cols: 3, rows: 3 }, { cols: 6, rows: 3 }, { cols: 6, rows: 4 }];
const HEROES = new Set([1, 7, 8, 12]);   // frame, tower, tower, capstone

const figures = CAPTIONS.map((caption, i) => {
  const href = plate(PLATE_FILES[i]);
  const n = i + 1;
  const hero = HEROES.has(n);
  return {
    id: `plate-${n}`,
    anchor: `(Plate ${n})`,
    sizes: hero ? SIZES.slice(2) : SIZES.slice(0, 2),
    aspect: aspect(href),
    aspectWeight: 2.5,
    href,
    duotone: DUO,
    bleed: hero ? ['outer', 'top'] : false,
    caption,
    captionColor: MUTE,
  };
});

const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story: ESSAY, figures,
  seed: 'centering-modern-3',
  folio: { start: 2, placement: 'outer' },
  ink: INK,
  textSpan: 3,
  harmony: { newSize: 1.4, sameBand: 1.1, sharedEdge: 0.4, stacked: 0.3, adrift: 0.9 },
  dispositions: { bands: [0, 1, 2, 3], bandPull: 1.2, heroChance: 0.45, heroPull: 0.8 },
});

// Big plate numerals in the margin, hung off each picture. Purely typographic
// furniture — the library places the picture; this labels it.
function numerals(page) {
  const items = [];
  const g = page.grid;
  for (const it of page.items) {
    if (it.kind !== 'image') continue;
    const cap = page.items.find((c) => c.kind === 'text' && c.lines && c.rect.y > it.rect.y && Math.abs(c.rect.x - Math.max(it.rect.x, g.typeArea.x)) < 2);
    if (!cap) continue;
    const n = cap.lines[0].match(/Plate (\d+)/)?.[1];
    if (!n) continue;
    // The numeral hangs in the margin beside its caption when the margin has
    // room; otherwise it sits in the picture's own corner. Never in the text.
    const marginX = cap.rect.x - 32;
    const inMargin = marginX > 6 && marginX + 28 < g.typeArea.x;
    items.push({
      kind: 'text', text: n, style: style(30, 2, { font: 'bahnschrift', weight: 'bold' }),
      color: SIGNAL,
      rect: inMargin
        ? { x: marginX, y: cap.rect.y - 4, w: 30, h: 34 }
        : { x: it.rect.x + 8, y: it.rect.y + it.rect.h - 40, w: 40, h: 34 },
    });
  }
  return items;
}

// Cover: type only. The tower is a strip of ink at the foot.
const cg = makeGrid({ side: 'right' });

// Set the title as large as the measure allows — the library can measure, so
// there is no reason to guess. Solve for the size that fills the type area.
const fitTitle = (word, maxW) => {
  let size = 40;
  while (size < 200 && measure(word, style(size + 1, 0, { font: 'bahnschrift', weight: 'bold' })) <= maxW) size++;
  return style(size, Math.round(size * 0.12), { font: 'bahnschrift', weight: 'bold' });
};
const TITLE = fitTitle('CENTERING', cg.typeArea.w);
const cover = renderPage({
  grid: cg, background: PAPER,
  items: [
    { rect: { x: 0, y: cg.page.h * 0.62, w: cg.page.w, h: cg.page.h * 0.38 }, kind: 'image', href: plate(1), duotone: { shadow: '#0d0f13', highlight: SIGNAL } },
    { rect: cg.field(0, 0, 6, 2), kind: 'text', text: 'THE', style: TITLE, color: INK },
    { rect: cg.field(0, 1, 6, 2), kind: 'text', text: 'CENTERING', style: TITLE, color: SIGNAL },
    { rect: cg.field(0, 3, 4, 2), kind: 'text', color: INK, style: style(11, 7, { font: 'bahnschrift' }),
      text: 'On the frame that must be destroyed, the dome that needed none, and the one art in which the scaffold may be exhibited beside the arch.' },
    { rect: cg.field(0, 5, 3, 1), kind: 'text', color: MUTE, style: T.caption, text: 'GEVIERT · seed centering-modern-3', anchor: 'bottom' },
  ],
});

const colGrid = makeGrid({ side: (pages.length + 1) % 2 === 0 ? 'left' : 'right' });
const colophon = renderPage({
  grid: colGrid, background: PAPER,
  items: [
    { rect: colGrid.field(0, 0, 6, 1), kind: 'text', text: 'COLOPHON', style: T.display, color: SIGNAL },
    { rect: colGrid.field(0, 2, 3, 4), kind: 'text', style: T.caption, color: INK, text:
      'Set entirely in Bahnschrift, the Microsoft cut of DIN 1451, 10 on 16, on a grid of six columns and six field rows; ' +
      'the text runs three columns wide, leaving a marginal column for captions and air. Plates are duotoned to one palette and, ' +
      'where they are heroes, carried off the outer edge of the paper. Margins mirror. Composed entirely by programme, ' +
      'seed “centering-modern-3”. This is the same essay and the same twelve plates as the first edition of THE CENTERING, ' +
      'and it is a different book. Neither is the original.' },
    { rect: colGrid.field(3, 2, 3, 4), kind: 'text', style: T.caption, color: MUTE, text: CREDITS },
  ],
});

const bodySvgs = pages.map((p) => renderPage({ grid: p.grid, items: [...p.items, ...numerals(p)], background: PAPER }));
const svgs = [cover, ...bodySvgs, colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `modern-${String(i).padStart(2, '0')}.svg`), svg));

// The centring, exhibited: one spread with its own grid unstruck.
const shown = renderPage({ grid: pages[1].grid, items: [...pages[1].items, ...numerals(pages[1])], background: PAPER, showGrid: true, showBaselines: true });
writeFileSync(join(out, 'modern-grid-shown.svg'), shown);

const html = '<!doctype html><meta charset="utf-8"><style>@page{size:210mm 297mm;margin:0}html,body{margin:0;background:#000}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}</style>' +
  [...svgs, shown].map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_modern.html'), html);

console.log(`THE CENTERING (modern) · cover + ${pages.length} + colophon + grid-shown`);
console.log('fits:', report.fits, '| leftover:', report.leftoverWords, '| drifts:', report.figures.map((f) => f.drift ?? '?').join(','));
