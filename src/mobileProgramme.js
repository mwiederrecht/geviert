// Programmes over Gerstner's mobile grid. The compound move: each item may be
// placed on a DIFFERENT column division of the same area — a headline on the
// 2-division, images on the 3-division, captions on the 6-division — and the
// solver works in unit space where all divisions interlock (KG p.61).
//
// A placement: { n, c, r, cSpan, rSpan } plus its unit rect { ux, uy, uw, uh }.

import { Rand } from './random.js';

class MField {
  constructor(name) { this.kind = 'unary'; this.name = name; this.tests = []; }
  _add(fn) { this.tests.push(fn); return this; }
  test(a, mg) { return this.tests.every((t) => t(a, mg)); }
  division(n) { return this._add((a) => a.n === n); }
  divisions(list) { return this._add((a) => list.includes(a.n)); }
  rowDivision(m) { return this._add((a) => a.m === m); }
  cols(n) { return this._add((a) => a.cSpan === n); }
  minCols(n) { return this._add((a) => a.cSpan >= n); }
  maxCols(n) { return this._add((a) => a.cSpan <= n); }
  rows(n) { return this._add((a) => a.rSpan === n); }
  minRows(n) { return this._add((a) => a.rSpan >= n); }
  maxRows(n) { return this._add((a) => a.rSpan <= n); }
  fullWidth() { return this._add((a) => a.cSpan === a.n); }
  // band by unit-space fraction of the area's height
  inBand(where, frac = 1 / 3) {
    return this._add((a, mg) => {
      const M = mg.unitsDown;
      const depth = M * frac;
      if (where === 'top') return a.uy + a.uh <= depth + 1e-9;
      if (where === 'bottom') return a.uy >= M - depth - 1e-9;
      if (where === 'middle') return a.uy >= (M - depth) / 2 - 1e-9 && a.uy + a.uh <= (M + depth) / 2 + 1e-9;
      throw new Error(`inBand: unknown band '${where}'`);
    });
  }
}

class MAlign {
  constructor(a, b) { this.kind = 'binary'; this.a = a; this.b = b; this.tests = []; }
  _add(fn) { this.tests.push(fn); return this; }
  test(pa, pb) { return this.tests.every((t) => t(pa, pb)); }
  left() { return this._add((pa, pb) => Math.abs(pa.ux - pb.ux) < 1e-9); }
  right() { return this._add((pa, pb) => Math.abs(pa.ux + pa.uw - (pb.ux + pb.uw)) < 1e-9); }
  top() { return this._add((pa, pb) => Math.abs(pa.uy - pb.uy) < 1e-9); }
  bottom() { return this._add((pa, pb) => Math.abs(pa.uy + pa.uh - (pb.uy + pb.uh)) < 1e-9); }
}

class MBelow {
  constructor(a, b, dir) { this.kind = 'binary'; this.a = a; this.b = b; this.dir = dir; this.gapUnits = 0; }
  byAtLeast(units) { this.gapUnits = units; return this; }
  test(pa, pb) {
    if (this.dir === 'below') return pa.uy >= pb.uy + pb.uh + this.gapUnits - 1e-9;
    return pa.uy + pa.uh + this.gapUnits <= pb.uy + 1e-9;
  }
}

class MWhitespace {
  constructor() { this.kind = 'global'; this.min = 0; }
  atLeast(frac) { this.min = frac; return this; }
  test(assignments, mg) {
    const total = mg.units * mg.unitsDown;
    let filled = 0;
    for (const a of Object.values(assignments)) filled += a.uw * a.uh;
    return 1 - filled / total >= this.min; // items never overlap, so a straight sum
  }
}

export const mfield = (name) => new MField(name);
export const malign = (a, b) => new MAlign(a, b);
export const mbelow = (a, b) => new MBelow(a, b, 'below');
export const mabove = (a, b) => new MBelow(a, b, 'above');
export const mwhitespace = () => new MWhitespace();

function unitRect(mg, colDiv, rowDiv, c, r, cSpan, rSpan) {
  const cu = mg.byDivision[colDiv].columnUnits;
  const ru = mg.byDivision[rowDiv].rowUnits;
  const g = mg.gutter;
  return {
    ux: c * (cu + g), uy: r * (ru + g),
    uw: cSpan * cu + (cSpan - 1) * g, uh: rSpan * ru + (rSpan - 1) * g,
  };
}

const overlap = (a, b) =>
  a.ux < b.ux + b.uw - 1e-9 && b.ux < a.ux + a.uw - 1e-9 &&
  a.uy < b.uy + b.uh - 1e-9 && b.uy < a.uy + a.uh - 1e-9;

function score(assignments, mg) {
  const items = Object.values(assignments);
  const M = mg.unitsDown, N = mg.units;
  let shared = 0;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (Math.abs(a.ux - b.ux) < 1e-9) shared++;
    if (Math.abs(a.ux + a.uw - (b.ux + b.uw)) < 1e-9) shared++;
    if (Math.abs(a.uy - b.uy) < 1e-9) shared++;
    if (Math.abs(a.uy + a.uh - (b.uy + b.uh)) < 1e-9) shared++;
  }
  let filled = 0, my = 0;
  for (const a of items) { filled += a.uw * a.uh; my += (a.uy + a.uh / 2) * a.uw * a.uh; }
  const ws = 1 - filled / (N * M);
  const wsScore = ws < 0.15 ? ws / 0.15 : ws > 0.5 ? Math.max(0, 1 - (ws - 0.5) / 0.35) : 1;
  const comY = filled ? my / filled / M : 0.5;
  const balScore = comY <= 0.5 ? 1 - Math.abs(comY - 0.42) : Math.max(0, 1 - (comY - 0.5) * 2.5);
  return shared / Math.max(1, items.length * 2) + 2 * wsScore + balScore;
}

