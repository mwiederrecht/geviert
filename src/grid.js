// The Müller-Brockmann modular grid. Construction follows the book's pipeline
// (p.61): type area → columns + gutter → field rows fitted to WHOLE lines of
// text. The line (size + leading) is the atomic vertical unit; there are no
// half lines (pp.58-59), and the gutter between stacked fields is a whole
// number of empty lines (Leerzeilen, p.62).

import { paper, cicero } from './units.js';
import { typeArea as computeTypeArea, marginsFromRatio } from './typearea.js';

// grid(spec) → geometry. Two ways in:
//
// Canon mode (the book's workflow):
//   grid({ page: 'A4', margins: {...}|'mb'+scale, columns: 2, columnGutter: 12,
//          line: 12, rows: 4, rowGutterLines: 1 })
//   The field depth is fitted to whole lines: the draft type area's line count
//   is adjusted DOWN to the next count that divides (p.58: "we look for the
//   next smallest number which is divisible").
//
// Plate mode (reproducing a dimensioned plate exactly):
//   grid({ page: 'A4', fieldWidth, fieldHeight, columns, rows,
//          columnGutter, rowGutter, line, position: {x,y}|'float' })
//   Field dimensions are trusted verbatim; the type area is derived.
export function grid(spec) {
  const page = resolvePage(spec.page);
  if (spec.fieldWidth != null && spec.fieldHeight != null) return plateGrid(page, spec);
  return canonGrid(page, spec);
}

function resolvePage(p) {
  if (p == null) return paper('A4');
  if (typeof p === 'string') return paper(p);
  if (Array.isArray(p)) return paper(p[0], p[1]);
  if (p.w > 0 && p.h > 0) return { w: p.w, h: p.h };
  throw new Error('page must be a paper name or {w, h} in points');
}

function resolveMargins(page, m) {
  if (m == null) throw new Error('canon mode requires margins');
  if (typeof m === 'string' || m.ratio) {
    const name = typeof m === 'string' ? m : m.ratio;
    const scale = m.scale ?? page.w / 20; // sane default scale
    return marginsFromRatio(name, scale);
  }
  return m;
}

function canonGrid(page, spec) {
  const {
    columns = 2, columnGutter = 12, line, rows = 4, rowGutterLines = 1, side = 'right',
  } = spec;
  if (!(line > 0)) throw new Error('canon mode requires line (type size + leading, in points)');
  const margins = resolveMargins(page, spec.margins);
  const draft = computeTypeArea(page, margins, side);

  // Fit the draft depth to whole lines, then adjust to the field division:
  // k·m + (k−1)·g = N (p.58-59, the 57→55 worked example).
  const g = rowGutterLines;
  let N = Math.floor(draft.h / line);
  let m = Math.floor((N - (rows - 1) * g) / rows);
  if (m < 1) throw new Error(`Type area too shallow for ${rows} field rows at ${line}pt lines`);
  N = rows * m + (rows - 1) * g;
  const depth = N * line;

  const columnWidth = (draft.w - (columns - 1) * columnGutter) / columns;
  if (columnWidth <= 0) throw new Error('Column gutters consume the type area');

  return buildGeometry({
    page, spec,
    typeArea: { x: draft.x, y: draft.y, w: draft.w, h: depth },
    columns, columnWidth, columnGutter,
    rows, fieldHeight: m * line, rowGutter: g * line,
    line, linesPerField: m, rowGutterLines: g, totalLines: N,
    adjusted: { draftDepth: draft.h, draftLines: Math.floor(draft.h / line) },
  });
}

function plateGrid(page, spec) {
  const {
    fieldWidth, fieldHeight, columns, rows, columnGutter, rowGutter, line = null,
  } = spec;
  for (const [k, v] of Object.entries({ fieldWidth, fieldHeight, columns, rows, columnGutter, rowGutter })) {
    if (!(v > 0)) throw new Error(`plate mode requires ${k}`);
  }
  const w = columns * fieldWidth + (columns - 1) * columnGutter;
  const h = rows * fieldHeight + (rows - 1) * rowGutter;
  if (w > page.w || h > page.h) throw new Error('Grid exceeds the page');

  let x, y;
  if (spec.position && spec.position !== 'float') {
    ({ x, y } = spec.position);
  } else {
    // Our positioning choice (the plates don't dimension margins): distribute
    // leftover 1:2 inner:outer and 1:2 head:tail — unequal margins, tail deep,
    // per the book's advisories (pp.41, 51).
    x = (page.w - w) / 3;
    y = (page.h - h) / 3;
  }
  // Verso (left-hand) pages mirror laterally: the narrow inner margin stays
  // at the spine (MB p.51, the book-spread construction).
  if (spec.side === 'left') x = page.w - w - x;

  return buildGeometry({
    page, spec,
    typeArea: { x, y, w, h },
    columns, columnWidth: fieldWidth, columnGutter,
    rows, fieldHeight, rowGutter,
    line, linesPerField: line ? Math.round(fieldHeight / line) : null,
    rowGutterLines: line ? Math.round(rowGutter / line) : null,
    totalLines: line ? Math.round(h / line) : null,
    adjusted: null,
  });
}

