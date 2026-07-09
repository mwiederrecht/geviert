// How varied are the pages a seed can produce? Compose the same figures on the
// same grid under many seeds and report where the pictures actually land.
//
//   node tools/placement-probe.mjs [label]
//
// Prints, per seed, each figure's (page, col, row, w, h), then summary
// statistics: how many DISTINCT placements each figure ever takes, and how
// often it sits in column 0 / row 0. A healthy composer moves things around.

import { composeDocument, grid, style, typeSystem } from '../src/index.js';

const label = process.argv[2] ?? 'HEAD';
const T = typeSystem({ module: 24, roles: {
  display: style(18, 6, { font: 'helvetica', weight: 'bold' }),   // 24
  body: style(9, 3),                                              // 12
  caption: style(8, 4, { font: 'helvetica' }),                    // 12
} }).roles;

const WORDS = ('The grid is a proportional regulator for text and pictures. ' +
  'It is a programme for solutions and not a solution for problems. ').repeat(28).split(' ');
const para = (n, i) => WORDS.slice(0, n).join(' ') + ` (Plate ${i}).`;
const story = [1, 2, 3, 4, 5, 6].map((i) => para(70, i));

// a page of 4 columns x 6 rows, text one column wide — like the artifact's
const makeGrid = ({ side }) => grid({
  page: { w: 420, h: 620 }, margins: { inner: 38, head: 38, outer: 42, tail: 56 },
  columns: 4, columnGutter: 12, line: T.body.lineHeight, rows: 6, rowGutterLines: 1, side,
});

const figures = [
  { id: 'f1', anchor: '(Plate 1)', sizes: [{ cols: 2, rows: 3 }, { cols: 1, rows: 2 }], caption: 'Plate 1.' },
  { id: 'f2', anchor: '(Plate 2)', sizes: [{ cols: 1, rows: 2 }], caption: 'Plate 2.' },
  { id: 'f3', anchor: '(Plate 3)', sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 3 }], caption: 'Plate 3.' },
  { id: 'f4', anchor: '(Plate 4)', sizes: [{ cols: 1, rows: 3 }], caption: 'Plate 4.' },
  { id: 'f5', anchor: '(Plate 5)', sizes: [{ cols: 1, rows: 2 }], caption: 'Plate 5.' },
  { id: 'f6', anchor: '(Plate 6)', sizes: [{ cols: 2, rows: 3 }, { cols: 1, rows: 2 }], caption: 'Plate 6.' },
];

const seen = new Map();          // figure id → Set of "page:c:r:w:h"
const colHist = new Map();       // figure id → counts per column
const N = 24;
const sizeHist = new Map();

for (let s = 0; s < N; s++) {
  const { pages } = composeDocument({
    grid: makeGrid, styles: T, story, figures, seed: 'probe-' + s,
    folio: false, bodyAlign: 'justify', textSpan: 1,
  });
  // Recover the placement from the rendered rect: it is whole fields, so the
  // (column, row, width) it came from is exactly recoverable.
  const line = [];
  pages.forEach((p, pi) => {
    const g = p.grid;
    const step = g.fields[0].w + g.columnGutter;
    for (const it of p.items) {
      if (it.kind !== 'image' || !it.figure) continue;
      const c = Math.round((it.rect.x - g.typeArea.x) / step);
      const r = g.rowTops ? g.rowTops.findIndex((y) => Math.abs(y - it.rect.y) < 0.5)
                          : Math.round((it.rect.y - g.typeArea.y) / (g.fields[0].h + g.rowGutter));
      const w = Math.round((it.rect.w + g.columnGutter) / step);
      const key = `${pi}:${c}:${r}:${w}`;
      if (!seen.has(it.figure)) { seen.set(it.figure, new Set()); colHist.set(it.figure, new Map()); }
      seen.get(it.figure).add(key);
      const ch = colHist.get(it.figure);
      ch.set(c, (ch.get(c) ?? 0) + 1);
      sizeHist.set(it.figure + ' w' + w, (sizeHist.get(it.figure + ' w' + w) ?? 0) + 1);
      line.push(`${it.figure}@p${pi} c${c} r${r} w${w}`);
    }
  });
  if (s < 4) console.log('  seed ' + s + ':  ' + line.join('   '));
}

console.log(`\n[${label}] over ${N} seeds`);
for (const f of figures) {
  const cols = [...(colHist.get(f.id) ?? new Map())].sort((a, b) => a[0] - b[0])
    .map(([c, n]) => `c${c}:${n}`).join(' ');
  console.log(`  ${f.id}  distinct placements ${String(seen.get(f.id)?.size ?? 0).padStart(2)}   columns ${cols}`);
}
const total = figures.reduce((a, f) => a + (seen.get(f.id)?.size ?? 0), 0);
console.log(`  TOTAL distinct placements: ${total}`);
console.log('  sizes chosen: ' + [...sizeHist].sort().map(([k,v])=>k+':'+v).join('  '));
