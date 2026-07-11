// THE FIELD, composed in the browser. Two editions of one book.
//
//   node tools/build-field.mjs out.html --edition=A [--embed] [--inline]
//
//   --edition=A   A4 portrait, dark ground, serif, red rule
//   --edition=B   A4 landscape, light ground, grotesque, blue rule
//   --embed       drop the masthead (the showcase supplies its own)
//   --inline      plates as data URIs; otherwise served from ./field-plates/
//
// THE PAGE IS A REAL PAGE: 595.28 x 841.89 points of A4, composed at print size
// with a nine-point face, then scaled to fit the screen like a proof held at
// arm's length. The earlier demo sized the page to the browser window, and that
// is why every grid collapsed into one wide column: a 470px leaf cannot carry
// two columns of legible type, so MB p.57 kept shrinking the face until the
// grid had nothing left to show. Give the page its true size and the grid has
// room to be a grid. The type on screen is small. It is not there to be read.
//
// The editions share every word, every picture, and every rule. They differ in
// the sheet, the grid, the face, and the ink.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { FIELD, CAPTIONS } from '../examples/field/field-text.mjs';

const out = process.argv[2] ?? 'field.html';
const embed = process.argv.includes('--embed');
const print = process.argv.includes('--print');
const inline = process.argv.includes('--inline');
const edition = (process.argv.find((a) => a.startsWith('--edition='))?.split('=')[1] ?? 'A').toUpperCase();

const PLATE_DIR = 'examples/field/plates';
const SMALL_DIR = 'examples/field/plates-small';
const credits = JSON.parse(readFileSync(join(PLATE_DIR, 'credits.json'), 'utf8'));

const CREDITS = credits;
const PLATES = credits.map((c) => {
  const name = `plate-${String(c.plate).padStart(2, '0')}.jpg`;
  const file = join(inline ? SMALL_DIR : PLATE_DIR, name);
  if (!existsSync(file)) throw new Error(`missing ${file}`);
  return {
    n: c.plate,
    aspect: c.aspect,
    href: inline ? 'data:image/jpeg;base64,' + readFileSync(file).toString('base64')
                 : `field-plates/${name}`,
  };
});

// A4, the sheet Müller-Brockmann dimensions his reference grids on (MB pp.73-88).
const A4 = { w: 595.28, h: 841.89 };

const ED = {
  A: {
    title: 'THE FIELD',
    sub: 'A4 portrait · six columns · nine rows · composed at print size',
    page: A4,
    margins: { inner: 54, head: 58, outer: 76, tail: 92 },   // the mass floats high (MB p.51)
    paper: '#f4f1e8', ink: '#1c1c1f', accent: '#c8102e', chrome: '#dedbd2',
    body: "Georgia, 'Iowan Old Style', 'Times New Roman', serif",
    display: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    grid: { columns: 6, rows: 9, gutter: 14, textSpan: 2 },
    accentInk: '#c8102e',
    minLeaf: 300,
  },
  B: {
    title: 'THE FIELD, EDITION B',
    sub: 'A4 landscape · eight columns · six rows · grotesque on a light ground',
    page: { w: A4.h, h: A4.w },
    margins: { inner: 52, head: 52, outer: 66, tail: 74 },
    paper: '#f2f0e9', ink: '#16161a', accent: '#1b4ed8', chrome: '#dedbd2',
    body: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    display: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    grid: { columns: 8, rows: 6, gutter: 13, textSpan: 2 },
    accentInk: '#1b4ed8',
    minLeaf: 420,
  },
}[edition];
if (!ED) throw new Error(`unknown edition ${edition}`);

const lib = readFileSync('dist/geviert.min.js', 'utf8');

