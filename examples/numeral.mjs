// THE NUMERAL — the essay that exercises the title apparatus.
// Run: node examples/numeral.mjs → examples/out/numeral/ (SVG pages + _numeral.html)
//
// Chapter numerals three body-lines tall, chapter titles over rules, italic
// subtitles, bold section heads at text size, rest zones in whole lines, a
// page break before every chapter, marginal captions in the spare column,
// drop caps, justified Knuth–Plass body. Set in Constantia, whose default
// figures are old style — the essay's own subject, dressed in itself.

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import './fonts/constantia.js';
import './fonts/bahnschrift.js';
import { composeDocument, grid, style, typeSystem, renderPage, dropCap } from '../src/index.js';
import { NUMERAL, CAPTIONS } from './numeral/numeral-text.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'numeral');
mkdirSync(out, { recursive: true });

const PAPER = '#f4f2ea', INK = '#1a1a1c', BLUE = '#1d50c8', QUIET = '#8a877e';
const plate = (n) => 'data:image/jpeg;base64,' +
  readFileSync(join(here, 'numeral', 'plates', `plate-${String(n).padStart(2, '0')}.jpg`)).toString('base64');
const credits = JSON.parse(readFileSync(join(here, 'numeral', 'plates', 'credits.json'), 'utf8'));

// One module of 13pt: body 10/3; chapter titles at two lines; the chapter
// numeral at three. The register (MB p.66) is what lets them share a page.
const T = typeSystem({
  module: 13,
  roles: {
    body: style(10, 3, { font: 'constantia' }),
    display: style(20, 6, { font: 'bahnschrift', weight: 'bold' }),
    chapter: style(20, 6, { font: 'bahnschrift', weight: 'bold', color: BLUE }),
    numeral: style(33, 6, { font: 'bahnschrift', weight: 'bold', color: BLUE }),
    sub: style(10, 3, { font: 'constantia', italic: true }),
    head: style(10, 3, { font: 'bahnschrift', weight: 'bold' }),
    caption: style(8, 5, { font: 'bahnschrift' }),
  },
}).roles;

// Drop caps on the chapter openers.
const story = NUMERAL.map((q) => {
  if (typeof q === 'string' || !q.initial) return q;
  return { ...q, initial: dropCap(q.text.trimStart()[0], { bodyStyle: T.body, lines: 3, color: BLUE, snap: true }) };
});

// Plates in whole text columns; the Turner and the Melencolia may dominate.
const SIZES = { s: [{ cols: 2, rows: 2 }], m: [{ cols: 2, rows: 3 }, { cols: 2, rows: 2 }], l: [{ cols: 4, rows: 3 }, { cols: 2, rows: 3 }] };
const GRADE = ['m', 'l', 'l', 'm', 'm', 'm', 'l', 'm'];
const figures = credits.map((c, i) => ({
  id: `plate-${c.plate}`, anchor: `(Plate ${c.plate})`,
  sizes: SIZES[GRADE[i]], aspect: c.aspect, href: plate(c.plate), caption: CAPTIONS[i],
}));

// A4; five columns; text spans two → two text columns and ONE SPARE, which is
// the caption column (MB pp.63, 87): marginal captions, mirrored by side.
const MARGINS = { inner: 40, head: 46, outer: 58, tail: 82 };
const makeGrid = ({ side }) => grid({
  page: 'A4', margins: MARGINS,
  columns: 5, columnGutter: 13, line: T.body.lineHeight, rows: 8, rowGutterLines: 1, side,
});

const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story, figures,
  seed: 'numeral-3',
  folio: { start: 2, placement: 'outer' }, ink: INK,
  bodyAlign: 'justify', textSpan: 2, aspectWeight: 0.5,
});

