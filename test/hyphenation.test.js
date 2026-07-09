import test from 'node:test';
import assert from 'node:assert/strict';
import {
  style, measure, breakLines, setHyphenator, syllablesFrom, breakPoints, HYPHEN_RULES,
} from '../src/index.js';

const st = style(10, 2);

// A deterministic toy hyphenator so these tests need no dependency.
const TOY = {
  typography: ['ty', 'pog', 'ra', 'phy'],
  interpretation: ['in', 'ter', 'pre', 'ta', 'tion'],
  consequential: ['con', 'se', 'quen', 'tial'],
  marvellous: ['mar', 'vel', 'lous'],
};
const toy = (w) => TOY[w.toLowerCase()] ?? [w];

test('with no hyphenator the breaker behaves exactly as before', () => {
  setHyphenator(null);
  const lines = breakLines('typography is the craft', 60, st);
  assert.ok(lines[0].indexOf('-') === -1, 'no hyphens appear');
  for (const l of lines.slice(0, -1)) assert.ok(measure(l, st) <= 60 + 0.01);
});

test('breakPoints honours minimum stubs and word length', () => {
  setHyphenator(toy);
  const pts = breakPoints('typography');
  assert.ok(pts.length > 0);
  for (const [head, tail] of pts) {
    assert.ok(head.endsWith('-'));
    assert.ok(head.length - 1 >= HYPHEN_RULES.minPrefix, 'prefix long enough');
    assert.ok(tail.length >= HYPHEN_RULES.minSuffix, 'suffix long enough');
    assert.equal(head.slice(0, -1) + tail, 'typography', 'the word is preserved');
  }
  // longest head first, so a breaker fills its line
  assert.ok(pts[0][0].length >= pts[pts.length - 1][0].length);
  // short words are never broken
  assert.deepEqual(breakPoints('the'), []);
  setHyphenator(null);
});

test('hyphenation tightens lines and never loses a letter', () => {
  const W = 90;
  const text = 'A most typography interpretation consequential marvellous typography interpretation.';
  setHyphenator(null);
  const ragged = breakLines(text, W, st);
  setHyphenator(toy);
  const hyphed = breakLines(text, W, st);
  setHyphenator(null);

  const strip = (ls) => ls.join(' ').replace(/-\s+/g, '').replace(/\s+/g, ' ').trim();
  assert.equal(strip(hyphed), strip(ragged), 'same words, no letters lost');
  assert.ok(hyphed.some((l) => l.endsWith('-')), 'some line ends in a hyphen');
  for (const l of hyphed) assert.ok(measure(l, st) <= W + 0.01, `"${l}" fits`);
  const slack = (ls) => ls.slice(0, -1).reduce((n, l) => n + (W - measure(l, st)), 0) / Math.max(1, ls.length - 1);
  assert.ok(slack(hyphed) < slack(ragged), 'average slack falls');
});

test('punctuation does not prevent hyphenation (real prose wears commas)', () => {
  setHyphenator(toy);
  const pts = breakPoints('marvellous,');
  assert.ok(pts.length > 0, 'a word with a comma can still break');
  for (const [head, tail] of pts) {
    assert.ok(head.endsWith('-'));
    assert.equal(head.slice(0, -1) + tail, 'marvellous,', 'punctuation is preserved on the tail');
  }
  const quoted = breakPoints('“typography”');
  assert.ok(quoted.length > 0, 'leading punctuation preserved too');
  assert.ok(quoted[0][0].startsWith('“'));
  setHyphenator(null);
});

test('the ladder rule caps consecutive hyphenated lines', () => {
  setHyphenator(toy);
  const text = 'typography interpretation consequential marvellous typography interpretation consequential marvellous';
  const lines = breakLines(text, 62, st);
  setHyphenator(null);
  let run = 0, worst = 0;
  for (const l of lines) {
    run = l.endsWith('-') ? run + 1 : 0;
    worst = Math.max(worst, run);
  }
  assert.ok(worst <= HYPHEN_RULES.maxLadder, `ladder ${worst} exceeds ${HYPHEN_RULES.maxLadder}`);
});

test('syllablesFrom adapts a soft-hyphen string API', () => {
  const split = syllablesFrom((w) => (w === 'typography' ? 'ty­pog­ra­phy' : w));
  assert.deepEqual(split('typography'), ['ty', 'pog', 'ra', 'phy']);
  assert.deepEqual(split('cat'), ['cat']);
});

test('the real hyphen package drives it, if installed', async (t) => {
  let use;
  try { ({ useEnglishHyphenation: use } = await import('../src/hyphen-en.js')); await use(); }
  catch { return t.skip('hyphen not installed'); }
  const pts = breakPoints('typography');
  assert.ok(pts.length >= 2, 'TeX patterns find break points');
  assert.ok(pts.every(([h, tl]) => h.slice(0, -1) + tl === 'typography'));
  const lines = breakLines('An extraordinarily consequential interpretation of typography.', 100, st);
  for (const l of lines) assert.ok(measure(l, st) <= 100 + 0.01);
  setHyphenator(null);
});
