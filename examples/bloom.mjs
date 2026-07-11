// FODDER — the catalogue that tests the paragraph-indent device and the
// cut-out apparatus, on the author's own flower library.
// Run: node examples/bloom.mjs → examples/out/bloom/ (SVGs + _fodder.html)
//
// All-grotesque, set SOLID with first-line indents (MB p.34's second device),
// cut-outs tied down by all four p.98 devices, tints from a small ochre-sage-
// clay-slate stock list, chapter numerals cycling through it.

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import './fonts/bahnschrift.js';
import { composeDocument, grid, style, typeSystem, renderPage } from '../src/index.js';
import { FODDER, CAPTIONS } from './bloom/fodder-text.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'bloom');
mkdirSync(out, { recursive: true });

const PAPER = '#f7f6f1', INK = '#1b1b1d', QUIET = '#8b887f';
// the stock list of tints
const SAGE = '#6f7d5a', CLAY = '#b0503a', SLATE = '#4c5e73', OCHRE = '#c2953a';

const png = (name) => 'data:image/png;base64,' +
  readFileSync(join(here, 'bloom', 'plates', name)).toString('base64');

// One module of 12: body 9/3, chapter titles two lines, numerals three.
const T = typeSystem({
  module: 12,
  roles: {
    body: style(9, 3, { font: 'bahnschrift' }),
    display: style(17, 7, { font: 'bahnschrift', weight: 'bold' }),
    chapter: style(17, 7, { font: 'bahnschrift', weight: 'bold' }),
    numeral: style(30, 6, { font: 'bahnschrift', weight: 'bold' }),
    sub: style(9, 3, { font: 'bahnschrift', italic: true }),
    head: style(9, 3, { font: 'bahnschrift', weight: 'bold' }),
    caption: style(7, 5, { font: 'bahnschrift' }),
  },
}).roles;

// the plates: every one a true cut-out, each mounted by a p.98 device
const FIGS = [
  { id: 'p1', anchor: '(Plate 1)', src: 'cut-02.png', sizes: [{ cols: 3, rows: 3 }, { cols: 3, rows: 2 }], tint: SAGE },
  { id: 'p2', anchor: '(Plate 2)', src: 'seq-strip.png', sizes: [{ cols: 6, rows: 2 }], aspect: 4, bracket: true },
  { id: 'p3', anchor: '(Plate 3)', src: 'cut-17.png', sizes: [{ cols: 3, rows: 2 }], border: true },
  { id: 'p4', anchor: '(Plate 4)', src: 'cut-11.png', sizes: [{ cols: 3, rows: 3 }, { cols: 3, rows: 2 }], tint: CLAY },
  { id: 'p5', anchor: '(Plate 5)', src: 'cut-61.png', sizes: [{ cols: 3, rows: 2 }], tint: SLATE },
  { id: 'p6', anchor: '(Plate 6)', src: 'cut-19.png', sizes: [{ cols: 3, rows: 2 }], bracket: true },
  { id: 'p7', anchor: '(Plate 7)', src: 'cut-05.png', sizes: [{ cols: 3, rows: 3 }, { cols: 3, rows: 2 }], tint: OCHRE, border: true },
  { id: 'p8', anchor: '(Plate 8)', src: 'cut-38.png', sizes: [{ cols: 3, rows: 3 }, { cols: 3, rows: 2 }], overprint: CLAY },
  { id: 'p9', anchor: '(Plate 9)', src: 'cut-73.png', sizes: [{ cols: 3, rows: 2 }], border: true, bracket: true },
  { id: 'p10', anchor: '(Plate 10)', src: 'cut-40.png', sizes: [{ cols: 6, rows: 4 }, { cols: 3, rows: 3 }], tint: SAGE },
];
const figures = FIGS.map((f, i) => ({
  ...f, href: png(f.src), aspect: f.aspect ?? 1, caption: CAPTIONS[i], src: undefined,
}));

// chapter numerals take the tint of their chapter's plates
const NUM_TINTS = [SAGE, CLAY, SLATE, OCHRE, SAGE];
let numeralN = 0;
const story = FODDER.map((q) => {
  if (typeof q !== 'string' && q.role === 'numeral') {
    return { ...q, _tint: NUM_TINTS[numeralN++ % NUM_TINTS.length] };
  }
  return q;
});

