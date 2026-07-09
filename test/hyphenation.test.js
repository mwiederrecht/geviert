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

test('hyphenation tightens the greedy breaker and never loses a letter', () => {
  const W = 90;
  const text = 'A most typography interpretation consequential marvellous typography interpretation.';
  setHyphenator(null);
  const plain = breakLines(text, W, st, { optimal: false });
  setHyphenator(toy);
  const hyphed = breakLines(text, W, st, { optimal: false });
  setHyphenator(null);

  const strip = (ls) => ls.join(' ').replace(/-\s+/g, '').replace(/\s+/g, ' ').trim();
  assert.equal(strip(hyphed), strip(plain), 'same words, no letters lost');
  assert.ok(hyphed.some((l) => l.endsWith('-')), 'some line ends in a hyphen');
  for (const l of hyphed) assert.ok(measure(l, st) <= W + 0.01, `"${l}" fits`);
  const slack = (ls) => ls.slice(0, -1).reduce((n, l) => n + (W - measure(l, st)), 0) / Math.max(1, ls.length - 1);
  assert.ok(slack(hyphed) < slack(plain), 'average slack falls');
});

test('optimal (Knuth–Plass) hyphenates when justifying, and sparingly when ragged', () => {
  const W = 90;
  const text = 'A most typography interpretation consequential marvellous typography interpretation.';
  setHyphenator(toy);
  const just = breakLines(text, W, st, { optimal: true, mode: 'justify' });
  const rag = breakLines(text, W, st, { optimal: true, mode: 'left' });
  setHyphenator(null);

  const strip = (ls) => ls.join(' ').replace(/-\s+/g, '').replace(/\s+/g, ' ').trim();
  assert.equal(strip(just), text, 'justified: no letters lost');
  assert.equal(strip(rag), text, 'ragged: no letters lost');
  for (const l of just) assert.ok(measure(l, st) <= W + 0.01, `"${l}" fits the measure`);
  // Justified setting needs hyphens to close the gaps; ragged setting does not,
  // and TeX hyphenates far less when there is nothing to justify.
  assert.ok(just.filter((l) => l.endsWith('-')).length >= rag.filter((l) => l.endsWith('-')).length,
    'justification hyphenates at least as much as ragged does');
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

test('Knuth–Plass beats greedy on total badness (the objective it optimises)', async () => {
  const { breakVariable } = await import('../src/index.js');
  setHyphenator(toy);
  const text = 'A most typography interpretation consequential marvellous typography interpretation consequential typography.';
  const widthFor = (i) => (i < 2 ? 70 : 100);       // a variable measure: a drop cap
  const badness = (lines) => {
    const space = measure(' ', st), stretch = space * 0.6, shrink = space * 0.32;
    return lines.slice(0, -1).reduce((sum, l, i) => {
      const gaps = l.split(' ').length - 1;
      if (!gaps) return sum;
      const slack = widthFor(i) - measure(l, st);
      const r = slack >= 0 ? slack / (gaps * stretch) : slack / (gaps * shrink);
      return sum + 100 * Math.abs(r) ** 3;
    }, 0);
  };
  const greedy = breakVariable(text, widthFor, st, { optimal: false });
  const kp = breakVariable(text, widthFor, st, { optimal: true, mode: 'justify' });
  setHyphenator(null);

  assert.ok(kp, 'KP found a breaking');
  // A justified line may be set NARROWER than natural: its spaces shrink. What
  // must hold is that it fits once shrunk to the elastic limit.
  const space = measure(' ', st), shrink = space * 0.32;
  for (const [i, l] of kp.entries()) {
    if (i === kp.length - 1) continue;                    // the last line is free
    const gaps = l.split(' ').length - 1;
    assert.ok(measure(l, st) - gaps * shrink <= widthFor(i) + 0.01,
      `line ${i} fits when its spaces shrink`);
  }
  const strip = (ls) => ls.join(' ').replace(/-\s+/g, '').replace(/\s+/g, ' ').trim();
  assert.equal(strip(kp), strip(greedy), 'same text');
  assert.ok(badness(kp) <= badness(greedy), `KP badness ${badness(kp).toFixed(0)} ≤ greedy ${badness(greedy).toFixed(0)}`);
});

test('the ladder rule is a HARD constraint in the optimal breaker too', () => {
  setHyphenator(toy);
  const text = 'typography interpretation consequential marvellous typography interpretation consequential marvellous';
  const lines = breakLines(text, 62, st, { optimal: true, mode: 'justify' });
  setHyphenator(null);
  let run = 0, worst = 0;
  for (const l of lines) { run = l.endsWith('-') ? run + 1 : 0; worst = Math.max(worst, run); }
  assert.ok(worst <= HYPHEN_RULES.maxLadder, `ladder ${worst} exceeds ${HYPHEN_RULES.maxLadder}`);
});
