import test from 'node:test';
import assert from 'node:assert/strict';
import { presets, style, captionFit, gutterCaption, figure } from '../src/index.js';

test('captionFit: one 7/1 caption line lives in the 15pt gutter (MB p.63)', () => {
  const g = presets.mb32();
  assert.equal(captionFit(g, style(7, 1)), 1);
  assert.equal(captionFit(g, style(9, 3)), 0); // a body line does NOT fit
});

test('gutterCaption centres in the gutter and refuses impossible spots', () => {
  const g = presets.mb32();
  const img = g.field(0, 0, 2, 2);
  const cap = gutterCaption(g, img, 'Fig.', style(7, 1));
  // sits inside the 15pt gutter below the image, air split evenly
  assert.ok(cap.rect.y > img.y + img.h);
  assert.ok(cap.rect.y + cap.rect.h < img.y + img.h + g.rowGutter);
  // bottom row has no gutter below it
  const bottomImg = g.field(0, 6, 2, 2);
  assert.throws(() => gutterCaption(g, bottomImg, 'Fig.', style(7, 1)), /No row gutter/);
  // a body-size caption does not fit the gutter at all
  assert.throws(() => gutterCaption(g, img, 'Fig.', style(9, 3)), /no room/);
});

test('figure: consumed extent snaps to whole body lines with clearance (MB pp.110, 134)', () => {
  const g = presets.mb32();
  const img = g.field(0, 0, 2, 2);
  const fig = figure(img, 'Fig. 1', style(7, 1), { captionLines: 3, bodyLine: 12, clearLines: 1 });
  assert.equal(fig.items.length, 2);
  const inner = fig.rect.h - 12; // minus the clearance line
  assert.ok(Math.abs(inner % 12) < 1e-9, 'extent not a whole number of body lines');
  assert.ok(fig.rect.h >= img.h + 4 * 8, 'extent must cover image + caption block');
});
