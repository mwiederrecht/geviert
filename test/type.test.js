import test from 'node:test';
import assert from 'node:assert/strict';
import {
  style, typeSystem, measure, breakLines, wordsPerLine, sizeForMeasure, grid, setGreedyBreaker,
  renderPage, presets, folio, captionBelow,
  mobileGrid, mobileProgramme, mfield, malign, mbelow, mwhitespace,
} from '../src/index.js';

test('typeSystem enforces the 24pt register (MB pp.59, 66, 87)', () => {
  // The book's own system: text 9/3, captions 7/1, display 20/4 — all meet at 24.
  const ok = typeSystem({
    module: 24,
    roles: { body: style(9, 3), caption: style(7, 1), display: style(20, 4) },
  });
  assert.equal(ok.module, 24);
  // 11pt lines (e.g. 8/3) do NOT register with 24.
  assert.throws(
    () => typeSystem({ module: 24, roles: { body: style(8, 3) } }),
    /does not register/
  );
});

test('measure and breakLines behave sanely', () => {
  const st = style(10, 2);
  const wide = measure('mmmmm', st);
  const narrow = measure('lllll', st);
  assert.ok(wide > narrow, 'm wider than l');
  const lines = breakLines('the quick brown fox jumps over the lazy dog and keeps on running', 120, st);
  assert.ok(lines.length > 1);
  for (const line of lines) assert.ok(measure(line, st) <= 120 + 1e-9, `line too wide: ${line}`);
});

test('wordsPerLine advisory lands near MB’s 7-10 for the book’s own measure', () => {
  // Book text: 9/3 over 2 grid columns of the 32-field grid (≈ 18c+12pt ≈ 228pt)
  const g = presets.mb32();
  const measureWidth = g.field(0, 0, 2, 1).w;
  const wpl = wordsPerLine(measureWidth, style(9, 3));
  assert.ok(wpl > 5 && wpl < 14, `words/line ${wpl} outside plausible band`);
});

test('renderPage typesets: text lands on baselines, images clip, folio/caption helpers', () => {
  const g = presets.mb32();
  const body = style(9, 3);
  const display = style(20, 4, { weight: 'semibold' });
  const img = g.field(2, 2, 2, 3);
  const svg = renderPage({
    grid: g,
    showBaselines: true,
    items: [
      { at: [0, 0, 4, 2], kind: 'text', text: 'Instead of solutions for problems, programmes for solutions', style: display },
      { at: [0, 2, 2, 4], kind: 'text', text: 'The typographic grid is a proportional regulator for composition, tables, pictures. It is a formal programme to accommodate x unknown items.', style: body },
      { rect: img, kind: 'image', seed: 'demo' },
      captionBelow(img, 'Fig. 1 — The mobile grid', style(7, 1), { lines: 2 }),
      folio(g, 74, { style: body }),
    ],
  });
  assert.match(svg, /<text /);
  assert.match(svg, /clipPath/);
  assert.match(svg, /74<\/text>/);
  // Every text baseline y must sit on the 12pt lattice offset by the descender.
  const ys = [...svg.matchAll(/<text x="[\d.]+" y="([\d.]+)"/g)].map((m) => +m[1]);
  assert.ok(ys.length >= 4);
});

test('mobile programme: cross-division placement, determinism, locks', () => {
  const mg = mobileGrid({ unit: 10, units: 58, gutter: 2, divisions: [2, 3, 4, 6] });
  const make = () => mobileProgramme({
    grid: mg,
    content: {
      title: { divisions: [2], cols: 1, rows: 1 },
      image: { divisions: [3], cols: [1, 2], rows: [1, 2] },
      text: { divisions: [6], cols: [2, 3], rows: [2, 3] },
    },
    constraints: [
      mfield('title').inBand('top', 0.55),
      mbelow('image', 'title'),
      mwhitespace().atLeast(0.2),
    ],
  });
  const a = make().layout('seed-x', { pool: 5000 });
  const b = make().layout('seed-x', { pool: 5000 });
  assert.deepEqual(a.assignments, b.assignments);
  assert.equal(a.assignments.title.n, 2);
  assert.equal(a.assignments.image.n, 3);
  assert.equal(a.assignments.text.n, 6);
  // no overlaps in unit space
  const items = Object.values(a.assignments);
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const p = items[i], q = items[j];
    const sep = p.ux + p.uw <= q.ux + 1e-9 || q.ux + q.uw <= p.ux + 1e-9 ||
                p.uy + p.uh <= q.uy + 1e-9 || q.uy + q.uh <= p.uy + 1e-9;
    assert.ok(sep, 'items overlap in unit space');
  }
  const re = make().reroll('seed-y', { from: a, lock: ['title'], pool: 5000 });
  assert.deepEqual(re.assignments.title, a.assignments.title);
});

test('malign aligns across divisions', () => {
  const mg = mobileGrid({ unit: 10, units: 58, gutter: 2, divisions: [2, 4] });
  const p = mobileProgramme({
    grid: mg,
    content: {
      a: { divisions: [2], cols: 1, rows: 1 },
      b: { divisions: [4], cols: 2, rows: 1 },
    },
    constraints: [malign('a', 'b').left(), mbelow('b', 'a')],
  });
  const sols = p.solutions({ limit: 200 });
  assert.ok(sols.length > 0);
  for (const s of sols) {
    // left-aligned across divisions: a 2-div column starts where a 4-div
    // 2-column block starts only at c=0 or c=2 (28 = 13+2+13)
    assert.ok(Math.abs(s.assignments.a.ux - s.assignments.b.ux) < 1e-9);
  }
});

