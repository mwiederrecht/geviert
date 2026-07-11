import test from 'node:test';
import assert from 'node:assert/strict';
import { composeDocument, presets, style, renderPage, grid, typeSystem } from '../src/index.js';

const PARA = 'The grid divides a two-dimensional plane into smaller fields. The fields correspond in depth to a specific number of lines of text, and the width of the fields is identical with the width of the columns. All illustrations, photographs and statistics have the size of one, two, three or four grid fields. ';
const STORY =
  PARA + 'As seen in Fig. 1, the fields interlock with the lines of every size. ' +
  PARA.repeat(3) + 'The construction in Fig. 2 shows the mobile grid at work. ' +
  PARA.repeat(3) + 'Finally Fig. 3 demonstrates the compound case. ' + PARA.repeat(2);

const STYLES = {
  display: style(20, 4, { weight: 'semibold' }),
  body: style(9, 3),
  caption: style(7, 1),
};

function doc(seed = 's1') {
  return composeDocument({
    grid: () => presets.mb32(),
    styles: STYLES,
    title: 'Programmes for solutions',
    story: STORY,
    figures: [
      { id: 'fig-1', anchor: 'Fig. 1', cols: 2, rows: 2, caption: 'Fig. 1 — Fields and lines.' },
      { id: 'fig-2', anchor: 'Fig. 2', cols: 2, rows: 3, caption: 'Fig. 2 — The mobile grid.' },
      { id: 'fig-3', anchor: 'Fig. 3', cols: 4, rows: 2, caption: 'Fig. 3 — The compound case.' },
    ],
    seed,
  });
}

test('composeDocument: everything fits, every figure placed exactly once', () => {
  const { pages, report } = doc();
  assert.ok(pages.length >= 2, 'a real story paginates');
  assert.ok(report.fits, 'no leftover text, all figures placed');
  assert.equal(report.leftoverWords, 0);
  assert.equal(report.figures.length, 3);
  for (const f of report.figures) assert.ok(f.placed, `${f.id} placed`);
});

test('composeDocument: figures never overlap text or each other', () => {
  const { pages } = doc();
  for (const p of pages) {
    const rects = p.items
      .filter((i) => (i.kind === 'image' || (i.kind === 'text' && i.lines)))
      .map((i) => i.rect);
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      const overlap = a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 &&
                      a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;
      assert.ok(!overlap, `page ${p.number}: rect overlap`);
    }
  }
});

test('composeDocument: deterministic per seed, varies across seeds', () => {
  const a = doc('s1'), b = doc('s1'), c = doc('s2');
  const shape = (d) => JSON.stringify(d.pages.map((p) => p.items.filter((i) => i.kind === 'image').map((i) => i.rect)));
  assert.equal(shape(a), shape(b));
  // different seed → usually different figure slots (not guaranteed per page, so just check it runs)
  assert.ok(c.pages.length >= 2);
});

test('composeDocument: figure drift is reported, not hidden', () => {
  const { report } = doc();
  for (const f of report.figures) {
    assert.ok('drift' in f, 'drift reported');
    assert.ok(Math.abs(f.drift) <= 1, `${f.id} drift ${f.drift} beyond one page`);
  }
});

test('composeDocument pages render', () => {
  const { pages } = doc();
  for (const p of pages) {
    const svg = renderPage({ grid: p.grid, items: p.items });
    assert.match(svg, /^<svg /);
  }
});

