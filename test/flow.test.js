import test from 'node:test';
import assert from 'node:assert/strict';
import { flowText, flowParagraphs, story, style, presets, renderPage } from '../src/index.js';

const WORDS = 'the quick brown fox jumps over the lazy dog and keeps on running through the field toward the river where the light falls in long even bands across the water';

test('flowText fills boxes to whole-line capacity and threads the remainder', () => {
  const st = style(10, 2); // lh 12
  const boxA = { x: 0, y: 0, w: 120, h: 36 };   // 3 lines
  const boxB = { x: 0, y: 50, w: 120, h: 60 };  // 5 lines
  const flow = flowText(WORDS, [boxA, boxB], st);
  assert.equal(flow.boxes.length, 2);
  assert.ok(flow.boxes[0].lines.length <= 3);
  assert.equal(flow.boxes[0].lines.length, 3, 'first box should fill');
  // continuation starts where box A stopped
  const aWords = flow.boxes[0].lines.join(' ').split(' ');
  const bWords = flow.boxes[1].lines.join(' ').split(' ');
  const all = WORDS.split(' ');
  assert.deepEqual(aWords, all.slice(0, aWords.length));
  assert.deepEqual(bWords[0], all[aWords.length], 'box B continues exactly where A stopped');
});

test('flowText reports overflow honestly, never clips silently', () => {
  const st = style(10, 2);
  const tiny = { x: 0, y: 0, w: 100, h: 24 }; // 2 lines
  const flow = flowText(WORDS, [tiny], st);
  assert.ok(flow.overflowWords > 0);
  assert.ok(flow.overflow.length > 0);
  // fed enough boxes, everything lands and spare capacity is reported
  const big = { x: 0, y: 0, w: 200, h: 400 };
  const fits = flowText(WORDS, [tiny, big], st);
  assert.equal(fits.overflowWords, 0);
  assert.equal(fits.overflow, null);
  assert.ok(fits.spareLines > 0);
});

test('boxes of different widths re-break the same story', () => {
  const st = style(10, 2);
  const narrow = { x: 0, y: 0, w: 90, h: 48 };
  const wide = { x: 0, y: 60, w: 240, h: 48 };
  const flow = flowText(WORDS, [narrow, wide], st);
  const maxNarrow = Math.max(...flow.boxes[0].lines.map((l) => l.length));
  const maxWide = Math.max(...flow.boxes[1].lines.map((l) => l.length));
  assert.ok(maxWide > maxNarrow, 'wide box carries longer lines');
});

test('story emits renderable items and the red overflow marker', () => {
  const st = style(10, 2);
  const g = presets.mb20();
  const a = g.field(0, 1, 1, 1), b = g.field(1, 1, 1, 1);
  const s = story(WORDS.repeat(3), [a, b], st);
  assert.ok(s.overflowWords > 0);
  const marker = s.items.find((i) => i.kind === 'block');
  assert.ok(marker, 'overflow marker present');
  // marker sits at the bottom-right of the LAST box
  assert.ok(Math.abs(marker.rect.x + marker.rect.w - (b.x + b.w)) < 0.01);
  const svg = renderPage({ grid: g, items: s.items });
  assert.match(svg, /<text /);
});

// "Lines can be set flush right and left" (MB p.80) — but the LAST line of a
// paragraph is never stretched, and a box holds many paragraphs. If a block
// only knows its own final line, every paragraph end and every heading is
// spread across the full measure.
test('flowParagraphs marks the line that ends each paragraph', () => {
  const st = style(10, 2);
  const rect = { x: 0, y: 0, w: 200, h: 40 * st.lineHeight };
  const paras = ['A SHORT HEADING', WORDS, WORDS.slice(0, 60), 'another heading here'];
  const { boxes } = flowParagraphs(paras, [rect], st);
  const b = boxes[0];

  const flushed = b.lines.map((_, i) => b.flush?.[i] === true);
  assert.equal(flushed.filter(Boolean).length, paras.length,
    'exactly one flush line per paragraph');

  // the heading is one line, and it is that paragraph's last: never justified
  const h = b.lines.indexOf('A SHORT HEADING');
  assert.ok(h >= 0);
  assert.equal(b.flush[h], true);

  // and a line in the middle of a long paragraph is NOT flush
  const mid = b.lines.findIndex((l, i) => i > h + 1 && !b.flush[i] && l.includes(' '));
  assert.ok(mid > 0, 'long paragraphs have interior lines, which do justify');
});