const APP = String.raw`
const G = Geviert;
const PLATES = __PLATES__;
const CREDITS = __CREDITS__;
const CAPTIONS = __CAPTIONS__;
const PARA = __PARA__;
const ED = __ED__;

await G.useBrowserFonts({ families: { book: ED.body, sans: ED.display } });

// The measure decides the face (MB p.57). On a real sheet that comes out around
// nine points, which is where the text of a book lives (MB p.18).
const typeCache = new Map();
const typeFor = (m) => { const k = Math.round(m); if (!typeCache.has(k)) typeCache.set(k, buildType(k)); return typeCache.get(k); };
function buildType(measure) {
  const b = G.sizeForMeasure(measure, { words: 8, font: 'book', min: 7, max: 11 });
  const module = 2 * b.lineHeight;
  const dSize = Math.round(module * 0.6);
  const cSize = Math.max(6, b.size - 2);
  const T = G.typeSystem({ module, roles: {
    display: G.style(dSize, module - dSize, { font: 'sans', weight: 'bold' }),
    body: G.style(b.size, b.leading, { font: 'book' }),
    caption: G.style(cSize, b.lineHeight - cSize, { font: 'sans' }),
  }}).roles;
  return { T, wpl: b.wordsPerLine, size: b.size, lineHeight: b.lineHeight };
}

const stage = document.getElementById('stage');
let pages = [], cursor = 0, seed = 'seed-7';
let spec = { ...ED.grid };

const measureFor = (usable, cols, gutter, span) =>
  span * ((usable - (cols - 1) * gutter) / cols) + (span - 1) * gutter;
const legalMeasure = (w) => typeFor(w).wpl >= 6;

function randomGrid() {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const usable = ED.page.w - ED.margins.inner - ED.margins.outer;
  const gutter = r(11, 18);
  const columns = r(3, 8);
  const rows = r(6, 11);
  const legal = [];
  for (let s = 1; s <= columns; s++) if (legalMeasure(measureFor(usable, columns, gutter, s))) legal.push(s);
  if (!legal.length) return { columns, rows, gutter, textSpan: columns };
  // Never the full width. A text column spanning every grid column is the one
  // layout that has nothing to say, and it is the one the old demo always chose.
  const pool = legal.filter((s) => s < columns);
  const from = pool.length ? pool : legal;
  const weights = from.map((s) => (1 / s) * (columns % s === 0 ? 3 : 1));
  let t = Math.random() * weights.reduce((a, b) => a + b, 0);
  let textSpan = from[0];
  for (let i = 0; i < from.length; i++) { t -= weights[i]; if (t <= 0) { textSpan = from[i]; break; } }
  return { columns, rows, gutter, textSpan };
}

// Pull quotes are figures that happen to be words. They take grid fields and the
// prose finds its way around them, exactly as it does around a picture. Each is
// anchored to a phrase that actually occurs in the chapter it belongs to.
const QUOTES = [
  { anchor: 'and no amount of taste will make them share a line',
    text: 'A unit is the condition under which anything can be composed with anything.' },
  { anchor: 'It came with the conviction still attached',
    text: 'The rectangle went to work, and it took its convictions with it.' },
  { anchor: 'and it left behind a number that looks like a mistake',
    text: 'Fifty-eight is a proof. Nobody chose it.' },
  { anchor: 'It ends by stopping.',
    text: 'The last line is where the column concedes.' },
  { anchor: 'The cage turned out to have a door, and the door was the bars.',
    text: 'A page that could be anything can only be nudged.' },
  { anchor: 'no amount of Swiss neutrality can launder the choosing',
    text: 'Taste is a small object of named weights. Someone chose those numbers.' },
];

// Everything the library can do to a picture, used where the book wants it.
function figuresFor(cols, span, rows) {
  const textCols = Math.max(1, Math.floor(cols / span));
  const w = (n) => Math.min(n, textCols) * span;              // whole text columns (MB p.63)
  const grades = [
    { c: w(1), r: 2 }, { c: w(1), r: 3 }, { c: w(2), r: 3 }, { c: w(2), r: 4 },
    { c: w(textCols), r: Math.min(4, rows - 2) },             // one may dominate (MB p.70)
  ];
  const GRADE = [1, 2, 0, 3, 2, 0, 1, 0, 4, 2, 3, 1, 0, 4, 1, 0, 2, 3, 0, 4];

  const figs = PLATES.map((p, i) => {
    const g = grades[GRADE[i]];
    const first = { cols: g.c, rows: g.r };
    const alt = { cols: Math.max(span, g.c - span), rows: Math.max(2, g.r - 1) };
    const sizes = alt.cols === first.cols && alt.rows === first.rows ? [first] : [first, alt];
    const f = { id: 'plate-' + p.n, anchor: '(Plate ' + p.n + ')', sizes,
                aspect: p.aspect, href: p.href, caption: CAPTIONS[i] };
    if (p.n === 3)  { f.fullPage = true; f.fit = 'meet'; f.captionBg = ED.paper; }  // Black Square takes the leaf
    if (p.n === 11) f.bleed = ['left', 'top'];                                      // the wedge runs off the sheet
    if (p.n === 18) f.bleed = ['right'];
    if (p.n === 9)  f.duotone = true;
    return f;
  });

  for (const [i, q] of QUOTES.entries()) {
    figs.push({ id: 'quote-' + i, anchor: q.anchor,
      sizes: [{ cols: w(Math.min(2, textCols)), rows: 2 }],
      quote: q.text, quoteColor: ED.accentInk });
  }
  return figs;
}

// ─── the leaf on the light table ─────────────────────────────────────────────
// The page has a true size in points; the screen shows it at whatever scale
// fits. Pagination therefore does not depend on the window. Only the zoom does.
const GAP = 18, MARGIN = 44;
function leaves() {
  const avail = Math.max(240, window.innerWidth - MARGIN);
  const n = Math.max(1, Math.min(4, Math.floor((avail + GAP) / (ED.minLeaf + GAP))));
  const leafW = (avail - GAP * (n - 1)) / n;
  return { n, scale: Math.min(leafW / ED.page.w, 1.15) };
}

function compose() {
  const t0 = performance.now();
  const usable = ED.page.w - ED.margins.inner - ED.margins.outer;
  const cols = spec.columns;
  let span = Math.min(spec.textSpan, cols);
  while (span < cols && !legalMeasure(measureFor(usable, cols, spec.gutter, span))) span++;

  const measure = measureFor(usable, cols, spec.gutter, span);
  const { T, wpl, size, lineHeight } = typeFor(measure);

  const makeGrid = ({ side }) => G.grid({
    page: ED.page, margins: ED.margins,
    columns: cols, columnGutter: spec.gutter, line: T.body.lineHeight,
    rows: spec.rows, rowGutterLines: 1, side,
  });

  const story = PARA.map((p) => (typeof p === 'string' ? p :
    (p.initial ? { ...p, initial: G.dropCap(p.text.trimStart()[0], { bodyStyle: T.body, lines: 3, color: ED.accentInk, snap: true }) } : p)));

  const res = G.composeDocument({
    grid: makeGrid, styles: T, story, seed,
    figures: figuresFor(cols, span, spec.rows),
    folio: { start: 2, placement: 'outer' }, ink: ED.ink,
    bodyAlign: 'justify', textSpan: span, aspectWeight: 0.55, maxPages: 90,
  });
  pages = res.pages;

  // ── the title page: the book's first leaf, quiet and its own ──
  {
    const tg = makeGrid({ side: 'right' });
    const ta = tg.typeArea;
    const lastCol = tg.columns[tg.columns.length - 1];
    const quad = Math.min(lastCol.w, tg.rows[0].h);
    const items = [
      { kind: 'rule', rect: { x: ta.x, y: tg.field(0, 1, 1, 1).y, w: ta.w, h: 0 }, width: 2, color: ED.accent },
      // the em quad itself, drawn as the red square it is, on the fore corner
      { kind: 'frame', rect: { x: lastCol.x + lastCol.w - quad, y: tg.field(0, 1, 1, 1).y + 14, w: quad, h: quad },
        width: 3, color: ED.accent },
      { kind: 'text', rect: { ...tg.field(0, 1, cols, 2), y: tg.field(0, 1, 1, 1).y + 14 },
        text: 'THE FIELD', style: G.style(56, 16, { font: 'sans', weight: 'bold' }), color: ED.ink },
      { kind: 'text', rect: tg.field(0, 3, Math.min(4, cols), 1), style: T.body,
        text: 'An essay in seven chapters on the grid: invented as a metaphysics, employed as an administration, and here composed as a generator.', color: ED.ink },
      { kind: 'text', rect: tg.field(0, spec.rows - 1, Math.min(4, cols), 1), style: T.caption,
        text: 'GEVIERT · TWENTY PLATES · ' + seed.toUpperCase(), color: ED.accent },
    ];
    // a strip of the book's own plates across a low band, each one field wide
    const stripRow = spec.rows - 3;
    for (let c = 0; c < cols; c++) {
      const fr = tg.field(c, stripRow, 1, 1);
      items.push({ kind: 'image', rect: fr, href: PLATES[(c * 3) % PLATES.length].href, fit: 'cover' });
      items.push({ kind: 'frame', rect: fr, width: 0.6, color: ED.ink });
    }
    pages.unshift({ number: 0, grid: tg, side: 'right', items });
  }

  // ── dress the full-page plate: the square floats on the visible matrix ──
  // A lone image centred on an empty leaf reads as an accident. Draw the
  // field matrix behind it in a tone one step off the ground (the cover's own
  // trick), stand the plate on it, and set its caption low with a rule.
  for (const pg of pages) {
    if (!pg.plate) continue;
    const g2 = pg.grid, ta2 = g2.typeArea;
    const HAIR = 0.6;
    const tone = ED.paper === '#f4f1e8' ? '#e4e0d4' : '#e2dfd6';
    const matrix = [];
    for (const col of g2.columns) for (const x of [col.x, col.x + col.w]) {
      matrix.push({ kind: 'block', rect: { x: x - HAIR / 2, y: ta2.y, w: HAIR, h: ta2.h }, fill: tone });
    }
    for (const row of g2.rows) {
      matrix.push({ kind: 'rule', rect: { x: ta2.x, y: row.y, w: ta2.w, h: 0 }, width: HAIR, color: tone });
      matrix.push({ kind: 'rule', rect: { x: ta2.x, y: row.y + 4, w: ta2.w, h: 0 }, width: HAIR, color: tone });
    }
    // the image keeps to the type area's square heart instead of the full leaf
    const img = pg.items.find((i) => i.kind === 'image');
    if (img) {
      const side2 = Math.min(ta2.w, ta2.h * 0.62);
      img.rect = { x: ta2.x + (ta2.w - side2) / 2, y: ta2.y + g2.rows[0].h, w: side2, h: side2 };
      img.fit = 'meet';
    }
    const cap = pg.items.find((i) => i.role === 'caption');
    if (cap && img) {
      cap.rect = { x: img.rect.x, y: img.rect.y + img.rect.h + g2.line, w: img.rect.w, h: g2.line * 3 };
      cap.color = ED.ink;
      matrix.push({ kind: 'rule', rect: { x: img.rect.x, y: cap.rect.y - 4, w: img.rect.w, h: 0 }, width: 0.75, color: ED.accent });
    }
    pg.items = [...matrix, ...pg.items.filter((i) => i.kind !== 'block' || i.fill !== undefined)];
  }

  // The colophon is a page of the book, set by the book: plate credits and
  // the construction, in the caption style, low on its own leaf.
  const side = (pages.length + 1) % 2 === 0 ? 'left' : 'right';
  const cg = makeGrid({ side });
  const credLines = CREDITS.map((c) =>
    'Plate ' + c.plate + ': ' + String(c.artist || c.title || 'via Wikimedia Commons').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').slice(0, 80) + '.').join(' ');
  pages.push({ number: pages.length + 1, grid: cg, side, items: [{
    kind: 'text', style: T.caption, color: ED.ink,
    rect: cg.field(0, Math.max(0, spec.rows - 4), Math.min(4, cols), 4),
    text: 'Set in ' + size + ' on ' + lineHeight + ' point on a grid of ' + cols + ' columns and ' + spec.rows +
      ' rows, composed by programme from a space of valid books; this is seed “' + seed + '”. ' +
      'Every rule cites its page in Josef Müller-Brockmann, Grid Systems in Graphic Design (1981). ' +
      'The plates are works of the constructive avant-garde, 1915 to 1930, all public domain, via Wikimedia Commons. ' +
      credLines + ' Typeset by GEVIERT, das Geviert, the em quad.',
  }] });

  if (cursor >= pages.length) cursor = 0;
  draw();

  const textCols = Math.floor(cols / span);
  const spare = cols - textCols * span;
  document.getElementById('spec').textContent =
    Math.round(ED.page.w) + ' × ' + Math.round(ED.page.h) + ' pt · ' +
    cols + ' columns × ' + spec.rows + ' rows · gutter ' + spec.gutter + 'pt' +
    (span > 1 ? ' · text spans ' + span : '') +
    (textCols > 1 ? ' · ' + textCols + ' text columns' : '') +
    (spare > 0 ? ' · ' + spare + ' caption ' + (spare === 1 ? 'column' : 'columns') : '');
  document.getElementById('type').textContent = size + '/' + lineHeight + 'pt · ' + wpl.toFixed(1) + ' words a line';
  document.getElementById('perf').textContent = pages.length + ' pages · ' + Math.round(performance.now() - t0) + ' ms';
  document.getElementById('seed').textContent = seed;
}

function draw() {
  const { n, scale } = leaves();
  stage.textContent = '';
  stage.style.gap = GAP + 'px';
  for (let i = cursor; i < Math.min(cursor + n, pages.length); i++) {
    const el = document.createElement('div');
    el.className = 'page';
    stage.appendChild(el);
    G.renderDOM(pages[i], el, { scale, background: ED.paper, showGrid: document.getElementById('grid').checked });
  }
  document.getElementById('folio').textContent =
    (cursor + 1) + '–' + Math.min(cursor + n, pages.length) + ' / ' + pages.length;
  document.getElementById('zoom').textContent = Math.round(scale * 100) + '%';
  // an embedded book tells its host page how tall it really is, so the frame
  // fits the leaves instead of leaving a dark apron under them
  if (window.parent !== window) {
    // scrollHeight is floored at the iframe's own viewport, so measuring it
    // ratchets the frame upward forever. The stage's bottom edge is the truth.
    requestAnimationFrame(() => parent.postMessage(
      { geviert: 'h', h: Math.ceil(stage.getBoundingClientRect().bottom) + 6 }, '*'));
  }
}

// The book is read in strides of n leaves, so the cursor lives ON the stride:
// 0, n, 2n, ... , lastStart. Clamping to pages.length-1 instead let the final
// step land off-stride, which showed the last leaf twice going forward and a
// different sequence coming back.
const step = (d) => {
  const { n } = leaves();
  const lastStart = Math.floor(Math.max(0, pages.length - 1) / n) * n;
  cursor = Math.max(0, Math.min(lastStart, Math.floor(cursor / n) * n + d * n));
  draw();
};
document.getElementById('prev').onclick = () => step(-1);
document.getElementById('next').onclick = () => step(1);
document.getElementById('grid').onchange = draw;
document.getElementById('reroll').onclick = () => { seed = 'seed-' + Math.floor(Math.random() * 9999); cursor = 0; compose(); };
document.getElementById('regrid').onclick = () => { spec = randomGrid(); seed = 'seed-' + Math.floor(Math.random() * 9999); cursor = 0; compose(); };

// Resizing re-draws; it never re-composes. The book you are reading stays the
// book you were reading.
let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 140); });
compose();

// print mode: replace the app with every leaf as an SVG at true size
if (__PRINT__) {
  document.querySelector('header').remove();
  stage.remove();
  const holder = document.createElement('div');
  document.body.appendChild(holder);
  holder.innerHTML = pages.map((p) => '<div class="pg">' +
    G.renderPage({ grid: p.grid, items: p.items, background: ED.paper }) + '</div>').join('');
  const st2 = document.createElement('style');
  st2.textContent = '@page{size:210mm 297mm;margin:0}html,body{margin:0;background:#fff}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}';
  document.head.appendChild(st2);
  document.title = 'READY';
}
`;

