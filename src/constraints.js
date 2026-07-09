// The constraint vocabulary. Constraints come in three strengths:
//   unary  — filters one item's candidate placements (cheap, applied first)
//   binary — relates two placed items (checked during backtracking)
//   global — judged on the complete layout (checked last)
// A placement is {c, r, cSpan, rSpan} on the grid's column×row field lattice.

class FieldConstraint {
  constructor(name) {
    this.kind = 'unary';
    this.name = name;
    this.tests = [];
  }
  _add(fn) { this.tests.push(fn); return this; }
  test(a, g) { return this.tests.every((t) => t(a, g)); }

  cols(n) { return this._add((a) => a.cSpan === n); }
  minCols(n) { return this._add((a) => a.cSpan >= n); }
  maxCols(n) { return this._add((a) => a.cSpan <= n); }
  rows(n) { return this._add((a) => a.rSpan === n); }
  minRows(n) { return this._add((a) => a.rSpan >= n); }
  maxRows(n) { return this._add((a) => a.rSpan <= n); }
  at(c, r) { return this._add((a) => a.c === c && a.r === r); }
  inColumns(list) { return this._add((a) => { for (let i = a.c; i < a.c + a.cSpan; i++) if (!list.includes(i)) return false; return true; }); }
  fullWidth() { return this._add((a, g) => a.cSpan === g.columns.length); }
  // Item lies fully inside the top/middle/bottom band covering `frac` of the rows.
  inBand(where, frac = 1 / 3) {
    return this._add((a, g) => {
      const R = g.rows.length;
      const depth = Math.max(1, Math.round(R * frac));
      if (where === 'top') return a.r + a.rSpan <= depth;
      if (where === 'bottom') return a.r >= R - depth;
      if (where === 'middle') {
        const lo = Math.floor((R - depth) / 2);
        return a.r >= lo && a.r + a.rSpan <= lo + depth;
      }
      throw new Error(`inBand: unknown band '${where}'`);
    });
  }
  touchesTop() { return this._add((a) => a.r === 0); }
  touchesBottom() { return this._add((a, g) => a.r + a.rSpan === g.rows.length); }
}

class AlignConstraint {
  constructor(a, b) { this.kind = 'binary'; this.a = a; this.b = b; this.tests = []; }
  _add(fn) { this.tests.push(fn); return this; }
  test(pa, pb) { return this.tests.every((t) => t(pa, pb)); }
  leftEdge() { return this._add((pa, pb) => pa.c === pb.c); }
  rightEdge() { return this._add((pa, pb) => pa.c + pa.cSpan === pb.c + pb.cSpan); }
  topEdge() { return this._add((pa, pb) => pa.r === pb.r); }
  bottomEdge() { return this._add((pa, pb) => pa.r + pa.rSpan === pb.r + pb.rSpan); }
  sameColumns() { return this.leftEdge().rightEdge(); }
  sameRows() { return this.topEdge().bottomEdge(); }
}

class OrderConstraint {
  // a entirely below b (or above), optionally with a minimum row gap.
  constructor(a, b, dir) { this.kind = 'binary'; this.a = a; this.b = b; this.dir = dir; this.gap = 0; }
  byAtLeast(rows) { this.gap = rows; return this; }
  test(pa, pb) {
    if (this.dir === 'below') return pa.r >= pb.r + pb.rSpan + this.gap;
    return pa.r + pa.rSpan + this.gap <= pb.r;
  }
}

class WhitespaceConstraint {
  constructor() { this.kind = 'global'; this.min = 0; }
  atLeast(frac) { this.min = frac; return this; }
  test(assignments, g) {
    const total = g.columns.length * g.rows.length;
    let occupied = 0;
    const seen = new Set();
    for (const a of Object.values(assignments)) {
      for (let c = a.c; c < a.c + a.cSpan; c++) for (let r = a.r; r < a.r + a.rSpan; r++) {
        const key = c + ':' + r;
        if (!seen.has(key)) { seen.add(key); occupied++; }
      }
    }
    return 1 - occupied / total >= this.min;
  }
}

class DistinctSizesConstraint {
  // "The fewer the differences in the size of the illustrations, the quieter
  // the impression created by the design." (MB p.11)
  constructor() { this.kind = 'global'; this.max = Infinity; }
  atMost(n) { this.max = n; return this; }
  test(assignments) {
    const sizes = new Set(Object.values(assignments).map((a) => a.cSpan + 'x' + a.rSpan));
    return sizes.size <= this.max;
  }
}

export const field = (name) => new FieldConstraint(name);
export const align = (a, b) => new AlignConstraint(a, b);
export const below = (a, b) => new OrderConstraint(a, b, 'below');
export const above = (a, b) => new OrderConstraint(a, b, 'above');
export const whitespace = () => new WhitespaceConstraint();
export const distinctSizes = () => new DistinctSizesConstraint();
