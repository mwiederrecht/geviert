// Canon tests: every assertion here traces to a page in the books.
// MB = Müller-Brockmann, Grid Systems in Graphic Design. KG = Gerstner.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cicero, mm, toMM, paper, PAPER_MM,
  lineDivisions, columnWidth, mobileWidths, gerstnerNumber,
  MARGIN_CANONS, marginsFromRatio, marginsForAreaFraction, typeArea, marginAdvisories,
  grid, presets, mobileGrid,
} from '../src/index.js';

const close = (a, b, eps = 0.51) => assert.ok(Math.abs(a - b) < eps, `${a} !≈ ${b}`);

test('units: the book constants (MB p.18)', () => {
  close(mm(1), 2.66, 0.01);          // 1 mm = 2.66 pt
  close(toMM(1), 0.376, 0.001);      // 1 pt = 0.376 mm
  close(toMM(cicero(1)), 4.51, 0.01);// 1 cicero = 4.51 mm
  close(mm(300), 798, 0.6);          // French foot: 30 cm = 798 pt
});

test('paper: ISO 216 table exact (MB p.16)', () => {
  assert.deepEqual(PAPER_MM.A4, [210, 297]);
  assert.deepEqual(PAPER_MM.A0, [841, 1189]);
  assert.deepEqual(PAPER_MM.A10, [26, 37]);
  // halving: A(n+1) width = A(n) height / 2 (floor'd by DIN rounding)
  const a4 = paper('A4');
  close(a4.w, mm(210), 0.01);
  close(a4.h, mm(297), 0.01);
});

test('line divisions: the 57→55 worked example (MB pp.58-59)', () => {
  // 57 lines wanted as 4 fields: 57−3 = 54, 54/4 = 13.5 — no half lines, so 13
  // lines per field, total 4×13+3 = 55.
  const divs = lineDivisions(55, 1);
  assert.ok(divs.some((d) => d.fields === 4 && d.lines === 13));
});

test('line divisions: 53 = 9×5+8 = 6×8+5 (MB p.67)', () => {
  const divs = lineDivisions(53, 1);
  assert.ok(divs.some((d) => d.fields === 9 && d.lines === 5));
  assert.ok(divs.some((d) => d.fields === 6 && d.lines === 8));
});

test('line divisions: MB’s five ways for 59 lines (MB p.67)', () => {
  // The formula k·m + (k−1) = 59 ⇔ k·(m+1) = 60 has more solutions than MB
  // tabulates; his five are exactly those with ≥4 fields AND ≥4 lines per
  // field — fields shallower than 4 lines are impractical for pictures.
  const practical = lineDivisions(59, 1).filter((d) => d.fields >= 4 && d.lines >= 4);
  assert.deepEqual(
    practical.map((d) => [d.fields, d.lines]),
    [[12, 4], [10, 5], [6, 9], [5, 11], [4, 14]]
  );
});

test('cross-size baseline module: 24pt (MB pp.59, 66, 87)', () => {
  assert.equal(3 * (7 + 1), 24);   // 7pt + 1pt lead × 3 lines
  assert.equal(2 * (10 + 2), 24);  // 10pt + 2pt lead × 2 lines
  assert.equal(1 * (20 + 4), 24);  // 20pt + 4pt lead × 1 line
  assert.equal(2 * (9 + 3), 24);   // the book's own text (9/3)
  assert.equal(3 * (7 + 1), 2 * (9 + 3)); // captions align with text 3:2
});

test('gerstner number: 58 is minimal for divisions 1..6 at gutter 2 (KG p.61)', () => {
  assert.equal(gerstnerNumber([1, 2, 3, 4, 5, 6], 2), 58);
  const widths = mobileWidths(58, [1, 2, 3, 4, 5, 6], 2);
  assert.deepEqual(widths, { 1: 58, 2: 28, 3: 18, 4: 13, 5: 10, 6: 8 });
});

test('gerstner arithmetic: the exact decompositions (KG p.61)', () => {
  assert.equal(2 * 28 + 2, 58);
  assert.equal(3 * 18 + 2 * 2, 58);
  assert.equal(4 * 13 + 3 * 2, 58);
  assert.equal(5 * 10 + 4 * 2, 58);
  assert.equal(6 * 8 + 5 * 2, 58);
  assert.equal(columnWidth(58, 4, 2), 13);
  assert.equal(columnWidth(57, 4, 2), null); // 57 does not divide
});

test('margin canons (MB pp.41, 51)', () => {
  assert.deepEqual(MARGIN_CANONS.mb, { inner: 1, head: 1.5, outer: 2, tail: 3 });
  assert.deepEqual(MARGIN_CANONS.golden, { inner: 3, head: 5, outer: 5, tail: 8 });
  const m = marginsFromRatio('mb', 20);
  assert.equal(m.tail, 60);
  assert.equal(marginAdvisories(m).length, 0); // the canon passes its own advisories
});

