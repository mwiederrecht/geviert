// The hanging column, hand placement and galleries in whole grid units, on an
// 8 x 8 modular grid: two text measures of three units, the two units at the
// left a hanging column on every page (marginSide 'left').
import test from 'node:test';
import assert from 'node:assert/strict';
import { composeDocument, flowParagraphs, grid, style, breakLines } from '../src/index.js';

const PARA = 'The grid divides a two-dimensional plane into smaller fields. The fields correspond in depth to a specific number of lines of text, and the width of the fields is identical with the width of the columns. ';
const STYLES = { body: style(8.5, 3.5), head: style(8.5, 3.5, { weight: 'semibold' }), sidehead: style(8.5, 3.5, { weight: 'semibold' }), caption: style(6.5, 2.5), note: style(6.5, 2.5), pull: style(13, 3) };
const G8 = () => grid({ page: { w: 481.68, h: 691.92 }, margins: { inner: 32, outer: 32, head: 56, tail: 71.92 }, columns: 8, columnGutter: 10, line: 12, rows: 8, rowGutterLines: 1 });
const near = (a, b, e = 0.5) => Math.abs(a - b) <= e;
const overlap = (a, b) => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;
const base = { grid: () => G8(), styles: STYLES, seed: 'hang', maxPages: 40, figureFit: 'width', textSpan: 3, marginSide: 'left', keepOrder: true, minTextRun: 6, galleryUnits: true, platesFullWidth: true };
const inkOf = (p) => p.items.filter((i) => i.kind === 'image' || (i.kind === 'text' && i.lines?.length))
  .map((i) => ({ ...i.rect, h: i.kind === 'text' ? i.lines.length * (i.style?.lineHeight ?? 12) : i.rect.h }));
const noOverlaps = (r) => {
  for (const [pi, p] of r.pages.entries()) {
    const ink = inkOf(p);
    for (let a = 0; a < ink.length; a++) for (let b = a + 1; b < ink.length; b++) assert.ok(!overlap(ink[a], ink[b]), `page ${pi + 1}: overlap`);
  }
};

test('marginSide left: the hanging column is at the left on rectos and versos alike', () => {
  const story = Array.from({ length: 30 }, () => ({ text: PARA }));
  const r = composeDocument({ ...base, story });
  assert.ok(r.pages.length >= 2);
  const g = r.pages[0].grid;
  const textX = g.columns[2].x;
  for (const p of r.pages.slice(0, 2)) {
    const xs = new Set(p.items.filter((i) => i.kind === 'text' && !i.role).map((i) => Math.round(i.rect.x)));
    assert.ok(xs.has(Math.round(textX)), `${p.side}: text starts at unit 2`);
    assert.ok(![...xs].some((x) => x < textX - 0.5), `${p.side}: no text in the hanging column`);
  }
});

test('a hanging head stands in the hanging column, level with the first line of its paragraph, and keeps three lines with it', () => {
  const story = [];
  for (let i = 0; i < 24; i++) {
    if (i % 4 === 3) story.push({ text: `Section ${i}`, hang: true, key: `h${i}` });
    story.push({ text: PARA });
  }
  const r = composeDocument({ ...base, story });
  noOverlaps(r);
  let heads = 0;
  for (const p of r.pages) {
    const body = p.items.filter((i) => i.kind === 'text' && !i.role);
    for (const h of p.items.filter((i) => i.role === 'sidehead')) {
      heads++;
      assert.ok(h.rect.x < p.grid.columns[2].x, 'in the hanging column');
      // a body line starts exactly where the head stands
      const beside = body.find((b) => h.rect.y >= b.rect.y - 0.5 && h.rect.y < b.rect.y + b.lines.length * 12 - 0.5);
      assert.ok(beside, `head "${h.lines[0]}" beside a line of text`);
      const k = Math.round((h.rect.y - beside.rect.y) / 12);
      assert.ok(near(beside.rect.y + k * 12, h.rect.y, 0.01), 'level with a line');
      assert.ok(beside.lines.length - k >= 3, `three lines with "${h.lines[0]}" (got ${beside.lines.length - k})`);
    }
  }
  assert.equal(heads, 6);
  assert.deepEqual(r.report.sideMoved, []);
});

