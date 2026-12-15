import test from 'node:test';
import assert from 'node:assert/strict';
import { flowParagraphs, sentenceEnds, rejoin, style, breakLines, setHyphenator } from '../src/index.js';

// Round 2 of the Artist and Computer book (16 Dec 2026): a text box that a
// picture interrupts mid-column stops at the end of a sentence.

test('sentenceEnds finds the ends of sentences, not abbreviations or lower-case runs', () => {
  assert.deepEqual(sentenceEnds('It ends here. And then'), [13]);
  assert.deepEqual(sentenceEnds('as e.g. this one'), []);
  assert.deepEqual(sentenceEnds('the end.¹ Next one'), [9]);
  assert.deepEqual(sentenceEnds('it said “stop.” Then'), [15]);
  assert.deepEqual(sentenceEnds('words. lower case after'), []);
  assert.deepEqual(sentenceEnds('a full line ends.'), [17]);
  assert.deepEqual(sentenceEnds('by J. Smith today'), []);
});

test('rejoin closes up a hyphen the breaker added and keeps a real one', () => {
  assert.equal(rejoin(['an exam-', 'ple of it'], 'an example of it'), 'an example of it');
  assert.equal(rejoin(['computer-', 'generated art'], 'some computer-generated art'), 'computer-generated art');
  assert.equal(rejoin(['one', 'two'], ''), 'one two');
});

const S = style(10, 2); // line 12
const SENTENCES = 'The first sentence is here and it runs on. The second sentence is a little longer than the first one was. The third sentence keeps going for quite a while so that it spans lines. The fourth sentence closes the paragraph after a long run of words.';
const words = (boxes) => boxes.flatMap((b) => b.lines.filter(Boolean).join(' ').split(/\s+/)).filter(Boolean);

test('a box before a picture ends at a sentence end, and no word is lost', () => {
  const above = { x: 0, y: 0, w: 150, h: 12 * 7, cleanEnd: true };
  const below = { x: 0, y: 200, w: 150, h: 12 * 30 };
  const plain = flowParagraphs([{ text: SENTENCES }], [{ ...above, cleanEnd: false }, below], S, { optimal: false });
  const clean = flowParagraphs([{ text: SENTENCES }], [above, below], S, { optimal: false, clean: { lines: 4, minRun: 3 } });
  const last = clean.boxes[0].lines.filter(Boolean).pop();
  assert.match(last, /[.!?]$/, `box 1 ends "${last}"`);
  assert.ok(!/[.!?]$/.test(plain.boxes[0].lines.filter(Boolean).pop()), 'without the option the box ends mid-sentence (the test is not trivial)');
  assert.deepEqual(words(clean.boxes).join(' ').replace(/-\s/g, ''), SENTENCES.split(/\s+/).join(' '));
  assert.ok(clean.boxes[0].lines.length >= 3);
});

test('a box keeps its run: it never cuts below minRun or past `lines`', () => {
  const above = { x: 0, y: 0, w: 150, h: 12 * 7, cleanEnd: true };
  const below = { x: 0, y: 200, w: 150, h: 12 * 30 };
  const one = 'A single very long sentence that goes on and on without any stop at all through many lines of the column, so that no line in the box ends one and the box must run on into the next as before because there is nowhere clean to stop it.';
  const r = flowParagraphs([{ text: one }], [above, below], S, { optimal: false, clean: { lines: 2, minRun: 3 } });
  const plain = flowParagraphs([{ text: one }], [{ ...above, cleanEnd: false }, below], S, { optimal: false });
  assert.deepEqual(r.boxes[0].lines, plain.boxes[0].lines, 'no sentence end within two lines: the box is set as before');
  // and never below minRun lines: a sentence ending on line 2 of 7 is not used
  const early = 'Short one here. ' + one;
  const r2 = flowParagraphs([{ text: early }], [above, below], S, { optimal: false, clean: { lines: 6, minRun: 5 } });
  assert.ok(r2.boxes[0].lines.filter(Boolean).length >= 5);
});

test('text moving to a box of another width keeps hyphenated words whole', () => {
  // Codex review, round 2: the rest of a paragraph was joined with spaces
  // before it was broken again for a wider box, so a word the narrow measure
  // had hyphenated came out as "exam- ple"
  setHyphenator((w) => (w.length < 8 ? [w] : w.match(/.{1,4}/g)));
  try {
    const long = 'Generative algorithmically constructed compositions demonstrate extraordinarily complicated interrelationships between programmers and their unquestionably overwhelming representations proliferating internationally throughout contemporary installations and exhibitions everywhere.';
    const narrow = breakLines(long, 100, S);
    assert.ok(narrow.slice(2).some((l) => /[a-z]-$/.test(l)), 'the narrow measure hyphenates the rest (the test is not trivial)');
    const r = flowParagraphs([{ text: long }], [{ x: 0, y: 0, w: 100, h: 12 * 2 }, { x: 0, y: 100, w: 400, h: 12 * 20 }], S, { optimal: false });
    const lines = r.boxes.flatMap((b) => b.lines.filter(Boolean));
    for (const l of lines) assert.ok(!/[a-z]- [a-z]/.test(l), `a broken word inside a line: "${l}"`);
    assert.equal(rejoin(lines, long), long);
  } finally { setHyphenator(null); }
});

test('rejoin keeps a hyphen that has a space after it in the text ("pre- and post-war")', () => {
  assert.equal(rejoin(['pre-', 'and post-war art'], 'in pre- and post-war art'), 'pre- and post-war art');
});

test('rejoin keeps the space after a suspended hyphen with two spaces or an invisible mark (Codex round 3)', () => {
  assert.equal(rejoin(['pre-', 'and post-war'], 'pre-  and post-war'), 'pre- and post-war');
  assert.equal(rejoin(['pre-', 'and post-war'], 'pre- and post-war'), 'pre- and post-war');
});