// mobileProgramme({ grid: mobileGrid(...), content, constraints })
// content: { name: { divisions, cols, rows } } — divisions defaults to all,
// cols/rows as number | [min,max] within the chosen division.
export function mobileProgramme({ grid: mg, content, constraints = [] } = {}) {
  if (!mg || !mg.byDivision) throw new Error('mobileProgramme requires a mobileGrid');
  if (!content || Object.keys(content).length === 0) throw new Error('mobileProgramme requires content');

  const names = Object.keys(content);
  const unary = new Map(), binary = [], globals = [];
  for (const con of constraints) {
    if (con.kind === 'unary') { (unary.get(con.name) ?? unary.set(con.name, []).get(con.name)).push(con); }
    else if (con.kind === 'binary') binary.push(con);
    else globals.push(con);
  }

  const range = (v, max) => v == null ? [1, max] : typeof v === 'number' ? [v, v] : v;

  function candidatesFor(name) {
    const spec = content[name] || {};
    const colDivs = (spec.divisions ?? mg.divisions).filter((n) => mg.byDivision[n]);
    const tests = unary.get(name) || [];
    const out = [];
    for (const n of colDivs) {
      // Row division defaults to the column division; rowDivisions unlocks the
      // compound move (2-division wide, 6-division deep, etc.).
      const rowDivs = (spec.rowDivisions ?? [n]).filter((m) => mg.byDivision[m]);
      for (const m of rowDivs) {
        const [minC, maxC] = range(spec.cols, n);
        const [minR, maxR] = range(spec.rows, m);
        for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
          for (let rSpan = minR; rSpan <= Math.min(maxR, m - r); rSpan++) {
            for (let cSpan = minC; cSpan <= Math.min(maxC, n - c); cSpan++) {
              const a = { n, m, c, r, cSpan, rSpan, ...unitRect(mg, n, m, c, r, cSpan, rSpan) };
              if (tests.every((t) => t.test(a, mg))) out.push(a);
            }
          }
        }
      }
    }
    return out;
  }

  function* enumerate(locks = {}, rand = null) {
    const cand = names.map((nm) => {
      if (locks[nm]) return [locks[nm]];
      const list = candidatesFor(nm);
      return rand ? rand.shuffle(list) : list;
    });
    const placed = {};
    function* place(i) {
      if (i === names.length) {
        if (globals.every((con) => con.test(placed, mg))) yield { ...placed };
        return;
      }
      const name = names[i];
      outer: for (const a of cand[i]) {
        for (let j = 0; j < i; j++) if (overlap(a, placed[names[j]])) continue outer;
        for (const con of binary) {
          const pa = con.a === name ? a : placed[con.a];
          const pb = con.b === name ? a : placed[con.b];
          if (pa && pb && (con.a === name || con.b === name) && !con.test(pa, pb)) continue outer;
        }
        placed[name] = a;
        yield* place(i + 1);
        delete placed[name];
      }
    }
    yield* place(0);
  }

  function toLayout(assignments, meta = {}) {
    const rects = {};
    for (const [nm, a] of Object.entries(assignments)) {
      rects[nm] = mg.fieldCR({ colDiv: a.n, rowDiv: a.m, c: a.c, r: a.r, cSpan: a.cSpan, rSpan: a.rSpan });
    }
    return { assignments, rects, grid: mg, score: score(assignments, mg), ...meta };
  }

  return {
    grid: mg,
    solutions({ limit = 10000, locks = {} } = {}) {
      const out = [];
      for (const a of enumerate(locks)) { out.push(toLayout(a, { index: out.length })); if (out.length >= limit) break; }
      return out;
    },
    count({ limit = 1000000, locks = {} } = {}) {
      let n = 0;
      for (const _ of enumerate(locks)) if (++n >= limit) break;
      return n;
    },
    sample(seed, n = 400, { locks = {} } = {}) {
      const out = [];
      for (let k = 0; k < n; k++) {
        const rand = new Rand(`sample:${seed}:${k}`);
        for (const a of enumerate(locks, rand)) { out.push(toLayout(a, { index: k })); break; }
      }
      return out;
    },
    layout(seed, { pool = 20000, elite = 0.2, locks = {}, samples = 500 } = {}) {
      const small = this.count({ limit: pool + 1, locks }) <= pool;
      const sols = small ? this.solutions({ limit: pool, locks }) : this.sample(seed, samples, { locks });
      if (!sols.length) throw new Error('Mobile programme has no valid layouts under these constraints');
      const ranked = sols.slice().sort((a, b) => b.score - a.score || a.index - b.index);
      const take = Math.max(1, Math.floor(ranked.length * elite));
      return { ...ranked[new Rand('mobile:' + seed).int(0, take - 1)], seed };
    },
    reroll(seed, { lock = [], from, ...opts } = {}) {
      if (!from) throw new Error('reroll needs { from: previousLayout }');
      const locks = {};
      for (const nm of lock) { locks[nm] = from.assignments[nm]; }
      return this.layout(seed, { ...opts, locks });
    },
  };
}