const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${ED.title} · composed in your browser</title>
<style>
  body { margin: 0; background: ${embed ? 'transparent' : ED.chrome}; color: ${ED.ink};
         font: 14px/1.5 -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; }
  header { padding: 14px 16px 6px; }
  h1 { font-size: 14px; letter-spacing: .12em; margin: 0 0 3px; font-weight: 700; }
  h1 b { color: ${ED.accent}; }
  .sub { font-size: 12px; opacity: .6; margin-bottom: 12px; }
  .bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; opacity: .9; }
  button { font: inherit; padding: 7px 13px; border-radius: 3px; cursor: pointer;
           border: 1px solid ${ED.ink}44; background: ${ED.ink}12; color: ${ED.ink}; }
  button:active { background: ${ED.ink}22; }
  button:focus-visible { outline: 2px solid ${ED.accent}; outline-offset: 2px; }
  button.accent { border-color: ${ED.accent}; color: ${ED.accent}; }
  label { display: flex; gap: 5px; align-items: center; }
  .meta { font-size: 11px; opacity: .55; margin-top: 6px; font-variant-numeric: tabular-nums; }
  #stage { display: flex; justify-content: center; align-items: flex-start; padding: 14px 16px 18px; }
  .page { box-shadow: 0 10px 40px rgba(0,0,0,.5); flex: none;
          -webkit-user-select: text; user-select: text; }
