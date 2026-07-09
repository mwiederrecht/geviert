// Build a single self-contained HTML page: the library inlined, no external
// requests (an Artifact runs under a strict CSP). Output: an ebook that
// composes itself in the reader's browser, on any device.

import { readFileSync, writeFileSync } from 'node:fs';

const lib = readFileSync('dist/geviert.min.js', 'utf8');
const plates = readFileSync('tools/plates.json', 'utf8');   // six data-URI plates
const out = process.argv[2] ?? 'geviert-ebook.html';
// `embed` drops the masthead: the showcase site supplies its own, and two
// titles stacked on one screen is one title too many.
const embed = process.argv.includes('--embed');

const APP = String.raw`
const G = Geviert;
const PLATES = __PLATES__;
await G.useBrowserFonts({ families: { book: "Georgia, 'Times New Roman', serif", sans: 'Helvetica, Arial, sans-serif' } });

// The type is DERIVED from the measure, never fixed. "The width of the columns
// influences the size of the typeface. As a rule the narrower the column, the
// smaller the typeface." (MB p.57.) Everything else — leading, module,
// display, caption — follows from the body, so the whole page stays in
// register at any size.
//
// MB p.18 puts the floor at 8 point, but that is a rule for the TEXT OF BOOKS,
// meant to be read. This page is a demonstration of a grid, meant to be looked
// at, and on a phone an 8pt floor makes a six-column grid unreachable: no span
// narrow enough to show the grid can hold a line. So here the face is allowed
// down to 4pt. The text goes grey and the grid becomes visible, which is the
// trade this particular page wants. A real book passes min: 8.
const MIN_SIZE = 4;
const typeCache = new Map();
function typeFor(measure) {
  const key = Math.round(measure);
  if (!typeCache.has(key)) typeCache.set(key, buildType(key));
  return typeCache.get(key);
}
function buildType(measure) {
  const b = G.sizeForMeasure(measure, { words: 8, font: 'book', min: MIN_SIZE, max: 12 });
  const module = 2 * b.lineHeight;                       // two body lines
  const dSize = Math.round(module * 0.62);
  const cSize = Math.max(MIN_SIZE, b.size - 2);
  const T = G.typeSystem({ module, roles: {
    display: G.style(dSize, module - dSize, { font: 'sans', weight: 'bold' }),
    body: G.style(b.size, b.leading, { font: 'book' }),
    caption: G.style(cSize, b.lineHeight - cSize, { font: 'sans' }),
  }}).roles;
  return { T, wpl: b.wordsPerLine, size: b.size, lineHeight: b.lineHeight };
}

const PARA = [
  { text: 'I. A BOOK THAT MEASURES ITSELF', keepWithNext: true },
  { text: 'This page was not written in HTML. It was composed a moment ago, inside your browser: a grid was built from the size of the box you are looking at, a type area was derived from its margins, the paragraphs were broken into lines by the algorithm Knuth and Plass published in 1981, and every baseline was laid down on the grid. The pictures were placed last, into the fields the text left empty (Plate 1).', initial: true },
  'Turn the phone sideways. The grid is rebuilt, the paragraphs are re-broken, the pictures are re-placed, and the pages are re-paginated for the new shape. Press and hold on a sentence: it is live text, and you can select it, copy it, or have it read aloud.',
  'The measurement is exact. Every width comes from the browser measuring the very font it is about to draw. The baselines are not calculated at all — they are measured, because browsers quantise font metrics, and a computed baseline lands half a pixel out on every single line.',
  { text: 'II. WHAT THE GRID BUYS', keepWithNext: true },
  { text: 'Because a page is built of fields rather than of glue, a picture is three fields tall, never one hundred and thirty-eight points; a caption lives in the row gutter; a column of text is a run of free field rows. There is no way to express an off-grid position. That is a strange kind of freedom (Plate 2).', initial: true },
  'And because the set of legal pages is finite, layout becomes a search. The rules decide which pages are permitted. Taste decides which permitted page is good. A seed chooses among the good ones, and the same seed always returns the same book (Plate 3).',
  'The pictures are not poured in one at a time, each taking what it can get. The page chooses a size and a band, and the pictures agree: few graded sizes, edges aligned, one picture allowed to dominate the rest (Plate 4).',
  'Press reroll. The book rearranges itself: a different arrangement, correct in exactly the same way, drawn from a space it would take a lifetime to exhaust.',
  { text: 'III. WHY IT MATTERS', keepWithNext: true },
  { text: 'Every typesetter in the world can set a beautiful line. TeX has done it since 1981, and this page borrows its algorithm without apology. What no typesetter does is treat the grid as the primitive — so that a page cannot be expressed off it, and so that the pages obeying the rules can be counted, scored, sampled, and re-rolled.', initial: true },
  'The Swiss designers of the nineteen-fifties wrote the rules down. Karl Gerstner said that instead of solutions for problems we should design programmes for solutions, and then he built his programmes by hand, in ink, because he had nothing else. Josef Müller-Brockmann drew his grids in red so they could be seen in the studio, and the red vanished in the press (Plate 5).',
  'This page is what happens when those books are read as a specification rather than as an inspiration. Every rule it obeys cites a page. Every number it uses is derived. And when it does not know something — how wide a word will be, where a baseline will fall — it does not guess. It measures (Plate 6).',
  'Turn the phone. Press reroll. Show the grid: the frame is here, unstruck.',
];

// The plates are flower paintings, and it does not matter that they are. To the
// grid a picture is a rectangle of whole fields with a preferred proportion.
const CAPTIONS = [
  'Plate 1. A picture enters as a rectangle of whole fields. Nothing else about it is expressible.',
  'Plate 2. Three fields tall, and never one hundred and thirty-eight points.',
  'Plate 3. The same seed always returns this picture to this field.',
  'Plate 4. Few graded sizes, and one picture permitted to dominate (MB p.11, p.70).',
  'Plate 5. Müller-Brockmann drew the grid in red. It vanished in the press.',
  'Plate 6. The width of a picture matches the width of a column of text (MB p.63).',
];

// Sizes are given in TEXT COLUMNS, not grid columns: a figure fills whole text
// columns, so it never leaves a sliver of prose beside it (MB p.63). The grid
// changes under us on every reroll, so the sizes are built per grid, and the
// list is what the beam search chooses from — a few graded sizes (MB p.11).
function figuresFor(cols, span, rows) {
  const textCols = Math.max(1, Math.floor(cols / span));
  const grades = [
    { c: 1, r: 2 },
    { c: 1, r: 3 },
    { c: Math.min(2, textCols), r: 3 },
    { c: textCols, r: Math.min(3, rows - 1) },      // full measure, now and then
  ];
  const GRADE = [2, 0, 3, 1, 0, 2];                 // one large, one full, the rest small
  return PLATES.map((p, i) => {
    const g = grades[Math.min(GRADE[i], grades.length - 1)];
    const wide = { cols: Math.min(g.c, textCols) * span, rows: g.r };
    const alt = { cols: Math.min(Math.max(1, g.c - 1), textCols) * span, rows: g.r };
    const sizes = wide.cols === alt.cols ? [wide] : [wide, alt];
    return {
      id: 'plate-' + (i + 1),
      anchor: '(Plate ' + (i + 1) + ')',
      sizes,
      aspect: p.aspect,
      href: p.href,
      caption: CAPTIONS[i],
    };
  });
}

const stage = document.getElementById('stage');
let pages = [], cursor = 0, seed = 'reader-1';

// The grid is a variable. A span is legal when the smallest face we allow can
// still put a few words on a line — otherwise it is not a column of prose, it
// is a stack of hyphens.
const MIN_WORDS = 4;
let spec = { columns: 1, rows: 6, gutter: 12, textSpan: 1 };

// width of a text column that spans "span" of "cols" grid columns
function measureFor(usable, cols, gutter, span) {
  const colW = (usable - (cols - 1) * gutter) / cols;
  return span * colW + (span - 1) * gutter;
}
const legalMeasure = (w) => typeFor(w).wpl >= MIN_WORDS;

function randomGrid(pw) {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const usable = pw * 0.81;
  const gutter = r(10, 18);
  const columns = r(1, 6);
  // every span whose measure a face can still fill; text may leave spare
  // columns standing as a margin (MB p.55)
  const legal = [];
  for (let s = 1; s <= columns; s++) {
    if (legalMeasure(measureFor(usable, columns, gutter, s))) legal.push(s);
  }
  if (!legal.length) return { columns, rows: r(4, 9), gutter, textSpan: columns };

  // Weight the narrow spans up. Picking uniformly is not neutral here: the
  // point of the button is to SEE the grid, and only a span narrower than the
  // full column count shows it. 1/s puts most of the mass on the spans that
  // give two, three, four columns of text.
  //
  // A span that divides the column count leaves no spare column, and a spare
  // column is dead ground unless something is put in it — so those spans are
  // favoured three to one. (MB p.55 does hang the odd column out as a margin;
  // it is just rarer than the even division.)
  const weights = legal.map((s) => (1 / s) * (columns % s === 0 ? 3 : 1));
  let t = Math.random() * weights.reduce((a, b) => a + b, 0);
  let textSpan = legal[0];
  for (let i = 0; i < legal.length; i++) { t -= weights[i]; if (t <= 0) { textSpan = legal[i]; break; } }
  return { columns, rows: r(4, 9), gutter, textSpan };
}

function build() {
  const t0 = performance.now();
  const wide = window.innerWidth > 820;
  const pw = Math.min(wide ? (window.innerWidth - 90) / 2 : window.innerWidth - 32, 460);
  const ph = Math.max(420, Math.min(window.innerHeight - 240, 720));

  // the window may have changed since the grid was chosen: keep the measure legal
  const usable = pw * 0.81;
  const cols = spec.columns;
  let span = Math.min(spec.textSpan, cols);
  while (span < cols && !legalMeasure(measureFor(usable, cols, spec.gutter, span))) span++;

  // grid → measure → type. In that order, always.
  const measure = measureFor(usable, cols, spec.gutter, span);
  const { T, wpl, size, lineHeight } = typeFor(measure);

  const makeGrid = ({ side }) => G.grid({
    page: { w: pw, h: ph },
    margins: { inner: pw * 0.09, head: ph * 0.06, outer: pw * 0.10, tail: ph * 0.09 },
    columns: cols, columnGutter: spec.gutter, line: T.body.lineHeight,
    rows: spec.rows, rowGutterLines: 1, side,
  });

  const story = PARA.map(p => (typeof p === 'string' ? p :
    (p.initial ? { ...p, initial: G.dropCap(p.text.trimStart()[0], { bodyStyle: T.body, lines: 3, color: '#a02c1e', snap: true }) } : p)));

  const res = G.composeDocument({
    grid: makeGrid, styles: T, story, seed,
    figures: figuresFor(cols, span, spec.rows),
    folio: { start: 1, placement: 'outer' }, ink: '#221d18',
    bodyAlign: 'justify', textSpan: span, aspectWeight: 0.6,
  });
  pages = res.pages;
  const per = wide ? 2 : 1;
  if (cursor >= pages.length) cursor = Math.max(0, pages.length - per);
  draw(wide);
  const textCols = Math.floor(cols / span);
  const spare = cols - textCols * span;
  document.getElementById('spec').textContent =
    cols + (cols === 1 ? ' column' : ' columns') + ' × ' + spec.rows + ' rows · gutter ' + spec.gutter +
    (span > 1 ? ' · text spans ' + span : '') +
    (textCols > 1 ? ' · ' + textCols + ' text columns' : '') +
    (spare > 0 ? ' · ' + spare + (spare === 1 ? ' column' : ' columns') + ' left as margin' : '');
  document.getElementById('type').textContent =
    'type derived from the measure: ' + size + '/' + lineHeight +
    ' · ' + wpl.toFixed(1) + ' words a line · measure ' + Math.round(measure) + 'px';
  document.getElementById('perf').textContent = pages.length + ' pages · ' + (performance.now() - t0).toFixed(0) + ' ms';
}

function draw(wide) {
  if (wide === undefined) wide = window.innerWidth > 820;
  stage.innerHTML = '';
  const show = wide ? [cursor, cursor + 1] : [cursor];
  const showGrid = document.getElementById('grid').checked;
  for (const n of show) {
    if (!pages[n]) continue;
    const d = document.createElement('div');
    d.className = 'page';
    stage.appendChild(d);
    G.renderDOM(pages[n], d, { background: '#efe9dc', showGrid, showBaselines: showGrid });
  }
  const per = wide ? 2 : 1;
  document.getElementById('folio').textContent =
    (cursor + 1) + (per === 2 && pages[cursor + 1] ? '–' + (cursor + 2) : '') + ' / ' + pages.length;
  selfTest();
}

// The page checks its own claim, live, in front of you.
function selfTest() {
  const first = stage.querySelector('.page');
  if (!first) return;
  const box = first.getBoundingClientRect();
  let worst = 0, n = 0;
  for (const el of first.querySelectorAll('[data-baseline]')) {
    const want = parseFloat(el.dataset.baseline);
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.appendChild(probe);
    const got = probe.getBoundingClientRect().top - box.top;
    probe.remove();
    worst = Math.max(worst, Math.abs(got - want)); n++;
  }
  document.getElementById('test').textContent =
    'self-test: ' + n + ' live lines measured in the DOM · worst baseline deviation ' +
    worst.toFixed(3) + ' px ' + (worst < 0.25 ? '✓ on the grid' : '✗ off the grid');
}

const step = () => (window.innerWidth > 820 ? 2 : 1);
document.getElementById('next').onclick = () => { if (cursor + step() < pages.length) { cursor += step(); draw(); } };
document.getElementById('prev').onclick = () => { if (cursor - step() >= 0) { cursor -= step(); draw(); } };
document.getElementById('grid').onchange = () => draw();
document.getElementById('reroll').onclick = () => {
  seed = 'reader-' + Math.floor(Math.random() * 9999);
  document.getElementById('seed').textContent = seed;
  cursor = 0; build();
};

// A new grid AND a new seed: a different book, on a different armature.
document.getElementById('regrid').onclick = () => {
  const wide = window.innerWidth > 820;
  const pw = Math.min(wide ? (window.innerWidth - 90) / 2 : window.innerWidth - 32, 460);
  spec = randomGrid(pw);
  seed = 'reader-' + Math.floor(Math.random() * 9999);
  document.getElementById('seed').textContent = seed;
  document.getElementById('grid').checked = true;   // show what changed
  cursor = 0; build();
};
let rt;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
addEventListener('orientationchange', () => setTimeout(build, 300));

document.getElementById('seed').textContent = seed;
build();
`;