test('without a hanging column, a hanging head is an inline head', () => {
  const G6 = () => grid({ page: { w: 306.14, h: 496.06 }, margins: { inner: 24, outer: 24, head: 40, tail: 36.06 }, columns: 6, columnGutter: 8, line: 12, rows: 6, rowGutterLines: 1 });
  const story = [{ text: PARA }, { text: 'Inline', hang: true }, { text: PARA }];
  const r = composeDocument({ ...base, grid: () => G6(), textSpan: 6, story });
  assert.ok(r.pages[0].items.some((i) => i.role === 'head' && i.lines[0] === 'Inline'));
  assert.ok(!r.pages[0].items.some((i) => i.role === 'sidehead'));
});

test('side items: notes and pull quotes in the hanging column never overprint, and a reserved field stays empty', () => {
  const story = [];
  for (let i = 0; i < 16; i++) story.push({ text: PARA, side: i % 3 === 0 ? [{ text: `${i} A note on this paragraph, long enough to take three or four lines.`, role: 'note' }] : undefined });
  const reserve = [{ page: 1, c: 2, r: 0, w: 3, h: 2 }, { page: 1, c: 0, r: 0, w: 2, h: 2 }];
  const r = composeDocument({ ...base, story, reserve });
  noOverlaps(r);
  const g = r.pages[0].grid;
  const box = g.field(2, 0, 3, 2);
  for (const it of inkOf(r.pages[0])) assert.ok(!overlap(it, box), 'nothing in the reserved name box');
  const hang = g.field(0, 0, 2, 2);
  for (const n of r.pages[0].items.filter((i) => i.role === 'note')) assert.ok(n.rect.y >= hang.y + hang.h - 0.5, 'a note keeps clear of the reserved hanging fields');
});

test('pinned figures come due on their page; a plate takes a page of its own', () => {
  const story = Array.from({ length: 30 }, (_, i) => ({ text: (i === 1 ? 'Fig. A ' : i === 2 ? 'Fig. P ' : '') + PARA }));
  const figures = [
    { id: 'a', anchor: 'Fig. A', aspect: 1.5, sizes: [{ cols: 3, rows: 1 }], page: 3 },
    { id: 'p', anchor: 'Fig. P', aspect: 0.75, plate: true, caption: 'A plate' },
  ];
  const r = composeDocument({ ...base, story, figures });
  noOverlaps(r);
  const fa = r.report.figures.find((f) => f.id === 'a');
  assert.equal(fa.page, 3);
  const pp = r.pages.find((p) => p.items.some((i) => i.figure === 'p' && i.kind === 'image'));
  assert.ok(pp.plate, 'the plate has its page');
  assert.ok(!pp.items.some((i) => i.kind === 'text' && !i.role), 'no running text on the plate page');
});

test('galleryUnits: pictures in whole units, perRow honoured, one caption for the group under it', () => {
  const story = Array.from({ length: 20 }, (_, i) => ({ text: (i === 1 ? 'Fig. G ' : '') + PARA }));
  const gallery = [1, 0.8, 1.2, 1].map((aspect) => ({ aspect }));
  const figures = [{ id: 'g', anchor: 'Fig. G', sizes: [{ cols: 6, rows: 1 }], gallery, perRow: 2, caption: 'Four studies' }];
  const r = composeDocument({ ...base, story, figures });
  noOverlaps(r);
  const p = r.pages.find((pg) => pg.items.some((i) => i.figure === 'g'));
  const w3 = p.grid.field(0, 0, 3, 1).w;
  const ims = p.items.filter((i) => i.figure === 'g' && i.kind === 'image');
  assert.equal(ims.length, 4);
  for (const im of ims) assert.ok(near(im.rect.w, w3), `three units wide (${im.rect.w})`);
  const caps = p.items.filter((i) => i.figure === 'g' && i.role === 'caption');
  assert.equal(caps.length, 1);
  const bottom = Math.max(...ims.map((i) => i.rect.y + i.rect.h));
  assert.ok(caps[0].rect.y >= bottom - 0.5, 'the caption under the group');
  // and the text below keeps clear of the caption
  const capBottom = caps[0].rect.y + caps[0].lines.length * 9;
  for (const t of p.items.filter((i) => i.kind === 'text' && !i.role)) {
    if (t.rect.x < caps[0].rect.x + caps[0].rect.w && t.rect.y + t.lines.length * 12 > caps[0].rect.y) assert.ok(t.rect.y >= capBottom - 0.5 || t.rect.y + t.lines.length * 12 <= caps[0].rect.y + 0.5);
  }
});

