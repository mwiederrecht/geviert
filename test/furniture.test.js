// The book furniture: programmes presets, running heads, contents,
// footnotes, cross-references, and the shaped-script measurement guard.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  composeDocument, programmes, contentsLeaf, style, typeSystem, grid,
  measureFromTables,
} from '../src/index.js';

const PARA = 'The grid divides a two-dimensional plane into smaller fields. The fields correspond in depth to a specific number of lines of text, and the width of the fields is identical with the width of the columns. ';

const CHAPTERS = [];
for (let c = 1; c <= 3; c++) {
  CHAPTERS.push({ text: `${c} CHAPTER ${'ONE TWO THREE'.split(' ')[c - 1]}`, role: 'chapter', rule: true, spaceAfter: 1, keepWithNext: true, pageBreak: c > 1 });
  for (let i = 0; i < 14; i++) CHAPTERS.push(PARA + `(c${c}p${i}) ` + PARA);
}

const T = typeSystem({ module: 12, roles: {
  body: style(9, 3),
  chapter: style(16, 8, { weight: 'bold' }),
  caption: style(7, 5),
} }).roles;

const G = ({ side }) => grid({
  page: 'A5', margins: { inner: 36, head: 40, outer: 40, tail: 56 },
  columns: 2, columnGutter: 12, line: 12, rows: 5, rowGutterLines: 1, side,
});

// ── programmes ──

test('programmes: each preset composes a legal book in one spread', () => {
  for (const name of ['book', 'essay', 'booklet']) {
    const P = programmes[name]();
    const { pages, report } = composeDocument({ ...P, story: Array(30).fill(PARA), seed: 'p-' + name });
    assert.ok(pages.length >= 1, name + ' composes');
    assert.equal(report.fits, true, name + ' fits');
    // every text item stands on the preset's own register
    const module = P.styles.body.lineHeight;
    for (const r of Object.values(P.styles)) {
      assert.ok(r.lineHeight % module === 0 || module % r.lineHeight === 0, name + ' registers');
    }
  }
});

test('programmes: overrides spread over the preset', () => {
  const { pages } = composeDocument({ ...programmes.booklet(), bodyAlign: 'left', story: [PARA, PARA], seed: 'o' });
  const texts = pages[0].items.filter((i) => i.kind === 'text' && i.align !== undefined);
  assert.ok(texts.every((i) => i.align !== 'justify'));
});

// ── running heads + contents ──

test('running heads: outer edge, skipped on openings and page one', () => {
  const { pages, report } = composeDocument({
    grid: G, styles: T, story: CHAPTERS, seed: 'rh', runningHead: true,
  });
  assert.ok(pages.length >= 4, 'multi-page book');
  const heads = (p) => p.items.filter((i) => i.role === 'runningHead');
  // page one: never
  assert.equal(heads(pages[0]).length, 0);
  // chapter-opening pages: never
  for (const p of pages) {
    const opens = p.items.some((i) => i.role === 'chapter');
    if (opens) assert.equal(heads(p).length, 0, 'no head on an opening page');
  }
  // some continuation page carries the CURRENT chapter's title
  const cont = pages.find((p, i) => i > 0 && !p.items.some((x) => x.role === 'chapter') && heads(p).length);
  assert.ok(cont, 'a continuation page has a running head');
  assert.match(heads(cont)[0].lines[0], /CHAPTER/);
  // and contents recorded every chapter with a plausible page
  assert.equal(report.contents.filter((e) => e.role === 'chapter').length, 3);
  for (const e of report.contents) assert.ok(e.page >= 1 && e.page <= pages[pages.length - 1].number);
});

test('contentsLeaf: titles left, folios at the column edge', () => {
  const { report } = composeDocument({ grid: G, styles: T, story: CHAPTERS, seed: 'cl' });
  const g = G({ side: 'right' });
  const items = contentsLeaf(g, report.contents, { styles: T });
  const nums = items.filter((i) => i.lines && /^\d+$/.test(i.lines[0]));
  assert.equal(nums.length, 3);
  const colRight = g.field(0, 0, 1, 1).x + g.field(0, 0, 1, 1).w;
  for (const n of nums) assert.ok(Math.abs(n.rect.x + n.rect.w - colRight) < 0.5, 'numbers flush right');
});