const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Geviert — a book that composes itself</title>
<style>
  body { margin: 0; background: ${embed ? 'transparent' : '#23231f'}; color: #d8d4c8;
         font: 14px/1.5 -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; }
  header { padding: 14px 16px 6px; }
  h1 { font-size: 14px; letter-spacing: .12em; margin: 0 0 3px; color: #fff; font-weight: 700; }
  h1 b { color: #e2593f; }
  .sub { font-size: 12px; color: #96928a; margin-bottom: 12px; }
  .bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; color: #96928a; }
  button { font: inherit; padding: 7px 13px; border-radius: 4px; border: 1px solid #55524a;
           background: #35332e; color: #e6e2d6; cursor: pointer; }
  button:active { background: #48453d; }
  button:focus-visible { outline: 2px solid #e2593f; outline-offset: 2px; }
  button.accent { border-color: #8c3728; background: #47251d; color: #f0d9d2; }
  button.accent:active { background: #5c2f24; }
  label { display: flex; gap: 5px; align-items: center; }
  .meta { font-size: 11px; color: #7d7a72; margin-top: 7px;
          font-variant-numeric: tabular-nums; }
  #spec { color: #b9b3a6; }
  #stage { display: flex; gap: 16px; justify-content: center; padding: 14px 16px 10px; }
  .page { background: #efe9dc; box-shadow: 0 8px 34px rgba(0,0,0,.5); border-radius: 2px;
          -webkit-user-select: text; user-select: text; }
  #test { font-size: 11px; color: #7d7a72; padding: 0 16px 26px; }
  ${embed ? '' : '@media (prefers-color-scheme: light) { body { background: #1e1e1b; } }'}
</style>
<header>
  ${embed ? '' : `<h1><b>GEVIERT</b> · A BOOK THAT COMPOSES ITSELF</h1>
  <div class="sub">Swiss modular grid · Knuth–Plass line breaking · live, selectable text on the baseline grid</div>`}
  <div class="bar">
    <button id="prev">‹</button><span id="folio">—</span><button id="next">›</button>
    <button id="reroll">reroll seed</button>
    <button id="regrid" class="accent">new grid</button>
    <label><input type="checkbox" id="grid"> show the grid</label>
  </div>
  <div class="meta"><span id="spec"></span></div>
  <div class="meta"><span id="type"></span></div>
  <div class="meta"><span id="perf"></span> · <span id="seed"></span></div>
</header>
<div id="stage"></div>
<div id="test"></div>`;

const html = `${HEAD}
<script>${lib}<\/script>
<script type="module">${APP.replace('__PLATES__', plates)}<\/script>`;

writeFileSync(out, html);
console.log(`${out} — ${(html.length / 1024).toFixed(0)} KB, self-contained`);
