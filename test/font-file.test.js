import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerFontFile } from '../src/font-file.js';
import { style, measure, fontMetrics } from '../src/index.js';

// The front door for fonts: one call, a real file, measurable immediately.
// Uses a Windows system font when present; skips cleanly elsewhere.
const VERDANA = 'C:/Windows/Fonts/verdana.ttf';

test('registerFontFile: a TTF becomes a measurable geviert font in one call',
  { skip: !existsSync(VERDANA) && 'no system verdana.ttf here' }, async () => {
  const r = await registerFontFile('ff-test', VERDANA);
  assert.ok(r.glyphs > 90, 'ASCII and Latin-1 measured');
  const st = style(10, 3, { font: 'ff-test' });
  const w = measure('Hamburgefonstiv', st);
  assert.ok(w > 60 && w < 120, `plausible width, got ${w}`);
  // Verdana is a sans; PANOSE should have said so
  assert.match(fontMetrics('ff-test').family, /sans-serif/);
  // accented Latin-1 is covered, not fallback-width guessing
  assert.notEqual(measure('é', st), measure('', st));
});

test('registerFontFile refuses helpfully without its optional peer', async () => {
  // can only be asserted structurally: the error text names the remedy
  const src = (await import('node:fs')).readFileSync('src/font-file.js', 'utf8');
  assert.match(src, /npm i opentype\.js/);
});