// A4, six columns, text spans three: two wide text columns, captions beneath
// (the span divides the grid, so there is no margin column — on purpose, for
// variety against THE NUMERAL).
const MARGINS = { inner: 42, head: 46, outer: 48, tail: 78 };
const makeGrid = ({ side }) => grid({
  page: 'A4', margins: MARGINS,
  columns: 6, columnGutter: 12, line: T.body.lineHeight, rows: 9, rowGutterLines: 1, side,
});

const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story, figures,
  seed: 'fodder-2',
  folio: { start: 2, placement: 'outer' }, ink: INK,
  bodyAlign: 'left', textSpan: 3, aspectWeight: 0.5,
  paragraphDevice: 'indent',
});

// colour the chapter numerals by their chapter's tint
const tintOf = new Map(story.filter((q) => q._tint).map((q) => [q.text, q._tint]));
for (const pg of pages) for (const it of pg.items) {
  if (it.kind === 'text' && it.role === 'numeral' && tintOf.has(it.lines?.join(''))) {
    it.color = tintOf.get(it.lines.join(''));
  }
}

// ── cover: one part on its colour area, all four devices in miniature ──
const cg = makeGrid({ side: 'right' });
const coverItems = [
  { rect: cg.field(0, 1, 6, 5), kind: 'block', fill: SAGE },
  { rect: cg.field(0, 1, 6, 5), kind: 'image', href: png('cut-40.png'), fit: 'meet' },
  { rect: cg.field(0, 1, 6, 5), kind: 'frame', width: 0.9, color: INK },
  { rect: { x: cg.typeArea.x, y: cg.field(0, 6, 6, 1).y - 4, w: cg.typeArea.w, h: 0 }, kind: 'rule', width: 0.75, color: INK },
  { rect: cg.field(0, 6, 6, 1), kind: 'text', text: 'FODDER', style: style(46, 14, { font: 'bahnschrift', weight: 'bold' }), color: INK },
  { rect: cg.field(0, 7, 4, 1), kind: 'text', style: T.sub, color: INK,
    text: 'Notes toward a catalogue of forty-five flowers, with the apparatus for tying them down.' },
  { rect: cg.field(0, 8, 4, 1), kind: 'text', style: T.caption, color: QUIET,
    text: 'GEVIERT · FIVE CHAPTERS AND TEN PLATES · SECOND PRODUCTION RUN PENDING' },
];
const cover = renderPage({ grid: cg, background: PAPER, items: coverItems });

// ── colophon ──
const colGrid = makeGrid({ side: (pages.length + 1) % 2 === 0 ? 'left' : 'right' });
const colophon = renderPage({
  grid: colGrid, background: PAPER,
  items: [
    { rect: colGrid.field(0, 5, 4, 3), kind: 'text', style: T.caption, color: QUIET, text:
      'Set solid in Bahnschrift, 9 on 12, paragraphs marked by first-line indents of one em (the second device of MB p.34), ' +
      'on a six-column grid of fifty-four fields; two text columns spanning three grid columns each. ' +
      'The plates are ten of the forty-five units of the FLOWERS library, studio of Melissa Wiederrecht, 2026: ' +
      'painterly flower heads in the Dutch manner, stems removed, blooms manufactured, cut out on transparent ground. ' +
      'Each is mounted by a device from MB p.98: the colour area beneath, the field-dimensioned border, the bracketing rules, the overprinted tint. ' +
      'Composed by programme from a space of valid catalogues; this is seed “fodder-2”. Typeset by GEVIERT, das Geviert, the em quad.' },
  ],
});

const svgs = [cover, ...pages.map((p) => renderPage({ grid: p.grid, items: p.items, background: PAPER })), colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `fodder-${String(i).padStart(2, '0')}.svg`), svg));
const html = '<!doctype html><meta charset="utf-8"><style>@page{size:210mm 297mm;margin:0}html,body{margin:0}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}</style>' +
  svgs.map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_fodder.html'), html);

const words = FODDER.map((q) => (typeof q === 'string' ? q : q.text)).join(' ').split(/\s+/).length;
console.log(`words: ${words} · pages: cover + ${pages.length} + colophon`);
console.log('fits:', report.fits, '| leftover:', report.leftoverWords,
  '| drifts:', report.figures.map((f) => f.drift ?? '?').join(','));
