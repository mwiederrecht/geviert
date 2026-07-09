import test from 'node:test';
import assert from 'node:assert/strict';
import { composeDocument, presets, style } from '../src/index.js';
import { imageSize, aspect } from '../tools/image-size.mjs';

const STYLES = { display: style(20, 4), body: style(9, 3), caption: style(7, 1) };
const STORY = ('The grid divides a two-dimensional plane into smaller fields, and the fields correspond in depth to a number of lines. ').repeat(30) + 'See it here (Plate 1). ' + ('More text follows to fill the page with words. ').repeat(30);

// 1×1 red PNG and a 2×1 GIF, hand-built
const PNG_1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

test('imageSize reads PNG dimensions from a data URI', () => {
  assert.deepEqual(imageSize(PNG_1x1), { width: 1, height: 1 });
  assert.equal(aspect(PNG_1x1), 1);
});

test('aspect preference picks the field span nearest the source ratio', () => {
  const grid = () => presets.mb32(); // 4 cols × 8 rows, fields taller than wide
  const sizes = [{ cols: 1, rows: 1 }, { cols: 2, rows: 1 }, { cols: 2, rows: 3 }, { cols: 4, rows: 2 }];

  // A wide (3:1) source should choose a wide span…
  const wide = composeDocument({
    grid, styles: STYLES, story: STORY, seed: 'a',
    figures: [{ id: 'f', anchor: '(Plate 1)', sizes, aspect: 3.0, aspectWeight: 20, caption: 'c' }],
  });
  const wp = wide.report.figures[0];
  const wplaced = wide.pages.flatMap((p) => p.items).find((i) => i.kind === 'image');
  assert.ok(wplaced.rect.w > wplaced.rect.h, 'wide source got a wide rect');

  // …and a tall (1:2) source a tall span, from the same size vocabulary.
  const tall = composeDocument({
    grid, styles: STYLES, story: STORY, seed: 'a',
    figures: [{ id: 'f', anchor: '(Plate 1)', sizes, aspect: 0.5, aspectWeight: 20, caption: 'c' }],
  });
  const tplaced = tall.pages.flatMap((p) => p.items).find((i) => i.kind === 'image');
  assert.ok(tplaced.rect.h > tplaced.rect.w, 'tall source got a tall rect');
});

test('aspect is a preference, not a guarantee: anchor proximity can still win', () => {
  const grid = () => presets.mb32();
  const sizes = [{ cols: 1, rows: 2 }, { cols: 4, rows: 2 }];
  // weight 0 → aspect ignored entirely, still composes
  const d = composeDocument({
    grid, styles: STYLES, story: STORY, seed: 'z',
    figures: [{ id: 'f', anchor: '(Plate 1)', sizes, aspect: 1, aspectWeight: 0 }],
  });
  assert.ok(d.report.figures[0].placed);
});

test('single fixed size still works (cols/rows form)', () => {
  const d = composeDocument({
    grid: () => presets.mb32(), styles: STYLES, story: STORY, seed: 'q',
    figures: [{ id: 'f', anchor: '(Plate 1)', cols: 2, rows: 2, caption: 'c' }],
  });
  assert.ok(d.report.fits);
  const img = d.pages.flatMap((p) => p.items).find((i) => i.kind === 'image');
  assert.ok(img);
});

test('balance: a large figure is not left adrift in the middle band', () => {
  const grid = () => presets.mb32();
  const d = composeDocument({
    grid, styles: STYLES, story: STORY, seed: 'b',
    figures: [{ id: 'big', anchor: '(Plate 1)', cols: 2, rows: 3, caption: 'c' }],
  });
  const f = d.report.figures[0];
  const placed = d.pages.flatMap((p) => p.items).find((i) => i.kind === 'image');
  const g = d.pages[0].grid;
  // touches a left/right edge or the top of the type area
  const onEdge =
    Math.abs(placed.rect.x - g.typeArea.x) < 1 ||
    Math.abs((placed.rect.x + placed.rect.w) - (g.typeArea.x + g.typeArea.w)) < 1 ||
    Math.abs(placed.rect.y - g.typeArea.y) < 1;
  assert.ok(onEdge, 'a big picture anchors to an edge (MB p.70)');
});
