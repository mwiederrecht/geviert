// AGAINST TABLES — the essay that tests the chart item.
// Run: node examples/charts.mjs → examples/out/charts/ (SVGs + _charts.html)
//
// New rules on show: statistics as grid citizens with bars of WHOLE TEXT LINES
// (MB pp.14, 58-59), the centred-axis setting for the subtitles (one of the
// book's own six settings, p.79), margins scaled so the type area is exactly
// HALF the paper area (p.51, diagrams 1-2), and the whole book set solid with
// first-line indents (p.34). The closing charts draw the book's own body,
// computed from the manuscript at composition.

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import './fonts/georgia.js';
import './fonts/bahnschrift.js';
import { composeDocument, grid, style, typeSystem, renderPage, marginsForAreaFraction } from '../src/index.js';
import { CHARTS, CAPTIONS } from './charts/charts-text.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'charts');
mkdirSync(out, { recursive: true });

const PAPER = '#f6f4ed', INK = '#191a1c', RED = '#c8102e', QUIET = '#8d8a81';
const plate = (n) => 'data:image/jpeg;base64,' +
  readFileSync(join(here, 'charts', 'plates', `plate-${String(n).padStart(2, '0')}.jpg`)).toString('base64');
const credits = JSON.parse(readFileSync(join(here, 'charts', 'plates', 'credits.json'), 'utf8'));

// Module 12: Georgia 9/3 body; Bahnschrift titles on 2 lines, numerals on 3.
// The subtitles take the CENTRED AXIS (p.79) — a role may choose its setting.
const T = typeSystem({
  module: 12,
  roles: {
    body: style(9, 3, { font: 'georgia' }),
    display: style(17, 7, { font: 'bahnschrift', weight: 'bold' }),
    chapter: style(17, 7, { font: 'bahnschrift', weight: 'bold', color: INK }),
    numeral: style(30, 6, { font: 'bahnschrift', weight: 'bold', color: RED }),
    sub: { ...style(9, 3, { font: 'georgia', italic: true }), align: 'center' },
    head: style(9, 3, { font: 'bahnschrift', weight: 'bold' }),
    caption: style(7, 5, { font: 'bahnschrift' }),
  },
}).roles;

// ── the book's own body, measured from the manuscript ──
const chapterWords = [];
let cur = -1;
for (const q of CHARTS) {
  if (typeof q !== 'string' && q.role === 'numeral') { cur++; chapterWords[cur] = 0; continue; }
  if (cur >= 0) chapterWords[cur] += (typeof q === 'string' ? q : q.text).split(/\s+/).filter(Boolean).length;
}
const PICTURES = [0, 2, 3, 0, 3, 0];   // plates + charts per chapter, by anchor
const YEARS = [
  { label: '1786', value: 2026 - 1786 },
  { label: '1801', value: 2026 - 1801 },
  { label: '1858', value: 2026 - 1858 },
  { label: '1869', value: 2026 - 1869 },
];

const figures = [
  { id: 'p1', anchor: '(Plate 1)', sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }], aspect: 1.42, href: plate(1), caption: CAPTIONS[0], border: true },
  { id: 'p2', anchor: '(Plate 2)', sizes: [{ cols: 2, rows: 3 }, { cols: 2, rows: 2 }], aspect: 1.49, href: plate(2), caption: CAPTIONS[1], border: true },
  { id: 'p3', anchor: '(Plate 3)', sizes: [{ cols: 2, rows: 2 }], aspect: 1.82, href: plate(3), caption: CAPTIONS[2], border: true },
  { id: 'p4', anchor: '(Plate 4)', sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }], aspect: 1.26, href: plate(4), caption: CAPTIONS[3], border: true },
  { id: 'p5', anchor: '(Plate 5)', sizes: [{ cols: 4, rows: 2 }, { cols: 4, rows: 3 }], aspect: 2.1, href: plate(5), caption: CAPTIONS[4], border: true },
  { id: 'c1', anchor: '(Chart 1)', sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 3 }],
    chart: { data: chapterWords.map((w, i) => ({ label: 'ch ' + (i + 1), value: w })), barColor: RED }, caption: CAPTIONS[5] },
  { id: 'c2', anchor: '(Chart 2)', sizes: [{ cols: 2, rows: 3 }],
    chart: { data: PICTURES.map((v, i) => ({ label: String(i + 1), value: v })), barColor: INK }, caption: CAPTIONS[6] },
  { id: 'c3', anchor: '(Chart 3)', sizes: [{ cols: 2, rows: 3 }],
    chart: { data: YEARS, barColor: RED }, caption: CAPTIONS[7] },
];

