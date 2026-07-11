// The honest number: how long does a BOOK take?
//
//   node tools/bench-book.mjs [pages≈200]
//
// Generates a deterministic manuscript sized to roughly N pages (A4, two text
// columns, 9/12), with chapters, headings, and a figure every few paragraphs,
// then composes it once and reports wall time, pages, and per-page cost.
// Run before optimising; run after; believe only the numbers.

import '../examples/fonts/georgia.js';
import '../examples/fonts/bahnschrift.js';
import { composeDocument, grid, style, typeSystem, Rand } from '../src/index.js';

const TARGET = +(process.argv[2] ?? 200);

const T = typeSystem({
  module: 12,
  roles: {
    body: style(9, 3, { font: 'georgia' }),
    chapter: style(17, 7, { font: 'bahnschrift', weight: 'bold' }),
    head: style(9, 3, { font: 'bahnschrift', weight: 'bold' }),
    caption: style(7, 5, { font: 'bahnschrift' }),
  },
}).roles;

// deterministic prose: real word shapes, no external text
const rand = new Rand('bench');
const STEMS = ['grid', 'line', 'measure', 'field', 'column', 'page', 'register', 'margin',
  'baseline', 'module', 'gutter', 'folio', 'caption', 'figure', 'programme', 'system',
  'the', 'a', 'of', 'and', 'on', 'in', 'holds', 'stands', 'divides', 'carries', 'aligns',
  'whole', 'empty', 'narrow', 'wide', 'deliberate', 'exact', 'quietly', 'therefore'];
const sentence = () => {
  const n = 8 + Math.floor(rand.dec() * 14);
  const w = Array.from({ length: n }, () => STEMS[Math.floor(rand.dec() * STEMS.length)]);
  w[0] = w[0][0].toUpperCase() + w[0].slice(1);
  return w.join(' ') + '.';
};
const paragraph = () => Array.from({ length: 4 + Math.floor(rand.dec() * 5) }, sentence).join(' ');

// ~430 words/page at this setting → paragraphs needed for the target
const story = [];
const figures = [];
let words = 0, fig = 0;
const wordTarget = TARGET * 430;
let chapterN = 0;
while (words < wordTarget) {
  if (story.length % 40 === 0) {
    story.push({ text: `CHAPTER ${++chapterN}`, role: 'chapter', rule: true, spaceAfter: 1, keepWithNext: true, pageBreak: chapterN > 1 });
  }
  if (story.length % 9 === 5) story.push({ text: 'A section head standing here', role: 'head', keepWithNext: true });
  let text = paragraph();
  if (story.length % 6 === 3) {
    fig++;
    text += ` (Figure ${fig}).`;
    figures.push({ id: 'f' + fig, anchor: `(Figure ${fig})`, seed: 'f' + fig,
      sizes: [{ cols: 2, rows: 2 }, { cols: 1, rows: 2 }], caption: `Figure ${fig}. A placeholder, sized in fields.` });
  }
  story.push(text);
  words += text.split(' ').length;
}

const makeGrid = ({ side }) => grid({
  page: 'A4', margins: { inner: 42, head: 46, outer: 50, tail: 78 },
  columns: 4, columnGutter: 13, line: 12, rows: 8, rowGutterLines: 1, side,
});

console.log(`manuscript: ${words.toLocaleString()} words, ${story.length} paragraphs, ${figures.length} figures, ${chapterN} chapters`);
const t0 = performance.now();
const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story, figures, seed: 'bench-1',
  folio: { start: 1, placement: 'outer' }, bodyAlign: 'justify', textSpan: 2,
  paragraphDevice: 'indent', maxPages: TARGET * 2,
});
const ms = performance.now() - t0;
console.log(`composed: ${pages.length} pages in ${(ms / 1000).toFixed(2)}s  (${(ms / pages.length).toFixed(0)} ms/page)`);
console.log(`fits: ${report.fits} | leftover: ${report.leftoverWords} | figures placed: ${report.figures.filter((f) => f.placed).length}/${figures.length}`);