// The SVG renderer must act on it. (It already refuses to stretch a line whose
// spaces would exceed the elastic limit — which is why a four-word heading came
// out unstretched even before flush marks existed. A near-full paragraph-final
// line is inside the limits, and only the marks save it.)
test('renderPage does not justify a paragraph-final line inside a block', () => {
  const st = style(10, 2);
  const rect = { x: 0, y: 0, w: 200, h: 10 * st.lineHeight };
  const full = 'one two three four five six seven eight nine';   // ~ the full measure
  const item = { kind: 'text', rect, lines: [full, 'a tail line'], style: st, align: 'justify' };
  const page = { page: { w: 220, h: 200 } };

  // unmarked: it is not the block's last line, so it is spread word by word
  const without = renderPage({ ...page, items: [item] });
  assert.ok(without.includes('>two<'), 'each word placed separately: justified');
  assert.ok(!without.includes('>' + full + '<'));

  // marked as a paragraph end: set flush left, as one run
  const withFlush = renderPage({ ...page, items: [{ ...item, flush: [true] }] });
  assert.ok(withFlush.includes('>' + full + '<'), 'the paragraph-final line is one unstretched run');
});

// ── The title apparatus (MB pp.31-32, 46-47, 66, 70, 87) ──────────────────
// The book's own titles are 12pt semi-bold over 9pt text (p.87): a title is a
// paragraph in its OWN style. Its line height must be a whole multiple of the
// body line (the register, p.66), it occupies that many body-line slots, it is
// never split across boxes, and the space around it is whole lines (p.70).
test('a titled paragraph occupies whole slots in its own style', () => {
  const body = style(9, 3);                       // 12pt line
  const title = style(15, 9, { weight: 'bold' }); // 24pt line = 2 slots
  const rect = { x: 0, y: 0, w: 300, h: 20 * body.lineHeight };
  const { boxes } = flowParagraphs(
    [{ text: 'THE FIRST CHAPTER', role: 'title', spaceAfter: 1 }, WORDS],
    [rect], body, { styles: { title } });
  const b = boxes[0];
  assert.equal(b.roles[0], 'title');
  assert.equal(b.slots[0], 2, 'one title line takes two body slots');
  assert.equal(b.flush[0], true, 'a title never justifies');
  // the body below it still stands on the lattice: title 2 slots + 1 blank
  const bodyStart = b.roles.findIndex((r, i) => r === undefined && b.lines[i] !== '');
  const slotsAbove = b.slots.slice(0, bodyStart).reduce((a, s) => a + s, 0);
  // title (2) + its spaceAfter (1) + the next paragraph's own separation (1):
  // the rest zone is EXTRA space, in whole lines (MB pp.69-70)
  assert.equal(slotsAbove, 4);
});

test('a title whose line height breaks the register is refused, with the citation', () => {
  const body = style(9, 3);                        // 12
  const bad = style(14, 4);                        // 18 — not a multiple of 12
  assert.throws(
    () => flowParagraphs([{ text: 'T', role: 'title' }, 'body'], [{ x: 0, y: 0, w: 200, h: 240 }], body, { styles: { title: bad } }),
    /register|MB pp/);
});

test('a title is never split across boxes: it moves whole', () => {
  const body = style(10, 2);                       // 12
  const title = style(18, 6, { weight: 'bold' }); // 24 = 2 slots
  // first box: room for 3 slots; a two-line title (4 slots) cannot start there
  const small = { x: 0, y: 0, w: 90, h: 3 * body.lineHeight };
  const big = { x: 0, y: 200, w: 90, h: 20 * body.lineHeight };
  const { boxes } = flowParagraphs(
    [{ text: 'A TITLE THAT NEEDS TWO LINES HERE', role: 'title' }, WORDS],
    [small, big], body, { styles: { title } });
  assert.equal(boxes[0].lines.filter(Boolean).length, 0, 'nothing strands in the small box');
  assert.ok(boxes[1].roles.filter((r) => r === 'title').length >= 2, 'the whole title sits in the second');
});

// MB p.34: "A new paragraph can be distinguished optically by an empty line
// preceding it, by indenting the first line, or by an initial letter."
// The indent device sets paragraphs solid, first lines indented one em; the
// first paragraph and any paragraph after a title start flush.
test("the indent device: solid setting, first lines indented, openers flush", () => {
  const body = style(10, 2);
  const rect = { x: 0, y: 0, w: 220, h: 40 * body.lineHeight };
  const title = style(20, 4, { weight: 'bold' });
  const { boxes } = flowParagraphs(
    [{ text: 'A TITLE', role: 'title' }, WORDS, WORDS.slice(0, 80), WORDS.slice(0, 60)],
    [rect], body, { styles: { title }, device: 'indent' });
  const b = boxes[0];
  assert.ok(!b.lines.includes(''), 'no blank lines between paragraphs: set solid');
  const indented = Object.keys(b.indents).map(Number);
  assert.equal(indented.length, 2, 'exactly the two mid-sequence paragraphs indent');
  for (const i of indented) assert.equal(b.indents[i], body.size, 'the indent is one em');
  // the paragraph directly after the title starts flush
  const afterTitle = b.roles.findIndex((r, i) => r === undefined && b.lines[i] !== '');
  assert.ok(!indented.includes(afterTitle), 'no indent after a title');
});
