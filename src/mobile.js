// Gerstner's mobile grid (KG p.61, the Capital magazine grid). One square area
// measured in UNITS — a unit being one line of the basic typeface including its
// lead (Capital: 10 pt) — carrying several column divisions SIMULTANEOUSLY.
// Gutter between columns is a fixed number of units (Capital: 2). The unit
// count must divide "in every case without a remainder": n·w + (n−1)·g = N
// for every division n. 58 is the minimal N for divisions 1..6 at g=2.

import { mobileWidths, gerstnerNumber } from './divisions.js';

export function mobileGrid({
  unit = 10,                    // points per unit (one line incl. lead)
  units = 58,                   // units across (and down — the area is square in units)
  unitsDown = null,             // override for non-square areas
  gutter = 2,                   // units between columns/rows
  divisions = [1, 2, 3, 4, 5, 6],
  origin = { x: 0, y: 0 },
} = {}) {
  const N = units;
  const M = unitsDown ?? units;
  const widths = mobileWidths(N, divisions, gutter);   // throws if any n fails
  const heights = mobileWidths(M, divisions, gutter);

  const size = { w: N * unit, h: M * unit };

  // Column/row edges for a given division n.
  function tracks(count, span, sizes) {
    const w = sizes[count];
    const out = [];
    for (let i = 0; i < count; i++) out.push({ start: i * (w + gutter), size: w });
    return out;
  }

  const byDivision = {};
  for (const n of divisions) {
    byDivision[n] = {
      n,
      columnUnits: widths[n],
      rowUnits: heights[n],
      columns: tracks(n, N, widths).map((t) => ({ x: origin.x + t.start * unit, w: t.size * unit })),
      rows: tracks(n, M, heights).map((t) => ({ y: origin.y + t.start * unit, h: t.size * unit })),
    };
  }

  return {
    unit, units: N, unitsDown: M, gutter, divisions: divisions.slice(),
    origin, size, byDivision,

    // Field on division n: columns c..c+cSpan-1 × rows r..r+rSpan-1, gutters
    // interior to the span included.
    field(n, c, r, cSpan = 1, rSpan = 1) {
      const d = byDivision[n];
      if (!d) throw new Error(`Division ${n} not in this grid`);
      if (c < 0 || r < 0 || c + cSpan > n || r + rSpan > n) {
        throw new Error(`field(${n}: ${c},${r},${cSpan},${rSpan}) outside ${n}×${n} division`);
      }
      const cu = d.columnUnits, ru = d.rowUnits;
      return {
        x: origin.x + c * (cu + gutter) * unit,
        y: origin.y + r * (ru + gutter) * unit,
        w: (cSpan * cu + (cSpan - 1) * gutter) * unit,
        h: (rSpan * ru + (rSpan - 1) * gutter) * unit,
      };
    },

    // Compound field: column division and row division chosen INDEPENDENTLY —
    // a block can be 2-division wide and 6-division deep. This is the real
    // freedom of the mobile grid: all divisions coexist on both axes.
    fieldCR({ colDiv, rowDiv, c, r, cSpan = 1, rSpan = 1 }) {
      const dc = byDivision[colDiv], dr = byDivision[rowDiv];
      if (!dc || !dr) throw new Error(`Divisions ${colDiv}/${rowDiv} not in this grid`);
      if (c < 0 || r < 0 || c + cSpan > colDiv || r + rSpan > rowDiv) {
        throw new Error(`fieldCR outside ${colDiv}×${rowDiv} division`);
      }
      const cu = dc.columnUnits, ru = dr.rowUnits;
      return {
        x: origin.x + c * (cu + gutter) * unit,
        y: origin.y + r * (ru + gutter) * unit,
        w: (cSpan * cu + (cSpan - 1) * gutter) * unit,
        h: (rSpan * ru + (rSpan - 1) * gutter) * unit,
      };
    },

    // Every unit boundary (the fine mesh the divisions all live on).
    unitLines() {
      const v = [], h = [];
      for (let i = 0; i <= N; i++) v.push(origin.x + i * unit);
      for (let j = 0; j <= M; j++) h.push(origin.y + j * unit);
      return { vertical: v, horizontal: h };
    },
  };
}

export { gerstnerNumber };