// ── footnotes ──

test('footnotes: marker in the text, note at the foot, no overlap', () => {
  const story = [
    PARA + PARA,
    { text: 'A sentence that requires support.', notes: ['The support, at the foot of the column.'] },
    PARA + PARA,
  ];
  const { pages } = composeDocument({ grid: G, styles: T, story, seed: 'fn' });
  const all = pages.flatMap((p) => p.items);
  // the marker was appended as a superscript glyph and flowed with the text
  const marked = all.filter((i) => i.kind === 'text' && (i.lines ?? []).some((l) => l.includes('¹')));
  assert.ok(marked.length >= 1, 'superscript marker set in the text');
  // the note is set once, in the caption role, with its own number
  const notes = all.filter((i) => i.role === 'note');
  assert.equal(notes.length, 1);
  assert.match(notes[0].lines.join(' '), /¹ The support/);
  // the note stands at the foot OF ITS COLUMN: text in that column ends above
  // it (other columns run full depth, as in the books)
  const notePage = pages.find((p) => p.items.some((i) => i.role === 'note'));
  const note = notePage.items.find((i) => i.role === 'note');
  for (const i of notePage.items) {
    if (i === note || i.kind !== 'text' || ['note', 'folio', 'runningHead', 'caption'].includes(i.role)) continue;
    const sameColumn = i.rect.x < note.rect.x + note.rect.w && note.rect.x < i.rect.x + i.rect.w;
    if (!sameColumn) continue;
    assert.ok(i.rect.y + i.rect.h <= note.rect.y + 0.5, 'column text ends above the note');
  }
});

test('footnotes: notes land on the page where their paragraph ends', () => {
  const story = [];
  for (let i = 0; i < 30; i++) story.push(PARA);
  story.push({ text: 'The last word.', notes: ['A note far into the book.'] });
  const { pages } = composeDocument({ grid: G, styles: T, story, seed: 'fn2' });
  const notePages = pages.filter((p) => p.items.some((i) => i.role === 'note'));
  assert.equal(notePages.length, 1);
  assert.equal(notePages[0], pages[pages.length - 1], 'note on the closing page');
});

// ── cross-references ──

test('crossRefs: {page:id} resolves to the figure page, stably', () => {
  const story = [
    'The picture is discussed here, beside its anchor (Fig. 1).',
    PARA + PARA,
    'The reader is sent back: the plate stands on page {page:fig-1}, as promised.',
    PARA + PARA,
  ];
  const { pages, report } = composeDocument({
    grid: G, styles: T, story, seed: 'xr',
    figures: [{ id: 'fig-1', anchor: '(Fig. 1)', seed: 'x', sizes: [{ cols: 1, rows: 2 }] }],
  });
  const fig = report.figures.find((f) => f.id === 'fig-1');
  assert.ok(fig.placed);
  const flat = pages.flatMap((p) => p.items).filter((i) => i.lines).flatMap((i) => i.lines).join(' ');
  assert.ok(flat.includes('page ' + fig.page + ','), 'token replaced with the real page');
  assert.ok(!flat.includes('{page:'), 'no raw tokens survive');
  assert.deepEqual(report.unresolvedRefs, []);
});

test('crossRefs: unknown ids are reported, set as 00', () => {
  const { pages, report } = composeDocument({
    grid: G, styles: T, story: ['See page {page:ghost}.', PARA], seed: 'xr2',
  });
  assert.deepEqual(report.unresolvedRefs, ['ghost']);
  const flat = pages.flatMap((p) => p.items).filter((i) => i.lines).flatMap((i) => i.lines).join(' ');
  assert.ok(flat.includes('page 00.'));
});

// ── the measurement seam ──

test('table measurement refuses joining scripts, teaching the fix', () => {
  assert.throws(
    () => measureFromTables('الشبكة', style(9, 3)),
    /measured SHAPED[\s\S]*useBrowserFonts/,
  );
});