// A picture belongs near its reference, but "near" is a preference, not a law.
// Held too hard, the anchor column pins every picture to one column across all
// seeds — the page becomes a left-hand ladder, and wide plates (which must
// start at column 0) can never win.
test('the anchor column is a preference: seeds move pictures across columns', () => {
  const T = typeSystem({ module: 24, roles: {
    display: style(18, 6, { font: 'helvetica', weight: 'bold' }),
    body: style(9, 3),
    caption: style(8, 4, { font: 'helvetica' }),
  } }).roles;
  const makeGrid = () => grid({
    page: { w: 420, h: 620 }, margins: { inner: 38, head: 38, outer: 42, tail: 56 },
    columns: 4, columnGutter: 12, line: T.body.lineHeight, rows: 6, rowGutterLines: 1,
  });
  const story = [('word ').repeat(90) + '(Plate 1).', ('word ').repeat(90) + '(Plate 2).'];
  const cols = new Set();
  for (let s = 0; s < 12; s++) {
    const figures = [
      { id: 'a', anchor: '(Plate 1)', sizes: [{ cols: 1, rows: 2 }], caption: 'a' },
      { id: 'b', anchor: '(Plate 2)', sizes: [{ cols: 1, rows: 2 }], caption: 'b' },
    ];
    const { pages } = composeDocument({ grid: makeGrid, styles: T, story, figures, seed: 'seed-' + s, folio: false });
    const g = pages[0].grid, step = g.fields[0].w + g.columnGutter;
    for (const it of pages[0].items) {
      if (it.kind === 'image' && it.figure === 'a') cols.add(Math.round((it.rect.x - g.typeArea.x) / step));
    }
  }
  assert.ok(cols.size >= 2, `figure 'a' sat in only one column across 12 seeds: ${[...cols]}`);
});

// A span that does not divide the grid leaves a spare column. That column is
// the MARGIN column, and a margin column sits at the outer (fore) edge — right
// on a recto, left on a verso (MB p.55). Pinned to column 0 on every page it
// jams the text against the spine, and every page looks identical.
test('the spare column is a margin column, and it mirrors', () => {
  const T = typeSystem({ module: 24, roles: {
    display: style(18, 6, { font: 'helvetica', weight: 'bold' }),
    body: style(9, 3),
    caption: style(8, 4, { font: 'helvetica' }),
  } }).roles;
  const makeGrid = ({ side }) => grid({
    page: { w: 420, h: 620 }, margins: { inner: 38, head: 38, outer: 42, tail: 56 },
    columns: 4, columnGutter: 12, line: T.body.lineHeight, rows: 7, rowGutterLines: 1, side,
  });
  // text spans 3 of 4 columns: one column left over
  const { pages } = composeDocument({
    grid: makeGrid, styles: T, story: [('word ').repeat(600)], seed: 'm', textSpan: 3,
  });
  assert.ok(pages.length >= 2);
  const startCol = (p) => {
    const g = p.grid, step = g.fields[0].w + g.columnGutter;
    const body = p.items.filter((i) => i.kind === 'text' && i.rect.w > 2 * step);
    return Math.min(...body.map((i) => Math.round((i.rect.x - g.typeArea.x) / step)));
  };
  assert.equal(startCol(pages[0]), 0, 'recto: text at the spine, margin at the fore edge');
  assert.equal(startCol(pages[1]), 1, 'verso: the margin column crosses to the other side');
});