function buildGeometry(g) {
  const { typeArea: ta, columns, columnWidth, columnGutter, rows, fieldHeight, rowGutter } = g;

  const cols = [];
  for (let c = 0; c < columns; c++) cols.push({ x: ta.x + c * (columnWidth + columnGutter), w: columnWidth });
  const rowList = [];
  for (let r = 0; r < rows; r++) rowList.push({ y: ta.y + r * (fieldHeight + rowGutter), h: fieldHeight });

  const fields = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
    fields.push({ c, r, x: cols[c].x, y: rowList[r].y, w: columnWidth, h: fieldHeight });
  }

  const baselines = [];
  if (g.line) {
    // First line flush to field top, last line stands on field bottom (p.58):
    // baselines sit at the BOTTOM of each line slot.
    for (let i = 1; i <= g.totalLines; i++) baselines.push(ta.y + i * g.line);
  }

  const geometry = {
    page: g.page,
    typeArea: ta,
    columns: cols,
    rows: rowList,
    fields,
    line: g.line,
    linesPerField: g.linesPerField,
    rowGutterLines: g.rowGutterLines,
    totalLines: g.totalLines,
    columnGutter,
    rowGutter,
    adjusted: g.adjusted,

    // Merged block of fields: c..c+cSpan-1 × r..r+rSpan-1, including the
    // gutters interior to the span (fields merge, p.60).
    field(c, r, cSpan = 1, rSpan = 1) {
      if (c < 0 || r < 0 || c + cSpan > columns || r + rSpan > rows) {
        throw new Error(`field(${c},${r},${cSpan},${rSpan}) outside ${columns}×${rows} grid`);
      }
      return {
        x: cols[c].x,
        y: rowList[r].y,
        w: cSpan * columnWidth + (cSpan - 1) * columnGutter,
        h: rSpan * fieldHeight + (rSpan - 1) * rowGutter,
      };
    },

    // The permitted picture-format vocabulary: every w×h field span
    // (MB p.75: 8 formats; p.79: 20; pp.90-92: 32 — always columns × rows).
    formats() {
      const out = [];
      for (let w = 1; w <= columns; w++) for (let h = 1; h <= rows; h++) {
        out.push({ cSpan: w, rSpan: h, ...sizeOf(w, h) });
      }
      return out;
    },

    baselines() { return baselines.slice(); },
  };

  function sizeOf(cSpan, rSpan) {
    return {
      w: cSpan * columnWidth + (cSpan - 1) * columnGutter,
      h: rSpan * fieldHeight + (rSpan - 1) * rowGutter,
    };
  }

  return geometry;
}

// The three dimensioned reference grids for A4 (MB pp.73, 77, 88). Measurements
// verbatim from the plates, in ciceros/points. All share the ≈39-cicero type area.
export const presets = {
  // 8 fields = 2×4; field 19c × 12c9; gutters 12pt / 15pt (p.73)
  mb8: (opts = {}) => grid({
    page: 'A4', columns: 2, rows: 4,
    fieldWidth: cicero(19), fieldHeight: cicero(12, 9),
    columnGutter: 12, rowGutter: 15, line: opts.line ?? 12, ...opts,
  }),
  // 20 fields = 4×5; field 8c10 × 9c10; gutters 16pt / 14pt (p.77)
  mb20: (opts = {}) => grid({
    page: 'A4', columns: 4, rows: 5,
    fieldWidth: cicero(8, 10), fieldHeight: cicero(9, 10),
    columnGutter: 16, rowGutter: 14, line: opts.line ?? 12, ...opts,
  }),
  // 32 fields = 4×8; field 9c × 5c9; gutters 12pt / 15pt (p.88) — the book's own grid
  mb32: (opts = {}) => grid({
    page: 'A4', columns: 4, rows: 8,
    fieldWidth: cicero(9), fieldHeight: cicero(5, 9),
    columnGutter: 12, rowGutter: 15, line: opts.line ?? 12, ...opts,
  }),
};
