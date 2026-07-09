import test from 'node:test';
import assert from 'node:assert/strict';
import { flowText, story, style, presets, renderPage } from '../src/index.js';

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
