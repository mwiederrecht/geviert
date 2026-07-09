// Programme layer: determinism, completeness, constraints, rerolls.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  grid, presets, programme, field, align, below, whitespace, distinctSizes, renderSVG, Rand,
} from '../src/index.js';

const tinyGrid = () => grid({
  page: { w: 500, h: 700 },
  margins: { inner: 40, head: 40, outer: 60, tail: 80 },
  columns: 2, columnGutter: 12, line: 12, rows: 3, rowGutterLines: 1,
});

test('solver enumerates the complete solution space on a countable case', () => {
  // One 1×1 item on a 2×3 lattice = exactly 6 placements.
  const p = programme({
    grid: tinyGrid(),
    content: { a: { cols: 1, rows: 1 } },
  });
  assert.equal(p.count(), 6);
  // Two distinguishable 1×1 items, no overlap: 6×5 = 30.
  const p2 = programme({
    grid: tinyGrid(),
    content: { a: { cols: 1, rows: 1 }, b: { cols: 1, rows: 1 } },
  });
  assert.equal(p2.count(), 30);
});

test('unary constraints prune candidates', () => {
  const p = programme({
    grid: tinyGrid(),
    content: { a: { cols: 1, rows: 1 } },
    constraints: [field('a').inBand('top', 1 / 3)],
  });
  assert.equal(p.count(), 2); // top band of a 3-row grid = row 0, two columns
});

test('binary constraints hold in every solution', () => {
  const p = programme({
    grid: tinyGrid(),
    content: { a: { cols: 1, rows: 1 }, b: { cols: 1, rows: 1 } },
    constraints: [below('b', 'a'), align('a', 'b').leftEdge()],
  });
  for (const s of p.solutions()) {
    assert.ok(s.assignments.b.r >= s.assignments.a.r + s.assignments.a.rSpan);
    assert.equal(s.assignments.a.c, s.assignments.b.c);
  }
  assert.ok(p.count() > 0);
});

test('global constraints filter complete layouts', () => {
  const g = tinyGrid(); // 6 fields
  const all = programme({ grid: g, content: { a: { cols: 2, rows: 2 } } });
  const roomy = programme({
    grid: g,
    content: { a: { cols: 2, rows: 2 } },
    constraints: [whitespace().atLeast(0.5)],
  });
  // 2×2 item occupies 4/6 fields → whitespace 1/3 < 0.5: no solutions survive.
  assert.ok(all.count() > 0);
  assert.equal(roomy.count(), 0);
});

test('distinctSizes enforces MB p.11 calm rule', () => {
  const p = programme({
    grid: presets.mb20(),
    content: {
      a: { cols: [1, 2], rows: [1, 2] },
      b: { cols: [1, 2], rows: [1, 2] },
      c: { cols: [1, 2], rows: [1, 2] },
    },
    constraints: [distinctSizes().atMost(1)],
  });
  const s = p.solutions({ limit: 50 });
  assert.ok(s.length > 0);
  for (const sol of s) {
    const sizes = new Set(Object.values(sol.assignments).map((a) => a.cSpan + 'x' + a.rSpan));
    assert.equal(sizes.size, 1);
  }
});

test('layout(seed) is deterministic and seed-sensitive', () => {
  const make = () => programme({
    grid: presets.mb20(),
    content: {
      headline: { cols: [2, 4], rows: 1 },
      image: { cols: [2, 3], rows: [2, 3] },
      body: { cols: 1, rows: [2, 3] },
    },
    constraints: [field('headline').inBand('top', 1 / 5), whitespace().atLeast(0.15)],
  });
  const l1 = make().layout('0xb3bb8dc7', { pool: 4000 });
  const l2 = make().layout('0xb3bb8dc7', { pool: 4000 });
  assert.deepEqual(l1.assignments, l2.assignments);
  // Different seeds should usually differ; check across a few seeds.
  const p = make();
  const distinct = new Set(
    ['a', 'b', 'c', 'd', 'e'].map((s) => JSON.stringify(p.layout(s, { pool: 4000 }).assignments))
  );
  assert.ok(distinct.size >= 2, 'five seeds all yielded the identical layout');
});

test('reroll keeps locked items fixed', () => {
  const p = programme({
    grid: presets.mb20(),
    content: {
      headline: { cols: [2, 4], rows: 1 },
      image: { cols: 2, rows: 2 },
      body: { cols: 1, rows: 2 },
    },
    constraints: [field('headline').inBand('top', 1 / 5)],
  });
  const first = p.layout('seed-1', { pool: 3000 });
  const re = p.reroll('seed-2', { from: first, lock: ['headline'], pool: 3000 });
  assert.deepEqual(re.assignments.headline, first.assignments.headline);
});

test('rects land on the grid geometry', () => {
  const g = presets.mb32();
  const p = programme({ grid: g, content: { a: { cols: 2, rows: 3 } } });
  const s = p.layout('x', { pool: 500 });
  const a = s.assignments.a;
  const expect = g.field(a.c, a.r, a.cSpan, a.rSpan);
  assert.deepEqual(s.rects.a, expect);
});

test('Rand: deterministic stream', () => {
  const a = new Rand('geviert');
  const b = new Rand('geviert');
  for (let i = 0; i < 100; i++) assert.equal(a.dec(), b.dec());
  const c = new Rand('geviert2');
  assert.notEqual(new Rand('geviert').dec(), c.dec());
});

test('renderSVG smoke: grid, layout, mobile', async () => {
  const { mobileGrid } = await import('../src/index.js');
  const g = presets.mb8();
  assert.match(renderSVG(g), /^<svg /);
  const p = programme({ grid: g, content: { a: { cols: 1, rows: 2 } } });
  const svg = renderSVG(p.layout('s', { pool: 100 }));
  assert.match(svg, /<rect/);
  assert.match(svg, /<\/svg>$/);
  const mg = mobileGrid({});
  assert.match(renderSVG(mg, { divisions: [3, 4], showUnits: true }), /<line/);
});

test('sampling reaches the whole space, not one corner of it', () => {
  const g = presets.mb32();
  const p = programme({
    grid: g,
    content: { a: { cols: [1, 2], rows: [1, 2] }, b: { cols: [1, 2], rows: [1, 2] },
               c: { cols: [1, 2], rows: [1, 2] }, d: { cols: 1, rows: [1, 2] } },
    constraints: [whitespace().atLeast(0.2)],
  });
  // The truncated enumeration is a slice: item `a` never leaves its first row.
  const prefix = p.solutions({ limit: 500 });
  const prefixRows = new Set(prefix.map((s) => s.assignments.a.r));
  assert.equal(prefixRows.size, 1, 'a DFS prefix pins the first item');

  // Randomised restarts reach many rows, and every sample differs.
  const sampled = p.sample('div', 200);
  const rows = new Set(sampled.map((s) => s.assignments.a.r));
  assert.ok(rows.size >= 5, `sampling reached only ${rows.size} rows`);
  assert.ok(new Set(sampled.map((s) => JSON.stringify(s.assignments))).size > 150, 'samples are diverse');

  // …and layout(seed) uses the sampler when the space is large.
  const L = p.layout('z', { samples: 100 });
  assert.equal(L.sampled, true);
  const seeds = new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(p.layout('s' + i, { samples: 100 }).assignments)));
  assert.ok(seeds.size >= 25, `30 seeds gave only ${seeds.size} distinct layouts`);
});

test('small spaces are still enumerated exhaustively (no sampling loss)', () => {
  const p = programme({ grid: presets.mb8(), content: { a: { cols: 1, rows: 1 } } });
  const L = p.layout('x');
  assert.equal(L.sampled, false);
});
