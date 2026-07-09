// Compound programmes: several modular grids overlaid on one page (MB p.115:
// "The 16-part grid is combined with a 20-part grid... The combination of two
// grids calls for skill and sensitivity in the designer"). Each content item
// is assigned to one grid; the solver works in POINT space so items on
// different grids cannot collide even though their lattices differ.

import { Rand } from './random.js';

class CField {
  constructor(name) { this.kind = 'unary'; this.name = name; this.tests = []; }
  _add(fn) { this.tests.push(fn); return this; }
  test(a, ctx) { return this.tests.every((t) => t(a, ctx)); }
  onGrid(i) { return this._add((a) => a.g === i); }
  cols(n) { return this._add((a) => a.cSpan === n); }
  minCols(n) { return this._add((a) => a.cSpan >= n); }
  maxCols(n) { return this._add((a) => a.cSpan <= n); }
  rows(n) { return this._add((a) => a.rSpan === n); }
  minRows(n) { return this._add((a) => a.rSpan >= n); }
  maxRows(n) { return this._add((a) => a.rSpan <= n); }
  fullWidth() { return this._add((a, ctx) => a.cSpan === ctx.grids[a.g].columns.length); }
  // band as a fraction of the union type-area height, in point space
  inBand(where, frac = 1 / 3) {
    return this._add((a, ctx) => {
      const { y0, y1 } = ctx.bounds;
      const depth = (y1 - y0) * frac;
      if (where === 'top') return a.y + a.h <= y0 + depth + 0.5;
      if (where === 'bottom') return a.y >= y1 - depth - 0.5;
      if (where === 'middle') return a.y >= y0 + ((y1 - y0) - depth) / 2 - 0.5 && a.y + a.h <= y0 + ((y1 - y0) + depth) / 2 + 0.5;
      throw new Error(`inBand: unknown band '${where}'`);
    });
  }
}

class CAlign {
  constructor(a, b) { this.kind = 'binary'; this.a = a; this.b = b; this.tests = []; this.tol = 0.5; }
  _add(fn) { this.tests.push(fn); return this; }
  test(pa, pb) { return this.tests.every((t) => t(pa, pb)); }
  left() { return this._add((pa, pb) => Math.abs(pa.x - pb.x) < this.tol); }
  right() { return this._add((pa, pb) => Math.abs(pa.x + pa.w - (pb.x + pb.w)) < this.tol); }
  top() { return this._add((pa, pb) => Math.abs(pa.y - pb.y) < this.tol); }
  bottom() { return this._add((pa, pb) => Math.abs(pa.y + pa.h - (pb.y + pb.h)) < this.tol); }
}

class CBelow {
  constructor(a, b, dir) { this.kind = 'binary'; this.a = a; this.b = b; this.dir = dir; this.gapPt = 0; }
  byAtLeast(pt) { this.gapPt = pt; return this; }
  test(pa, pb) {
    if (this.dir === 'below') return pa.y >= pb.y + pb.h + this.gapPt - 0.5;
    return pa.y + pa.h + this.gapPt <= pb.y + 0.5;
  }
}

class CWhitespace {
  constructor() { this.kind = 'global'; this.min = 0; }
  atLeast(frac) { this.min = frac; return this; }
  test(assignments, ctx) {
    const { x0, y0, x1, y1 } = ctx.bounds;
    const total = (x1 - x0) * (y1 - y0);
    let filled = 0;
    for (const a of Object.values(assignments)) filled += a.w * a.h; // non-overlapping
    return 1 - filled / total >= this.min;
  }
}

export const cfield = (name) => new CField(name);
export const calign = (a, b) => new CAlign(a, b);
export const cbelow = (a, b) => new CBelow(a, b, 'below');
export const cabove = (a, b) => new CBelow(a, b, 'above');
export const cwhitespace = () => new CWhitespace();

const intersects = (a, b) =>
  a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 &&
  a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;

