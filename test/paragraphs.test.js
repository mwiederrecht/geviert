import test from 'node:test';
import assert from 'node:assert/strict';
import { flowParagraphs, style } from '../src/index.js';

const st = style(10, 2); // lineHeight 12
const box = (h, w = 200) => ({ x: 0, y: 0, w, h: h * 12 });
const LONG = 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau upsilon phi chi psi omega '.repeat(3);

test('paragraphs are separated by one whole empty line (MB p.80)', () => {
  const f = flowParagraphs(['one two three', 'four five six'], [box(6)], st);
  const lines = f.boxes[0].lines;
  assert.equal(lines[0], 'one two three');
  assert.equal(lines[1], '');
  assert.equal(lines[2], 'four five six');
});

test('a heading never strands at the foot of a segment', () => {
  // 3-line box: heading + blank + 2 kept lines cannot fit → heading moves on.
  const paras = [{ text: 'first para line' }, { text: 'II. A HEADING', keepWithNext: true }, { text: LONG }];
  const f = flowParagraphs(paras, [box(3), box(30)], st);
  const first = f.boxes[0].lines;
  assert.ok(!first.some((l) => l.includes('HEADING')), 'heading must not sit in the short box');
  const second = f.boxes[1].lines;
  const hIdx = second.findIndex((l) => l.includes('HEADING'));
  assert.ok(hIdx >= 0, 'heading moved to the next segment');
  // at least `keep` lines of body follow it (after the blank)
  assert.equal(second[hIdx + 1], '');
  assert.ok(second[hIdx + 2] && second[hIdx + 3], 'two lines of body keep the heading company');
});

test('a heading with room keeps its body in the same segment', () => {
  const paras = [{ text: 'II. A HEADING', keepWithNext: true }, { text: LONG }];
  const f = flowParagraphs(paras, [box(20)], st);
  const lines = f.boxes[0].lines;
  assert.ok(lines[0].includes('HEADING'));
  assert.equal(lines[1], '');
  assert.ok(lines[2].length > 0);
});

test('orphans and widows are refused', () => {
  // box with exactly 1 line of room left → a multi-line paragraph won't start
  const paras = [{ text: 'x' }, { text: LONG }];
  const f = flowParagraphs(paras, [box(3), box(40)], st);
  const first = f.boxes[0].lines;
  assert.equal(first.length, 1, 'no orphan line started in the short box');
  // widow: last line never lands alone in the following box
  const g = flowParagraphs([{ text: LONG }], [box(4), box(40)], st);
  assert.ok(g.boxes[1].lines.length !== 1, 'a lone widow line was avoided');
});

test('overflow paragraphs are returned for the next page', () => {
  const f = flowParagraphs([{ text: LONG }, { text: LONG }], [box(4)], st);
  assert.ok(f.overflowParagraphs.length > 0);
  assert.ok(f.overflowWords > 0);
});
