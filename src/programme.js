// The programme layer — Gerstner's thesis as an engine. "Instead of solutions
// for problems, programmes for solutions": the designer authors constraints
// (the constants), the machine enumerates every layout that satisfies them
// (the variability), and a seed selects one. Deterministic throughout:
// same programme + same seed → same layout, forever.

import { Rand } from './random.js';
import { scoreLayout, DEFAULT_WEIGHTS } from './score.js';

// programme({ grid, content, constraints, scoring })
//   grid        — a geometry from grid()/presets.*
//   content     — { name: {cols, rows} } spans; number | [min,max] | undefined (any)
//   constraints — array from the constraints DSL
//   scoring     — optional weight overrides for the taste heuristics
export function programme({ grid: g, content, constraints = [], scoring } = {}) {
  if (!g || !g.fields) throw new Error('programme requires a grid geometry');
  if (!content || Object.keys(content).length === 0) throw new Error('programme requires content items');

  const C = g.columns.length, R = g.rows.length;
  const names = Object.keys(content); // insertion order = deterministic search order
  const weights = { ...DEFAULT_WEIGHTS, ...(scoring || {}) };

  const unary = new Map();   // name → [constraint]
  const binary = [];         // {a, b, test}
  const globals = [];
  for (const con of constraints) {
    if (con.kind === 'unary') {
      if (!names.includes(con.name)) throw new Error(`Constraint on unknown item '${con.name}'`);
      if (!unary.has(con.name)) unary.set(con.name, []);
      unary.get(con.name).push(con);
    } else if (con.kind === 'binary') {
      for (const n of [con.a, con.b]) if (!names.includes(n)) throw new Error(`Constraint on unknown item '${n}'`);
      binary.push(con);
    } else if (con.kind === 'global') {
      globals.push(con);
    } else throw new Error('Unknown constraint kind');
  }

  function spanRange(v, max) {
    if (v == null) return [1, max];
    if (typeof v === 'number') return [v, v];
    return [v[0], v[1]];
  }

  // Candidate placements per item, in deterministic row-major order.
  function candidatesFor(name) {
    const spec = content[name] || {};
    const [minC, maxC] = spanRange(spec.cols, C);
    const [minR, maxR] = spanRange(spec.rows, R);
    const tests = unary.get(name) || [];
    const out = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      for (let rSpan = minR; rSpan <= Math.min(maxR, R - r); rSpan++) {
        for (let cSpan = minC; cSpan <= Math.min(maxC, C - c); cSpan++) {
          const a = { c, r, cSpan, rSpan };
          if (tests.every((t) => t.test(a, g))) out.push(a);
        }
      }
    }
    return out;
  }

  const overlaps = (a, b) =>
    a.c < b.c + b.cSpan && b.c < a.c + a.cSpan &&
    a.r < b.r + b.rSpan && b.r < a.r + a.rSpan;

  // Backtracking enumeration. `locks` pins named items to fixed placements.
  function* enumerate(locks = {}) {
    const cand = names.map((n) => (locks[n] ? [locks[n]] : candidatesFor(n)));
    const placed = {};
    function* place(i) {
      if (i === names.length) {
        if (globals.every((con) => con.test(placed, g))) yield { ...placed };
        return;
      }
      const name = names[i];
      outer: for (const a of cand[i]) {
        for (let j = 0; j < i; j++) if (overlaps(a, placed[names[j]])) continue outer;
        for (const con of binary) {
          const pa = con.a === name ? a : placed[con.a];
          const pb = con.b === name ? a : placed[con.b];
          if (pa && pb && (con.a === name || con.b === name)) {
            if (!con.test(pa, pb)) continue outer;
          }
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
    for (const [n, a] of Object.entries(assignments)) rects[n] = g.field(a.c, a.r, a.cSpan, a.rSpan);
    return {
      assignments, rects, grid: g,
      score: scoreLayout(assignments, g, weights),
      ...meta,
    };
  }

  const api = {
    grid: g,

    // Every valid layout (deterministic order), up to `limit`.
    solutions({ limit = 10000, locks = {} } = {}) {
      const out = [];
      for (const a of enumerate(locks)) {
        out.push(toLayout(a, { index: out.length }));
        if (out.length >= limit) break;
      }
      return out;
    },

    count({ limit = 1000000, locks = {} } = {}) {
      let n = 0;
      for (const _ of enumerate(locks)) if (++n >= limit) break;
      return n;
    },

    // Seed → one layout. Enumerates a pool, scores it, and lets the seed pick
    // from the top `elite` fraction — sampling the good region, not merely the
    // legal one. Deterministic: same seed, same layout.
    layout(seed, { pool = 20000, elite = 0.2, locks = {} } = {}) {
      const sols = this.solutions({ limit: pool, locks });
      if (sols.length === 0) throw new Error('Programme has no valid layouts under these constraints');
      const ranked = sols.slice().sort((a, b) => b.score - a.score || a.index - b.index);
      const take = Math.max(1, Math.floor(ranked.length * elite));
      const pick = ranked[new Rand('layout:' + seed).int(0, take - 1)];
      return { ...pick, seed };
    },

    // Keep some placements from a previous layout, re-solve the rest.
    reroll(seed, { lock = [], from, ...opts } = {}) {
      if (!from) throw new Error('reroll needs { from: previousLayout }');
      const locks = {};
      for (const n of lock) {
        if (!from.assignments[n]) throw new Error(`Cannot lock unknown item '${n}'`);
        locks[n] = from.assignments[n];
      }
      return this.layout(seed, { ...opts, locks });
    },
  };
  return api;
}