test('type area = half the paper area (MB p.51 diagrams 1-2)', () => {
  const page = paper('A4');
  const m = marginsForAreaFraction(page, 'mb', 0.5);
  const ta = typeArea(page, m);
  close(ta.w * ta.h, page.w * page.h * 0.5, 1);
});

test('margin advisories catch the book’s bad examples (MB pp.40-41)', () => {
  const equal = { inner: 40, head: 40, outer: 40, tail: 40 };
  const adv = marginAdvisories(equal);
  assert.ok(adv.some((a) => a.includes('indecision')));
  const sunk = { inner: 20, head: 60, outer: 30, tail: 30 };
  assert.ok(marginAdvisories(sunk).some((a) => a.includes('float')));
});

test('the 8-field reference grid (MB p.73)', () => {
  const g = presets.mb8();
  assert.equal(g.fields.length, 8);
  close(g.columns[0].w, cicero(19));
  close(g.rows[0].h, cicero(12, 9));
  close(g.typeArea.w, cicero(38, 12));   // 2×19c + 12pt
  close(g.typeArea.h, cicero(54, 9));    // 4×12c9 + 3×15pt = 54c9 ≈ 24.7 cm
  close(toMM(g.typeArea.h), 247, 1.5);
});

test('the 20-field reference grid (MB p.77)', () => {
  const g = presets.mb20();
  assert.equal(g.fields.length, 20);
  close(g.columns[0].w, cicero(8, 10));
  close(g.rows[0].h, cicero(9, 10));
  close(g.typeArea.w, cicero(39, 4));    // 4×8c10 + 3×16pt
  close(g.typeArea.h, cicero(53, 10));   // 5×9c10 + 4×14pt
});

test('the 32-field reference grid shares the 8-field envelope (MB p.88)', () => {
  const g8 = presets.mb8();
  const g32 = presets.mb32();
  assert.equal(g32.fields.length, 32);
  close(g32.typeArea.w, cicero(39));     // 4×9c + 3×12pt = exactly 39c
  close(g32.typeArea.h, cicero(54, 9));  // same depth as the 8-field grid
  close(g32.typeArea.h, g8.typeArea.h);
});

test('canon-mode grid fits fields to whole lines (MB p.58)', () => {
  const g = grid({
    page: 'A4',
    margins: { inner: 40, head: 50, outer: 60, tail: 90 },
    columns: 2, columnGutter: 12,
    line: 12, rows: 4, rowGutterLines: 1,
  });
  // depth is an exact multiple of the line
  close(g.typeArea.h % 12, 0, 1e-9);
  // k·m + (k−1)·g = N
  assert.equal(4 * g.linesPerField + 3 * g.rowGutterLines, g.totalLines);
  // field boundaries land on baselines: each field height = whole lines
  close(g.rows[0].h, g.linesPerField * 12, 1e-9);
  close(g.rowGutter, 12, 1e-9);
});

test('merged fields include interior gutters (MB p.60)', () => {
  const g = presets.mb32();
  const one = g.field(0, 0);
  const two = g.field(0, 0, 1, 2);
  close(two.h, one.h * 2 + g.rowGutter, 0.01);
  const wide = g.field(0, 0, 4, 1);
  close(wide.w, g.typeArea.w, 0.01);
});

test('picture-format vocabulary: columns × rows sizes (MB pp.75, 79, 90-92)', () => {
  assert.equal(presets.mb8().formats().length, 8);
  assert.equal(presets.mb20().formats().length, 20);
  assert.equal(presets.mb32().formats().length, 32);
});

test('mobile grid: Capital spec (KG p.61)', () => {
  const mg = mobileGrid({ unit: 10, units: 58, gutter: 2, divisions: [1, 2, 3, 4, 5, 6] });
  assert.equal(mg.byDivision[4].columnUnits, 13);
  assert.equal(mg.byDivision[6].columns.length, 6);
  // full area is square: 580 × 580 pt
  close(mg.size.w, 580);
  close(mg.size.h, 580);
  // a 2-column field on the 4-division spans 13+2+13 = 28 units — the same as
  // one column of the 2-division (the divisions interlock)
  const f = mg.field(4, 0, 0, 2, 1);
  close(f.w, 28 * 10);
  close(f.w, mg.byDivision[2].columns[0].w);
});

test('mobile grid rejects a non-dividing unit count with a helpful error', () => {
  assert.throws(() => mobileGrid({ units: 57 }), /58/);
});