// ── cover: after the master's own ──
// Müller-Brockmann's cover for Grid Systems IS a grid made visible: a 4 x 8
// matrix of hairline-ruled fields on a solid ground, paired horizontal rules
// marking the baseline zone at the top of each field row, the grotesque type
// hung from the field tops (reading notes, cover description). Ours does the
// same on the book's own 5-column grid, in its ledger blue, with the ten
// old-style figures where his title stood.
const cg = makeGrid({ side: 'right' });
// The matrix in a darker blue than the ground, the type in white: two layers
// the eye can separate. (First cut drew both in white, and they fought.)
const HAIR = 0.6, WHITE = '#f4f2ea', DARK = '#123795';
const coverItems = [];
// the field matrix in white hairlines: verticals at every column edge...
const ta = cg.typeArea;
for (const col of cg.columns) for (const x of [col.x, col.x + col.w]) {
  coverItems.push({ kind: 'block', rect: { x: x - HAIR / 2, y: ta.y, w: HAIR, h: ta.h }, fill: DARK });
}
// ...horizontals: a PAIRED rule at the top of each field row (his baseline
// zone), and one closing rule at the very foot
for (const row of cg.rows) {
  coverItems.push({ kind: 'rule', rect: { x: ta.x, y: row.y, w: ta.w, h: 0 }, width: HAIR, color: DARK });
  coverItems.push({ kind: 'rule', rect: { x: ta.x, y: row.y + 4, w: ta.w, h: 0 }, width: HAIR, color: DARK });
}
coverItems.push({ kind: 'rule', rect: { x: ta.x, y: ta.y + ta.h, w: ta.w, h: 0 }, width: HAIR, color: DARK });

// Type hangs from the field tops, clear of the paired rules: each block starts
// 10pt below its row top and stays inside its own row, so the glyphs cross the
// verticals (his texture) but never a horizontal.
const hung = (c, r, w, h) => { const f = cg.field(c, r, w, h); return { x: f.x, y: f.y + 10, w: f.w, h: f.h - 10 }; };
coverItems.push(
  // The figures span two field rows at 78pt, sized so their BASELINE stands
  // just above the second row's paired rules: the old-style descenders of the
  // 3, 4, 5, 7 and 9 hang through the baseline zone — chapter 6, performed.
  { rect: cg.field(0, 1, 5, 2), kind: 'text', text: '0123456789', style: style(78, 11, { font: 'constantia' }), color: WHITE },
  { rect: hung(0, 3, 5, 1), kind: 'text', text: 'THE NUMERAL', style: style(30, 6, { font: 'bahnschrift', weight: 'bold' }), color: WHITE },
  { rect: hung(0, 4, 3, 1), kind: 'text', style: T.sub, color: WHITE,
    text: 'An essay on the figures: the pebble, the tally, the nothing, the ledger, the square, the folio.' },
  { rect: hung(0, 7, 3, 1), kind: 'text', style: T.caption, color: WHITE, text: 'GEVIERT · SEVEN CHAPTERS AND EIGHT PLATES' },
);
const cover = renderPage({ grid: cg, background: BLUE, items: coverItems });

// ── colophon ──
const colGrid = makeGrid({ side: (pages.length + 1) % 2 === 0 ? 'left' : 'right' });
const credLines = credits.map((c) => `Plate ${c.plate}: ${String(c.artist || c.title || 'manuscript, via Wikimedia Commons').replace(/\s+/g, ' ').slice(0, 90)}.`).join(' ');
const colophon = renderPage({
  grid: colGrid, background: PAPER,
  items: [
    { rect: colGrid.field(0, 4, 3, 3), kind: 'text', style: T.caption, color: QUIET, text:
      'Set in Constantia, 10 on 13, whose figures are old style, with titles in Bahnschrift on a five-column grid of forty fields; ' +
      'two columns of text, one column of captions, mirrored margins, folios at the fore edge in tabular figures. ' +
      'Composed by programme from a space of valid books; this is seed “numeral-3”. Chapter titles stand on two body lines and their numerals on three, ' +
      'on the cross-size register of a thirteen-point module. All plates public domain, via Wikimedia Commons. ' + credLines +
      ' Typeset by GEVIERT, das Geviert, the em quad.' },
  ],
});

const svgs = [cover, ...pages.map((p) => renderPage({ grid: p.grid, items: p.items, background: PAPER })), colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `numeral-${String(i).padStart(2, '0')}.svg`), svg));
const html = '<!doctype html><meta charset="utf-8"><style>@page{size:210mm 297mm;margin:0}html,body{margin:0}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}</style>' +
  svgs.map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_numeral.html'), html);

const words = NUMERAL.map((q) => (typeof q === 'string' ? q : q.text)).join(' ').split(/\s+/).length;
console.log(`words: ${words} · pages: cover + ${pages.length} + colophon`);
console.log('fits:', report.fits, '| leftover:', report.leftoverWords,
  '| drifts:', report.figures.map((f) => f.drift ?? '?').join(','));