</style>
<header>
  ${embed ? '' : `<h1><b>${ED.title}</b> · A BOOK ABOUT THE GRID, COMPOSED BY THE GRID</h1>
  <div class="sub">${ED.sub}</div>`}
  <div class="bar">
    <button id="prev">‹</button><span id="folio">·</span><button id="next">›</button>
    <button id="reroll">reroll seed</button>
    <button id="regrid" class="accent">new grid</button>
    <label><input type="checkbox" id="grid"> show the grid</label>
    <span class="meta" style="margin:0">shown at <span id="zoom">·</span> of print size</span>
  </div>
  <div class="meta"><span id="spec"></span></div>
  <div class="meta"><span id="type"></span> · <span id="perf"></span> · <span id="seed"></span></div>
</header>
<div id="stage"></div>`;

const app = APP
  .replace('__PRINT__', print ? 'true' : 'false')
  .replace('__PLATES__', JSON.stringify(PLATES))
  .replace('__CREDITS__', JSON.stringify(CREDITS.map((c) => ({ plate: c.plate, artist: c.artist, title: c.title }))))
  .replace('__CAPTIONS__', JSON.stringify(CAPTIONS))
  .replace('__PARA__', JSON.stringify(FIELD))
  .replace('__ED__', JSON.stringify(ED));

writeFileSync(out, `${HEAD}\n<script>${lib}<\/script>\n<script type="module">${app}<\/script>`);
console.log(`${out}: edition ${edition}, ${Math.round(Buffer.byteLength(readFileSync(out)) / 1024)} KB, ${PLATES.length} plates${inline ? ' inlined' : ''}`);