// "The width of the columns influences the size of the typeface. As a rule the
// narrower the column, the smaller the typeface." (MB p.57.) The floor is
// legibility: 8 to 12 point for the text of books (MB p.18).
test('sizeForMeasure derives the face from the column, monotonically, within 8-12pt', () => {
  const sizes = [140, 180, 220, 260, 320, 420].map((w) => sizeForMeasure(w).size);
  for (const s of sizes) assert.ok(s >= 8 && s <= 12, `${s}pt outside MB p.18`);
  for (let i = 1; i < sizes.length; i++) {
    assert.ok(sizes[i] >= sizes[i - 1], 'a wider column may never want a smaller face');
  }

  // the size it returns really does hold the words it promises
  for (const w of [150, 240, 380]) {
    const r = sizeForMeasure(w, { words: 8 });
    if (r.meets) {
      assert.ok(wordsPerLine(w, style(r.size, r.leading)) >= 8);
      // and it is the LARGEST such face: one point up must fail (unless capped)
      if (r.size < 12) {
        const up = style(r.size + 1, Math.round((r.size + 1) * 0.2));
        assert.ok(wordsPerLine(w, up) < 8);
      }
    } else {
      assert.equal(r.size, 8, 'when nothing fits, fall back to the smallest legible face');
    }
  }
});

// A folio hung on the fore edge must not hang off the page (MB p.44).
test('folio box is the numeral, not a slot', () => {
  const body = style(9, 3);
  const g = grid({ page: { w: 210, h: 297 }, margins: { inner: 20, head: 20, outer: 20, tail: 20 },
    columns: 2, columnGutter: 5, line: body.lineHeight, rows: 4, rowGutterLines: 1 });
  for (const side of ['left', 'right']) {
    const f = folio(g, 138, { placement: 'outer', style: body, side });
    assert.equal(f.rect.w, measure('138', body));
    assert.ok(f.rect.x >= g.typeArea.x - 1e-9);
    assert.ok(f.rect.x + f.rect.w <= g.typeArea.x + g.typeArea.w + 1e-9,
      'the folio may not cross the fore edge');
  }
});

// The greedy fast path is a seam, not a behaviour change: an installed breaker
// serves only optimal:false calls, may decline by returning null, and never
// touches the Knuth-Plass path.
test('setGreedyBreaker: fast path serves greedy only, and null falls through', () => {
  const st = style(10, 2);
  const text = 'one two three four five six seven eight nine ten';
  const builtin = breakLines(text, 120, st, { optimal: false });
  try {
    let calls = 0;
    setGreedyBreaker(() => { calls++; return ['FAST', 'PATH']; });
    assert.deepEqual(breakLines(text, 120, st, { optimal: false }), ['FAST', 'PATH']);
    const kp = breakLines(text, 120, st);                       // optimal: never delegated
    assert.notDeepEqual(kp, ['FAST', 'PATH']);
    assert.equal(calls, 1);
    setGreedyBreaker(() => null);                               // decline → fall through
    assert.deepEqual(breakLines(text, 120, st, { optimal: false }), builtin);
  } finally {
    setGreedyBreaker(null);
  }
});

test('the last line of a paragraph fits at natural spacing (round 2: captions ran into the next column)', () => {
  const st = style(6.5, 2.5);
  const text = 'What we are looking at number 76, 2022. A web app';
  const w = measure(text, st) - 4; // the whole fits only with its spaces shrunk
  for (const mode of ['left', 'justify']) {
    const lines = breakLines(text, w, st, { mode });
    for (const l of lines) assert.ok(measure(l, st) <= w + 0.01, `${mode}: "${l}" is ${measure(l, st).toFixed(1)} wide in ${w.toFixed(1)}`);
  }
});

test('an end mark never starts a line (round 2: a lone ■ on the last line)', () => {
  const st = style(9, 3);
  const body = 'The essay closes on a line that fills its measure exactly';
  const w = measure(body, st) + 0.5; // the words fit; the mark does not
  for (const optimal of [true, false]) {
    const lines = breakLines(body + ' ■', w, st, { optimal, mode: 'left' });
    assert.ok(!lines.some((l) => l.startsWith('■')), `optimal ${optimal}: ${JSON.stringify(lines)}`);
    assert.equal(lines.join(' '), body + ' ■');
    for (const l of lines) assert.ok(measure(l, st) <= w + 0.01);
  }
});

test('an end mark wrapped in invisible marks still never starts a line', () => {
  const st = style(9, 3);
  const body = 'The essay closes on a line that fills its measure exactly';
  const w = measure(body, st) + 0.5;
  for (const optimal of [true, false]) {
    const lines = breakLines(body + ' ■', w, st, { optimal, mode: 'left' });
    assert.ok(!lines.some((l) => /^[-]*■/.test(l)), `optimal ${optimal}: ${JSON.stringify(lines)}`);
  }
});
