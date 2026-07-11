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
  // the quote is sized to its field, not left small in a corner: it is set
  // larger than the display style and its block is centred in the reserved rect
  assert.ok(q.style.size >= STYLES.display.size, 'the face grows to fill the field');
  assert.ok(q.lines.length * q.style.lineHeight <= q.rect.h + 0.1, 'and still fits it');
  // no body text box overlaps the quote (the quote itself now carries lines)
  for (const t of items.filter((i) => i.kind === 'text' && i.lines && i.role !== 'quote')) {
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

test('a paragraph continued on the next page does not repeat its initial', async () => {
  const { flowParagraphs, dropCap } = await import('../src/index.js');
  const body = style(10, 2);
  const init = dropCap('I', { bodyStyle: body, lines: 3 });
  const long = 'n about 1637 Pierre de Fermat was reading a Latin edition of Diophantus and beside the eighth problem he wrote a note. '.repeat(4);

  const first = flowParagraphs([{ text: long, initial: init }], [{ x: 0, y: 0, w: 160, h: 12 * 6 }], body);
  assert.equal(first.initials.length, 1, 'the letter is drawn on the first page');
  assert.ok(first.overflowParagraphs.length, 'the paragraph continues');
  assert.equal(first.overflowParagraphs[0].initial, undefined, 'the continuation drops the initial');
  assert.equal(first.overflowParagraphs[0].spaceBefore, false, 'and does not re-space itself');

  const second = flowParagraphs(first.overflowParagraphs, [{ x: 0, y: 0, w: 160, h: 12 * 40 }], body);
  assert.equal(second.initials.length, 0, 'no second initial');
  // and nothing of the text is lost across the break
  const all = [...first.boxes, ...second.boxes].flatMap((b) => b.lines).join(' ');
  assert.ok(all.replace(/-\s+/g, '').includes('Diophantus'), 'text survives the page break');
});

test('a paragraph that never begins keeps its initial for the next page', async () => {
  const { flowParagraphs, dropCap } = await import('../src/index.js');
  const body = style(10, 2);
  const init = dropCap('C', { bodyStyle: body, lines: 3 });
  // one line of room: the orphan rule pushes the whole paragraph onward
  const f = flowParagraphs([{ text: 'onsider the page and everything upon it, at length.', initial: init }],
    [{ x: 0, y: 0, w: 160, h: 12 * 1 }], body);
  assert.equal(f.initials.length, 0, 'nothing was set here');
  assert.ok(f.overflowParagraphs[0].initial, 'the initial travels with the paragraph');
});

test('an initial never starts unless its full depth fits', async () => {
  const { flowParagraphs, dropCap } = await import('../src/index.js');
  const body = style(10, 2);
  const init = dropCap('I', { bodyStyle: body, lines: 3 });
  const text = 'n about 1637 Pierre de Fermat was reading a Latin edition of Diophantus, and beside the eighth problem he wrote a note.';
  // a box with room for only 2 lines: the paragraph must move on
  const f = flowParagraphs([{ text, initial: init }],
    [{ x: 0, y: 0, w: 160, h: 12 * 2 }, { x: 0, y: 0, w: 160, h: 12 * 20 }], body);
  assert.equal(f.boxes[0].lines.length, 0, 'nothing set in the shallow box');
  assert.equal(f.initials.length, 1);
  assert.equal(f.initials[0].box, 1, 'the initial landed in the deep box');
});

test('a heading keeps enough room for a following initial', async () => {
  const { flowParagraphs, dropCap } = await import('../src/index.js');
  const body = style(10, 2);
  const init = dropCap('N', { bodyStyle: body, lines: 3 });
  const paras = [
    { text: 'III. THE LICENSED EDGE', keepWithNext: true },
    { text: 'ow a structural observation, which the notebooks of engineers demonstrate better than any manuscript at all.', initial: init },
  ];
  // heading (1 line) + blank + 3 initial lines = 5; give it exactly 4
  const f = flowParagraphs(paras, [{ x: 0, y: 0, w: 200, h: 12 * 4 }, { x: 0, y: 0, w: 200, h: 12 * 20 }], body);
  assert.equal(f.boxes[0].lines.length, 0, 'heading refuses to strand above a too-shallow initial');
  assert.ok(f.boxes[1].lines[0].includes('LICENSED'), 'heading and initial travel together');
  assert.equal(f.initials[0].box, 1);
});

// The cut-out apparatus (MB p.98): a photograph without edges is tied into the
// grid by a colour area beneath it, a line border with the field's dimensions,
// or rules marking the field's top and bottom; an overprinted colour area
// makes it dominant.
test('tint, border, bracket and overprint tie a cut-out into the grid', () => {
  const d = composeDocument({
    grid: () => presets.mb32(), styles: STYLES, seed: 't',
    story: STORY + ' see (Fig 1) here.',
    figures: [{ id: 'f1', anchor: '(Fig 1)', cols: 2, rows: 2,
      tint: '#7a8460', border: true, bracket: true, overprint: '#c8462c' }],
  });
  const items = d.pages.flatMap((p) => p.items).filter((i) => i.figure === 'f1');
  const img = items.find((i) => i.kind === 'image');
  const tint = items.find((i) => i.kind === 'block' && !i.blend);
  const over = items.find((i) => i.kind === 'block' && i.blend === 'multiply');
  const frame = items.find((i) => i.kind === 'frame');
  const rules = items.filter((i) => i.kind === 'rule');
  assert.ok(img && tint && over && frame, 'all four devices emitted');
  assert.equal(img.fit, 'meet', 'a tinted cut-out is contained, not cropped');
  assert.ok(items.indexOf(tint) < items.indexOf(img), 'tint lies UNDER the photograph');
  assert.ok(items.indexOf(over) > items.indexOf(img), 'overprint lies OVER it');
  assert.deepEqual(tint.rect, img.rect, 'the colour area is sized to the fields');
  assert.equal(rules.length, 2);
  assert.ok(Math.abs(rules[0].rect.y - img.rect.y) < 1e-6, 'one rule at the top limit');
  assert.ok(Math.abs(rules[1].rect.y - (img.rect.y + img.rect.h)) < 1e-6, 'one at the bottom');
});

// MB p.14: "All illustrations, photographs and statistics have the size of
// 1, 2, 3 or 4 grid fields." A chart takes fields like a picture, and its bars
// are WHOLE TEXT LINES tall — no half lines (pp.58-59), even in the data.
test('a chart figure occupies fields and its bars snap to whole lines', () => {
  const d = composeDocument({
    grid: () => presets.mb32(), styles: STYLES, seed: 'c',
    story: STORY + ' as the figures show (Chart 1) plainly.',
    figures: [{ id: 'c1', anchor: '(Chart 1)', cols: 2, rows: 3,
      chart: { data: [{ label: 'a', value: 31 }, { label: 'b', value: 17 }, { label: 'c', value: 8 }] } }],
  });
  const chart = d.pages.flatMap((p) => p.items).find((i) => i.kind === 'chart');
  assert.ok(chart, 'chart placed');
  assert.equal(chart.line, STYLES.body.lineHeight, 'bars measured in body lines');
  // render it and read the bar heights back out of the SVG
  const svg = renderPage({ grid: presets.mb32(), items: [chart] });
  const bars = [...svg.matchAll(/<rect[^>]*fill="#c8102e"[^>]*\/>/g)]
    .map((m) => +m[0].match(/height="([\d.]+)"/)[1]);
  assert.equal(bars.length, 3);
  for (const h of bars) {
    assert.ok(Math.abs(h / STYLES.body.lineHeight - Math.round(h / STYLES.body.lineHeight)) < 1e-6,
      `bar of ${h} is a whole number of lines`);
  }
  assert.ok(bars[0] > bars[1] && bars[1] > bars[2], 'order preserved');
});

// The centred axis is one of the book's own six settings of text (MB p.79):
// a role may choose it, and its runs centre while the body stays put.
test('a role may set on the centred axis', () => {
  const d = composeDocument({
    grid: () => presets.mb32(),
    styles: { ...STYLES, motto: { ...style(10, 3), align: 'center' } },
    seed: 'x', story: [{ text: 'SET ON THE CENTRED AXIS', role: 'motto' }, STORY],
  });
  const motto = d.pages.flatMap((p) => p.items).find((i) => i.role === 'motto');
  assert.equal(motto.align, 'center');
  const svg = renderPage({ grid: presets.mb32(), items: [motto] });
  assert.match(svg, /text-anchor="middle"/);
});