function score(assignments, ctx) {
  const items = Object.values(assignments);
  if (!items.length) return 0;
  const { x0, y0, x1, y1 } = ctx.bounds;
  let shared = 0;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (Math.abs(a.x - b.x) < 0.5) shared++;
    if (Math.abs(a.x + a.w - (b.x + b.w)) < 0.5) shared++;
    if (Math.abs(a.y - b.y) < 0.5) shared++;
    if (Math.abs(a.y + a.h - (b.y + b.h)) < 0.5) shared++;
  }
  const sizes = new Set(items.map((a) => `${a.w.toFixed(0)}x${a.h.toFixed(0)}`)).size;
  const fewScore = sizes <= 2 ? 1 : Math.max(0, 1 - (sizes - 2) * 0.34);
  let filled = 0, my = 0;
  for (const a of items) { filled += a.w * a.h; my += (a.y + a.h / 2 - y0) * a.w * a.h; }
  const ws = 1 - filled / ((x1 - x0) * (y1 - y0));
  const wsScore = ws < 0.15 ? ws / 0.15 : ws > 0.5 ? Math.max(0, 1 - (ws - 0.5) / 0.35) : 1;
  const comY = filled ? my / filled / (y1 - y0) : 0.5;
  const balScore = comY <= 0.5 ? 1 - Math.abs(comY - 0.42) : Math.max(0, 1 - (comY - 0.5) * 2.5);
  return shared / (items.length * 2) + 2 * fewScore + 2 * wsScore + balScore;
}

// compoundProgramme({ grids: [geometry...], content: { name: { grid: 0, cols, rows } }, constraints })
export function compoundProgramme({ grids, content, constraints = [] } = {}) {
  if (!grids?.length) throw new Error('compoundProgramme requires grids: [geometry, ...]');
  if (!content || !Object.keys(content).length) throw new Error('compoundProgramme requires content');

  const bounds = {
    x0: Math.min(...grids.map((g) => g.typeArea.x)),
    y0: Math.min(...grids.map((g) => g.typeArea.y)),
    x1: Math.max(...grids.map((g) => g.typeArea.x + g.typeArea.w)),
    y1: Math.max(...grids.map((g) => g.typeArea.y + g.typeArea.h)),
  };
  const ctx = { grids, bounds };

  const names = Object.keys(content);
  const unary = new Map(), binary = [], globals = [];
  for (const con of constraints) {
    if (con.kind === 'unary') { if (!unary.has(con.name)) unary.set(con.name, []); unary.get(con.name).push(con); }
    else if (con.kind === 'binary') binary.push(con);
    else globals.push(con);
  }

  const range = (v, max) => v == null ? [1, max] : typeof v === 'number' ? [v, v] : v;

  function candidatesFor(name) {
    const spec = content[name] || {};
    const gi = spec.grid ?? 0;
    const g = grids[gi];
    if (!g) throw new Error(`Item '${name}' assigned to missing grid ${gi}`);
    const C = g.columns.length, R = g.rows.length;
    const [minC, maxC] = range(spec.cols, C);
    const [minR, maxR] = range(spec.rows, R);
    const tests = unary.get(name) || [];
    const out = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      for (let rSpan = minR; rSpan <= Math.min(maxR, R - r); rSpan++) {
        for (let cSpan = minC; cSpan <= Math.min(maxC, C - c); cSpan++) {
          const rect = g.field(c, r, cSpan, rSpan);
          const a = { g: gi, c, r, cSpan, rSpan, ...rect };
          if (tests.every((t) => t.test(a, ctx))) out.push(a);
        }
      }
    }
    return out;
  }

  // rand shuffles candidate order: a truncated DFS prefix is one slice of the
  // space, not a sample of it (see programme.js).
  function* enumerate(locks = {}, rand = null) {
    const cand = names.map((nm) => {
      if (locks[nm]) return [locks[nm]];
      const list = candidatesFor(nm);
      return rand ? rand.shuffle(list) : list;
    });
    const placed = {};
    function* place(i) {
      if (i === names.length) {
        if (globals.every((con) => con.test(placed, ctx))) yield { ...placed };
        return;
      }
      const name = names[i];
      outer: for (const a of cand[i]) {
        for (let j = 0; j < i; j++) if (intersects(a, placed[names[j]])) continue outer;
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
    for (const [nm, a] of Object.entries(assignments)) rects[nm] = { x: a.x, y: a.y, w: a.w, h: a.h };
    return { assignments, rects, grids, score: score(assignments, ctx), ...meta };
  }

  return {
    grids, bounds,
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
      if (!sols.length) throw new Error('No valid layouts under these constraints — loosen spans, bands, or whitespace');
      const ranked = sols.slice().sort((a, b) => b.score - a.score || a.index - b.index);
      const take = Math.max(1, Math.floor(ranked.length * elite));
      return { ...ranked[new Rand('compound:' + seed).int(0, take - 1)], seed };
    },
    reroll(seed, { lock = [], from, ...opts } = {}) {
      if (!from) throw new Error('reroll needs { from: previousLayout }');
      const locks = {};
      for (const nm of lock) locks[nm] = from.assignments[nm];
      return this.layout(seed, { ...opts, locks });
    },
  };
}