// Margins scaled so the TYPE AREA IS HALF THE PAPER AREA (MB p.51, diagrams
// 1-2), on the golden canon's proportions. Nothing here was chosen by eye.
const A4 = { w: 595.28, h: 841.89 };
const MARGINS = marginsForAreaFraction(A4, 'golden', 0.5);

const makeGrid = ({ side }) => grid({
  page: A4, margins: MARGINS,
  columns: 4, columnGutter: 13, line: T.body.lineHeight, rows: 8, rowGutterLines: 1, side,
});

const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story: CHARTS, figures,
  seed: 'tables-1',
  folio: { start: 2, placement: 'outer' }, ink: INK,
  bodyAlign: 'justify', textSpan: 2, aspectWeight: 0.55,
  paragraphDevice: 'indent',
});

// ── cover: a bar chart as the cover image — the book's chapters, in red ──
const cg = makeGrid({ side: 'right' });
const coverItems = [
  { rect: cg.field(0, 1, 4, 4), kind: 'chart',
    data: chapterWords.map((w, i) => ({ label: 'chapter ' + (i + 1), value: w })),
    line: T.body.lineHeight, labelStyle: T.caption, barColor: RED, color: INK },
  { rect: { x: cg.typeArea.x, y: cg.field(0, 5, 4, 1).y + 8, w: cg.typeArea.w, h: 0 }, kind: 'rule', width: 0.75, color: INK },
  { rect: { ...cg.field(0, 5, 4, 2), y: cg.field(0, 5, 4, 1).y + 18 }, kind: 'text', text: 'AGAINST TABLES', style: style(44, 16, { font: 'bahnschrift', weight: 'bold' }), color: INK },
  { rect: cg.field(0, 7, 4, 1), kind: 'text', style: T.sub, align: 'center',
    text: 'How numbers learned to draw: Playfair, Nightingale, Minard, and the bars of whole lines.', color: INK },
];
const cover = renderPage({ grid: cg, background: PAPER, items: coverItems });

// ── colophon ──
const colGrid = makeGrid({ side: (pages.length + 1) % 2 === 0 ? 'left' : 'right' });
const colophon = renderPage({
  grid: colGrid, background: PAPER,
  items: [
    { rect: colGrid.field(0, 4, 3, 3), kind: 'text', style: T.caption, color: QUIET, text:
      'Set solid in Georgia, 9 on 12, first lines indented one em (MB p.34), titles in Bahnschrift, subtitles on the centred axis (p.79), ' +
      'on a four-column grid of thirty-two fields whose margins are scaled to the golden canon so that the type area is exactly half the paper area (p.51). ' +
      'The three drawn charts obey the same law as the text: their bars are whole lines tall, no half lines even in the data (pp.14, 58-59), ' +
      'and their numbers are the book’s own body, counted at composition. The five engravings are public domain, via Wikimedia Commons: ' +
      'William Playfair (1786, 1801), Florence Nightingale (1858), Charles Joseph Minard (1869). ' +
      'Composed by programme from a space of valid books; this is seed “tables-1”. Typeset by GEVIERT, das Geviert, the em quad.' },
  ],
});

const svgs = [cover, ...pages.map((p) => renderPage({ grid: p.grid, items: p.items, background: PAPER })), colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `charts-${String(i).padStart(2, '0')}.svg`), svg));
const html = '<!doctype html><meta charset="utf-8"><style>@page{size:210mm 297mm;margin:0}html,body{margin:0}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}</style>' +
  svgs.map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_charts.html'), html);

const words = CHARTS.map((q) => (typeof q === 'string' ? q : q.text)).join(' ').split(/\s+/).length;
console.log(`words: ${words} · chapters: ${chapterWords.join(', ')} · pages: cover + ${pages.length} + colophon`);
console.log('fits:', report.fits, '| leftover:', report.leftoverWords,
  '| drifts:', report.figures.map((f) => f.drift ?? '?').join(','));