test('flowParagraphs: breakColumn opens the next box, keepTogether never splits, keepFirst holds lines together', () => {
  const st = style(8.5, 3.5);
  const rects = [{ x: 0, y: 0, w: 150, h: 120 }, { x: 160, y: 0, w: 150, h: 120 }, { x: 320, y: 0, w: 150, h: 120 }];
  const f1 = flowParagraphs([{ text: 'Short.' }, { text: 'Second.', breakColumn: true }], rects, st);
  assert.equal(f1.boxes[0].lines.filter(Boolean).length, 1);
  assert.ok(f1.boxes[1].lines.includes('Second.'));
  const long = PARA + PARA.slice(0, 80);
  const f2 = flowParagraphs([{ text: PARA.slice(0, 300) }, { text: long, keepTogether: true }], rects, st);
  const n = breakLines(long, 150, st).length;
  assert.ok(f2.boxes[0].lines.length + 1 + n > 10, 'the test needs the paragraph not to fit under the first');
  assert.equal(f2.boxes[1].lines.length, n, 'kept whole in the next box');
  const f3 = flowParagraphs([{ text: PARA.slice(0, 330) }, { text: PARA, keepFirst: 3, side: [{ text: 'Head' }] }], rects, st);
  const s = f3.sides[0];
  assert.ok(s, 'the side item is recorded');
  assert.ok(f3.boxes[s.box].lines.length - f3.boxes[s.box].lines.slice(0, s.slot).length >= 3);
});

test('sideEnd: a note stands level with the last line of its paragraph, on the page where the paragraph ends', () => {
  const long = PARA.repeat(6);
  const story = [{ text: PARA.repeat(10) }, { text: long + 'END', sideEnd: [{ text: '1 The note.', role: 'note' }] }, { text: PARA.repeat(4) }];
  const r = composeDocument({ ...base, story });
  noOverlaps(r);
  const pi = r.pages.findIndex((p) => p.items.some((i) => i.role === 'note'));
  assert.ok(pi >= 0, 'the note is set');
  const p = r.pages[pi];
  const note = p.items.find((i) => i.role === 'note');
  const endItem = p.items.find((i) => i.kind === 'text' && !i.role && i.lines.some((l) => l.includes('END')));
  assert.ok(endItem, 'the paragraph ends on the page of its note');
  const k = endItem.lines.findIndex((l) => l.includes('END'));
  assert.ok(near(note.rect.y, endItem.rect.y + k * 12, 0.01), 'level with the last line');
});

test('notes near the foot keep their number order and never overlap (round 2, Codex)', () => {
  // two long notes on paragraphs that end near the foot: the second cannot
  // stand under the first, so the first is lifted, not overprinted
  const note = (n) => [{ text: `${n} ` + 'A long note on a reference that runs over many lines of the narrow hanging column. '.repeat(3), role: 'note' }];
  for (let lead = 30; lead <= 46; lead++) {
    const story = [{ text: 'Word '.repeat(lead * 9) }, { text: 'One.', sideEnd: note(1) }, { text: 'Two.', sideEnd: note(2) }, { text: PARA.repeat(8) }];
    const r = composeDocument({ ...base, story });
    noOverlaps(r);
    for (const [pi, p] of r.pages.entries()) {
      const ns = p.items.filter((i) => i.role === 'note').sort((a, b) => a.rect.y - b.rect.y).map((i) => parseInt(i.lines[0], 10));
      assert.deepEqual(ns, [...ns].sort((a, b) => a - b), `lead ${lead}, page ${pi + 1}: notes read ${ns}`);
    }
  }
});