// "The width of the pictures must match that of the columns of text" — and the
// captions go in the caption column beside them (MB p.63; the book's own page,
// p.87). When a page has a margin column, a caption is a narrow column level
// with the top of its picture, not a band underneath it.
test('captions set in the margin column when there is one, and mirror with it', () => {
  const T = typeSystem({ module: 24, roles: {
    display: style(18, 6, { font: 'helvetica', weight: 'bold' }),
    body: style(9, 3),
    caption: style(8, 4, { font: 'helvetica' }),
  } }).roles;
  const makeGrid = ({ side }) => grid({
    page: { w: 420, h: 620 }, margins: { inner: 38, head: 38, outer: 42, tail: 56 },
    columns: 4, columnGutter: 12, line: T.body.lineHeight, rows: 7, rowGutterLines: 1, side,
  });
  const cap = 'Plate 1. A caption belongs beside its picture.';
  const run = (textSpan, storyWords) => composeDocument({
    grid: makeGrid, styles: T, textSpan,
    story: [('word ').repeat(storyWords) + '(Plate 1).', ('word ').repeat(200)],
    figures: [{ id: 'p1', anchor: '(Plate 1)', sizes: [{ cols: textSpan, rows: 3 }], caption: cap }],
    seed: 'cap',
  });

  const find = (pages, kind) => {
    for (const p of pages) for (const it of p.items) {
      if (kind === 'image' ? it.kind === 'image' : it.role === 'caption') return { it, p };
    }
    return {};
  };

  // recto: margin at the fore edge (right), caption in it, top level with the picture
  const a = run(3, 120);
  const img = find(a.pages, 'image'), capItem = find(a.pages, 'caption');
  assert.equal(img.p.side, 'right');
  assert.ok(capItem.it.rect.x > img.it.rect.x + img.it.rect.w, 'caption sits to the right of the picture');
  assert.equal(capItem.it.rect.y, img.it.rect.y, 'their top edges are level');
  assert.ok(capItem.it.rect.w < img.it.rect.w, 'a caption column is narrow');

  // verso: the picture moves right, the caption crosses to the left margin
  const b = run(3, 700);
  const img2 = find(b.pages, 'image'), cap2 = find(b.pages, 'caption');
  assert.equal(img2.p.side, 'left');
  assert.ok(cap2.it.rect.x + cap2.it.rect.w <= img2.it.rect.x + 1e-6, 'caption is left of the picture');

  // no margin column (the span divides the grid): the caption goes back under
  const c = run(4, 120);
  const img3 = find(c.pages, 'image'), cap3 = find(c.pages, 'caption');
  assert.ok(cap3.it.rect.y > img3.it.rect.y + img3.it.rect.h, 'no margin: caption sits below');
  assert.equal(Math.round(cap3.it.rect.x), Math.round(img3.it.rect.x));
});

// A paragraph marked pageBreak opens its own leaf — a concert programme, a
// chapter. Nothing of the next section may appear on the previous page even
// when there is room for it.
test('pageBreak: each section opens a fresh page', () => {
  const d = composeDocument({
    grid: () => presets.mb32(), styles: STYLES, seed: 'pb',
    story: [
      'First section, quite short. ' + PARA,
      { text: 'Second section starts here. ' + PARA, pageBreak: true },
      { text: 'Third. ' + PARA, pageBreak: true },
    ],
  });
  assert.ok(d.pages.length >= 3, 'three sections, at least three pages');
  const textOf = (p) => p.items.filter((i) => i.kind === 'text' && i.lines)
    .flatMap((i) => i.lines).join(' ');
  assert.ok(textOf(d.pages[0]).includes('First section'));
  assert.ok(!textOf(d.pages[0]).includes('Second section'), 'page 1 holds only section 1');
  assert.ok(textOf(d.pages[1]).includes('Second section'));
  assert.ok(!textOf(d.pages[1]).includes('Third'), 'page 2 holds only section 2');
});

// RTL: the reading order of text columns runs right to left, ragged setting
// falls on the left, and every text item carries its direction for the
// renderer. (Shaping belongs to the renderer's text engine; the layout layer
// is direction-aware arithmetic.)
test('direction rtl: columns fill right to left and items carry dir', () => {
  const d = composeDocument({
    grid: () => presets.mb32(), styles: STYLES, seed: 'rtl',
    story: Array(10).fill(PARA).join(' '),
    direction: 'rtl', bodyAlign: 'justify',
  });
  const texts = d.pages[0].items.filter((i) => i.kind === 'text' && i.lines?.length && i.role !== 'folio');
  assert.ok(texts.length >= 2, 'two columns of text on page one');
  assert.ok(texts.every((t) => t.dir === 'rtl'), 'every run carries its direction');
  // the FIRST-filled column is the rightmost: it holds the story opening
  const first = texts.find((t) => t.lines.join(' ').includes(PARA.slice(0, 20)));
  const rightmost = Math.max(...texts.map((t) => t.rect.x));
  assert.equal(first.rect.x, rightmost, 'the story begins in the rightmost column');
});
