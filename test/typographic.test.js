import test from 'node:test';
import assert from 'node:assert/strict';
import {
  composeDocument, presets, grid, style, renderPage, measure, breakIndented, flowParagraphs,
} from '../src/index.js';

const STYLES = { display: style(18, 6), body: style(10, 3), caption: style(7, 1) };
const LOREM = 'The margin is the part of the page that the reader is permitted to own, and it has always been where the interesting things happen. ';
const STORY = LOREM.repeat(12);

test('justified lines fill the measure exactly; the last line does not', () => {
  const g = presets.mb8();
  const st = style(10, 2);
  const rect = g.field(0, 0, 1, 2);
  const svg = renderPage({ grid: g, items: [{ rect, kind: 'text', text: STORY, style: st, align: 'justify' }] });
  // in a justified line every word is its own <text>; the last line is one <text>
  const texts = [...svg.matchAll(/<text x="([\d.]+)"[^>]*>([^<]*)<\/text>/g)];
  assert.ok(texts.length > 4, 'words placed individually');
  const xs = texts.map((m) => +m[1]);
  assert.ok(Math.min(...xs) >= rect.x - 0.01, 'nothing left of the measure');
  // a full line's last word must end at (or very near) the right edge
  const right = rect.x + rect.w;
  const ends = texts.map((m, i) => +m[1] + measure(m[2], st));
  assert.ok(ends.some((e) => Math.abs(e - right) < 1.5), 'some line reaches the right edge');
});

test('justify never produces grotesque word spaces (falls back to ragged)', () => {
  const st = style(10, 2);
  const rect = { x: 0, y: 0, w: 400, h: 40 };
  // one short word on a wide measure: must not be smeared across 400pt
  const svg = renderPage({ page: { w: 500, h: 100 }, items: [{ rect, kind: 'text', lines: ['a b'], text: '', style: st, align: 'justify' }] });
  const xs = [...svg.matchAll(/<text x="([\d.]+)"/g)].map((m) => +m[1]);
  assert.ok(Math.max(...xs) < 60, 'line left ragged rather than smeared');
});

test('breakIndented shortens exactly the first n lines', () => {
  const st = style(10, 2);
  const lines = breakIndented(STORY, 200, st, 3, 60);
  for (let i = 0; i < 3; i++) assert.ok(measure(lines[i], st) <= 140 + 0.01, `line ${i} respects the initial`);
  assert.ok(measure(lines[3], st) > 140, 'line 4 uses the full measure');
});

test('an initial letter is drawn once and removed from the flowed text', () => {
  const initial = { lines: 3, width: 40, style: style(36, 0) };
  const d = composeDocument({
    grid: () => presets.mb32(), styles: STYLES, seed: 'i',
    story: [{ text: 'Margins are the reader’s own. ' + STORY, initial }],
  });
  const items = d.pages.flatMap((p) => p.items);
  const initials = items.filter((i) => i.role === 'initial');
  assert.equal(initials.length, 1);
  assert.equal(initials[0].text, 'M');
  const body = items.filter((i) => i.kind === 'text' && i.lines).map((i) => i.lines.join(' ')).join(' ');
  assert.ok(body.startsWith('argins are'), 'the flowed text drops the initial');
  assert.ok(!body.startsWith('Margins'), 'the letter is not set twice');
});

test('a pull quote occupies fields and text flows around it', () => {
  const d = composeDocument({
    grid: () => presets.mb32(), styles: STYLES, seed: 'q',
    story: STORY + ' Here (Quote 1) it stands.',
    figures: [{ id: 'q1', anchor: '(Quote 1)', cols: 2, rows: 2, quote: 'The margin is where the reader lives.' }],
  });
  const items = d.pages.flatMap((p) => p.items);
  const q = items.find((i) => i.role === 'quote');
  assert.ok(q, 'quote placed');
  assert.equal(q.figure, 'q1');
  // no text box overlaps the quote
  for (const t of items.filter((i) => i.kind === 'text' && i.lines)) {
    const o = t.rect.x < q.rect.x + q.rect.w - 0.1 && q.rect.x < t.rect.x + t.rect.w - 0.1 &&
              t.rect.y < q.rect.y + q.rect.h - 0.1 && q.rect.y < t.rect.y + t.rect.h - 0.1;
    assert.ok(!o, 'text avoids the quote');
  }
});

test('a full-page plate takes its own leaf, edge to edge', () => {
  const d = composeDocument({
    grid: () => presets.mb32(), styles: STYLES, seed: 'p',
    story: STORY + ' behold (Plate 1) the leaf.',
    figures: [{ id: 'p1', anchor: '(Plate 1)', fullPage: true, caption: 'A plate.', seed: 'x' }],
  });
  const plate = d.pages.find((p) => p.plate);
  assert.ok(plate, 'a plate page exists');
  const img = plate.items.find((i) => i.kind === 'image');
  assert.equal(img.rect.x, 0);
  assert.equal(img.rect.y, 0);
  assert.equal(img.rect.w, plate.grid.page.w);
  assert.equal(img.rect.h, plate.grid.page.h);
  assert.ok(plate.items.some((i) => i.role === 'caption'));
  assert.ok(d.report.fits);
});

test('rotated text emits a rotation transform', () => {
  const svg = renderPage({
    page: { w: 300, h: 300 },
    items: [{ rect: { x: 10, y: 10, w: 200, h: 20 }, kind: 'text', text: 'sideways', style: style(9, 3), rotate: -90, rotateAbout: 'start' }],
  });
  assert.match(svg, /rotate\(-90 10 10\)/);
});

test('square pages are just a page size', () => {
  const g = grid({ page: { w: 500, h: 500 }, margins: { inner: 40, head: 40, outer: 60, tail: 60 }, columns: 4, columnGutter: 12, line: 12, rows: 5, rowGutterLines: 1 });
  assert.equal(g.page.w, g.page.h);
  assert.equal(g.fields.length, 20);
});

test('dropCap derives its size and well instead of guessing', async () => {
  const { dropCap, fontMetrics } = await import('../src/index.js');
  const body = style(10, 2);              // lineHeight 12
  const d = dropCap('C', { bodyStyle: body, lines: 3 });
  const m = fontMetrics(d.style.font);
  // cap height spans cap-line of line 1 → baseline of line 3:
  // (lines-1)*lineHeight + the body's own cap height. NOT lines*lineHeight.
  const { fontMetrics: fm } = await import('../src/index.js');
  const bodyCap = fm(body.font).capHeight * body.size;
  const want = 2 * body.lineHeight + bodyCap;
  assert.ok(Math.abs(m.capHeight * d.style.size - want) < 0.01, 'cap spans to the third baseline');
  assert.ok(m.capHeight * d.style.size < 36, 'and does not overshoot three line-heights');
  // the well is the letter's ink plus one word space — no arbitrary padding
  const ink = measure('C', d.style);
  assert.ok(Math.abs(d.width - (ink + measure(' ', body))) < 0.01, 'well = ink + sidebearing');
  // and it occupies the depth it claims
  assert.equal(d.lines, 3);
});