test('bandOrder: under a picture across both columns, the text reads across above it, then below it', () => {
  let n = 0;
  const words = (k) => Array.from({ length: k }, () => `w${String(n++).padStart(5, '0')}`).join(' ');
  const story = Array.from({ length: 24 }, (_, i) => ({ text: (i === 3 ? 'Fig. W ' : '') + words(40) + '.' }));
  const figures = [{ id: 'w', anchor: 'Fig. W', aspect: 2.4, sizes: [{ cols: 6, rows: 1 }] }];
  const firstOf = (it) => Math.min(...it.lines.join(' ').match(/w\d{5}/g).map((t) => +t.slice(1)));
  const lastOf = (it) => Math.max(...it.lines.join(' ').match(/w\d{5}/g).map((t) => +t.slice(1)));
  const midPages = (r) => r.pages.filter((p) => {
    const im = p.items.find((i) => i.kind === 'image');
    if (!im) return false;
    const body = p.items.filter((i) => i.kind === 'text' && !i.role && /w\d{5}/.test(i.lines.join(' ')));
    return body.some((b) => b.rect.y < im.rect.y) && body.some((b) => b.rect.y > im.rect.y + im.rect.h);
  });
  const inOrder = (p) => {
    const im = p.items.find((i) => i.kind === 'image');
    const body = p.items.filter((i) => i.kind === 'text' && !i.role && /w\d{5}/.test(i.lines.join(' ')));
    const above = body.filter((b) => b.rect.y < im.rect.y), below = body.filter((b) => b.rect.y > im.rect.y + im.rect.h);
    return Math.max(...above.map(lastOf)) < Math.min(...below.map(firstOf));
  };
  const banded = composeDocument({ ...base, story, figures, bandOrder: true });
  noOverlaps(banded);
  const mid = midPages(banded);
  assert.ok(mid.length > 0, 'the picture stands mid-page (the test is not trivial)');
  for (const p of mid) assert.ok(inOrder(p), 'all the text above the picture comes before the text below it');
  const plain = composeDocument({ ...base, story, figures });
  assert.ok(midPages(plain).some((p) => !inOrder(p)), 'without bandOrder the first column runs on past the picture');
});

test('notes lifted to keep their order never land on a head in the margin (Codex round 2)', () => {
  const note = (n) => [{ text: `${n} ` + 'A long note on a reference that runs over many lines of the narrow hanging column. '.repeat(3), role: 'note' }];
  for (let lead = 26; lead <= 46; lead++) {
    const story = [{ text: 'Word '.repeat(lead * 9) }, { text: 'A head here', hang: true, key: 'h1' }, { text: 'One.', sideEnd: note(1) }, { text: 'Two.', sideEnd: note(2) }, { text: PARA.repeat(8) }];
    const r = composeDocument({ ...base, story });
    noOverlaps(r);
  }
});

test('galleryEvenRows: a pair of different shapes stands at one height, across the full width', () => {
  const story = Array.from({ length: 12 }, (_, i) => ({ text: (i === 1 ? 'Fig. E ' : '') + PARA }));
  const gallery = [{ aspect: 1.5 }, { aspect: 0.7 }];
  const figures = [{ id: 'e', anchor: 'Fig. E', sizes: [{ cols: 6, rows: 1 }], gallery, perRow: 2 }];
  const imgs = (r) => r.pages.flatMap((p) => p.items.filter((i) => i.kind === 'image' && i.figure === 'e'));
  const even = imgs(composeDocument({ ...base, story, figures, galleryEvenRows: true }));
  assert.equal(even.length, 2);
  assert.ok(near(even[0].rect.h, even[1].rect.h, 0.01), `heights ${even.map((i) => i.rect.h.toFixed(1))}`);
  const g = G8();
  const left = Math.min(...even.map((i) => i.rect.x)), right = Math.max(...even.map((i) => i.rect.x + i.rect.w));
  assert.ok(near(right - left, g.field(0, 0, 6, 1).w, 0.5), 'the row spans the six columns');
  const plain = imgs(composeDocument({ ...base, story, figures }));
  assert.ok(!near(plain[0].rect.h, plain[1].rect.h, 1), 'without the option the two differ (the test is not trivial)');
});

test('galleryCenterLast: a short last row stands centred on the column lines', () => {
  const story = Array.from({ length: 12 }, (_, i) => ({ text: (i === 1 ? 'Fig. C ' : '') + PARA }));
  const gallery = Array.from({ length: 5 }, () => ({ aspect: 1 }));
  const figures = [{ id: 'c', anchor: 'Fig. C', sizes: [{ cols: 6, rows: 1 }], gallery, perRow: 3 }];
  const imgs = (r) => r.pages.flatMap((p) => p.items.filter((i) => i.kind === 'image' && i.figure === 'c'));
  const on = imgs(composeDocument({ ...base, story, figures, galleryCenterLast: true }));
  const off = imgs(composeDocument({ ...base, story, figures }));
  assert.equal(on.length, 5);
  const g = G8();
  const lastRow = (xs) => xs.slice(3).map((i) => i.rect.x);
  const firstX = on[0].rect.x;
  assert.ok(near(lastRow(on)[0] - firstX, g.field(1, 0, 1, 1).x - g.field(0, 0, 1, 1).x, 0.5), 'moved by one column');
  assert.ok(near(lastRow(off)[0], off[0].rect.x, 0.5), 'without the option it stands flush left');
});
