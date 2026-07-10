// THE FIELD, composed in the browser. Two editions of one book.
//
//   node tools/build-field.mjs out.html --edition=A [--embed] [--inline]
//
//   --edition=A   dark ground, serif, red rule. Portrait, four columns.
//   --edition=B   light ground, grotesque. Wider grid, three text columns.
//   --embed       drop the masthead (the showcase supplies its own)
//   --inline      plates as data URIs (an Artifact may not fetch anything);
//                 otherwise they are served from ./field-plates/
//
// The two editions share every rule, every word, and every picture. They differ
// only in the grid, the type, and the ink. That is the demonstration.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { FIELD, CAPTIONS } from '../examples/field/field-text.mjs';

const out = process.argv[2] ?? 'field.html';
const embed = process.argv.includes('--embed');
const inline = process.argv.includes('--inline');
const edition = (process.argv.find((a) => a.startsWith('--edition='))?.split('=')[1] ?? 'A').toUpperCase();

const PLATE_DIR = 'examples/field/plates';
// Inlined plates ride inside the HTML as base64, which costs a third more than
// the bytes themselves. The small set is 430px wide, which is larger than any
// plate is ever drawn on a phone.
const SMALL_DIR = 'examples/field/plates-small';
const credits = JSON.parse(readFileSync(join(PLATE_DIR, 'credits.json'), 'utf8'));

const PLATES = credits.map((c) => {
  const name = `plate-${String(c.plate).padStart(2, '0')}.jpg`;
  const file = join(inline ? SMALL_DIR : PLATE_DIR, name);
  if (!existsSync(file)) throw new Error(`missing ${file}`);
  return {
    n: c.plate,
    aspect: c.aspect,
    href: inline
      ? 'data:image/jpeg;base64,' + readFileSync(file).toString('base64')
      : `field-plates/${name}`,
  };
});

// ─────────────────────────────────────────────────────────── the two editions
const ED = {
  A: {
    title: 'THE FIELD',
    paper: '#100f0d', ink: '#e9e3d2', accent: '#c8102e', chrome: '#1a1917',
    body: "Georgia, 'Iowan Old Style', 'Times New Roman', serif",
    display: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    // A book, not a grid demo, so the floor is MB p.18's floor for the text of
    // books: 8 point. Two text columns on a 470px leaf give a measure of about
    // 185px, and p.57 then decides the face: it will be small, and it must be.
    minSize: 8,
    grid: { columns: 4, rows: 8, gutter: 14, textSpan: 2 },
    initialColor: '#c8102e',
  },
  B: {
    title: 'THE FIELD, EDITION B',
    paper: '#f2f0e9', ink: '#16161a', accent: '#1b4ed8', chrome: '#dedbd2',
    body: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    display: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    minSize: 8,
    grid: { columns: 6, rows: 7, gutter: 12, textSpan: 2 },
    initialColor: '#1b4ed8',
  },
}[edition];
if (!ED) throw new Error(`unknown edition ${edition}`);

const lib = readFileSync('dist/geviert.min.js', 'utf8');

const APP = String.raw`
const G = Geviert;
const PLATES = __PLATES__;
const CAPTIONS = __CAPTIONS__;
const PARA = __PARA__;
const ED = __ED__;

await G.useBrowserFonts({ families: { book: ED.body, sans: ED.display } });

// The type is DERIVED from the measure (MB p.57): the narrower the column, the
// smaller the face. The floor is legibility, and this is a book, so the floor
// is nearer the book's floor than the demo's.
const typeCache = new Map();
const typeFor = (m) => { const k = Math.round(m); if (!typeCache.has(k)) typeCache.set(k, buildType(k)); return typeCache.get(k); };
function buildType(measure) {
  const b = G.sizeForMeasure(measure, { words: 8, font: 'book', min: ED.minSize, max: 12 });
  const module = 2 * b.lineHeight;
  const dSize = Math.round(module * 0.58);
  const cSize = Math.max(ED.minSize - 2, b.size - 2);
  const T = G.typeSystem({ module, roles: {
    display: G.style(dSize, module - dSize, { font: 'sans', weight: 'bold' }),
    body: G.style(b.size, b.leading, { font: 'book' }),
    caption: G.style(cSize, b.lineHeight - cSize, { font: 'sans' }),
  }}).roles;
  return { T, wpl: b.wordsPerLine, size: b.size, lineHeight: b.lineHeight };
}

const stage = document.getElementById('stage');
let pages = [], cursor = 0, seed = 'seed-' + ED.title.length;
let spec = { ...ED.grid };

const MIN_WORDS = 5;
function measureFor(usable, cols, gutter, span) {
  const colW = (usable - (cols - 1) * gutter) / cols;
  return span * colW + (span - 1) * gutter;
}
const legalMeasure = (w) => typeFor(w).wpl >= MIN_WORDS;

// A book is never one column wide on a screen this size. Roll two to six, and
// favour spans that divide the grid, so no column is left standing for nothing.
function randomGrid(pw) {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const usable = pw * 0.81;
  const gutter = r(11, 17);
  const columns = r(2, 6);
  const legal = [];
  for (let s = 1; s <= columns; s++) if (legalMeasure(measureFor(usable, columns, gutter, s))) legal.push(s);
  if (!legal.length) return { columns, rows: r(6, 9), gutter, textSpan: columns };
  const weights = legal.map((s) => (1 / s) * (columns % s === 0 ? 3 : 1));
  let t = Math.random() * weights.reduce((a, b) => a + b, 0);
  let textSpan = legal[0];
  for (let i = 0; i < legal.length; i++) { t -= weights[i]; if (t <= 0) { textSpan = legal[i]; break; } }
  return { columns, rows: r(6, 9), gutter, textSpan };
}

// Sizes in TEXT COLUMNS: a picture fills whole text columns (MB p.63). Twenty
// plates across fifty pages, so most are modest and a few are given the field.
function figuresFor(cols, span, rows) {
  const textCols = Math.max(1, Math.floor(cols / span));
  const grades = [
    { c: 1, r: 2 }, { c: 1, r: 3 },
    { c: Math.min(2, textCols), r: 3 },
    { c: textCols, r: Math.min(4, rows - 1) },
  ];
  // few graded sizes (MB p.11); one plate per chapter is allowed to dominate
  const GRADE = [0, 2, 3, 1, 2, 0, 1, 0, 3, 2, 0, 1, 0, 3, 1, 0, 2, 1, 0, 3];
  return PLATES.map((p, i) => {
    const g = grades[GRADE[i]];
    const wide = { cols: Math.min(g.c, textCols) * span, rows: g.r };
    const alt = { cols: Math.min(Math.max(1, g.c - 1), textCols) * span, rows: Math.max(2, g.r - 1) };
    const sizes = wide.cols === alt.cols && wide.rows === alt.rows ? [wide] : [wide, alt];
    return { id: 'plate-' + p.n, anchor: '(Plate ' + p.n + ')', sizes,
             aspect: p.aspect, href: p.href, caption: CAPTIONS[i] };
  });
}

// How many leaves lie on the table at once. Not a guessed breakpoint: a page
// wants to be PAGE_W wide, because that is what carries two text columns of a
// legible face, so lay down as many whole leaves as the frame can hold at that
// width and no more. A generative book has to be seen several pages at a time,
// or you cannot tell that they differ and still agree.
const PAGE_W = 470, GAP = 16;
const perPage = () => Math.max(1, Math.min(4, Math.floor((window.innerWidth - 44) / (PAGE_W + GAP))));

function build() {
  const t0 = performance.now();
  const per = perPage();
  const pw = Math.min((window.innerWidth - 44 - GAP * (per - 1)) / per, PAGE_W);
  const ph = Math.max(430, Math.min(window.innerHeight - 250, 740));

  const usable = pw * 0.81;
  const cols = spec.columns;
  let span = Math.min(spec.textSpan, cols);
  while (span < cols && !legalMeasure(measureFor(usable, cols, spec.gutter, span))) span++;

  const measure = measureFor(usable, cols, spec.gutter, span);
  const { T, wpl, size, lineHeight } = typeFor(measure);

  const makeGrid = ({ side }) => G.grid({
    page: { w: pw, h: ph },
    margins: { inner: pw * 0.085, head: ph * 0.06, outer: pw * 0.10, tail: ph * 0.085 },
    columns: cols, columnGutter: spec.gutter, line: T.body.lineHeight,
    rows: spec.rows, rowGutterLines: 1, side,
  });

  const story = PARA.map((p) => (typeof p === 'string' ? p :
    (p.initial ? { ...p, initial: G.dropCap(p.text.trimStart()[0], { bodyStyle: T.body, lines: 3, color: ED.initialColor, snap: true }) } : p)));

  const res = G.composeDocument({
    grid: makeGrid, styles: T, story, seed,
    figures: figuresFor(cols, span, spec.rows),
    folio: { start: 1, placement: 'outer' }, ink: ED.ink,
    bodyAlign: 'justify', textSpan: span, aspectWeight: 0.6, maxPages: 90,
  });
  pages = res.pages;
  if (cursor >= pages.length) cursor = Math.max(0, pages.length - per);
  draw();

  const textCols = Math.floor(cols / span);
  const spare = cols - textCols * span;
  document.getElementById('spec').textContent =
    cols + ' columns × ' + spec.rows + ' rows · gutter ' + spec.gutter +
    (span > 1 ? ' · text spans ' + span : '') +
    (textCols > 1 ? ' · ' + textCols + ' text columns' : '') +
    (spare > 0 ? ' · ' + spare + (spare === 1 ? ' column' : ' columns') + ' of captions' : '');
  document.getElementById('type').textContent =
    size + '/' + lineHeight + ' · ' + wpl.toFixed(1) + ' words a line';
  document.getElementById('perf').textContent =
    pages.length + ' pages · ' + Math.round(performance.now() - t0) + ' ms';
  document.getElementById('seed').textContent = seed;
}

function draw() {
  stage.textContent = '';
  const per = perPage();
  for (let i = cursor; i < Math.min(cursor + per, pages.length); i++) {
    const el = document.createElement('div');
    el.className = 'page';
    stage.appendChild(el);
    G.renderDOM(pages[i], el, { background: ED.paper, showGrid: document.getElementById('grid').checked });
  }
  document.getElementById('folio').textContent = (cursor + 1) + ' / ' + pages.length;
}

const step = (d) => { const per = perPage();
  cursor = Math.max(0, Math.min(pages.length - 1, cursor + d * per)); draw(); };
document.getElementById('prev').onclick = () => step(-1);
document.getElementById('next').onclick = () => step(1);
document.getElementById('grid').onchange = () => draw();
document.getElementById('reroll').onclick = () => { seed = 'seed-' + Math.floor(Math.random() * 9999); cursor = 0; build(); };
document.getElementById('regrid').onclick = () => {
  const per = perPage();
  const pw = Math.min((window.innerWidth - 44 - GAP * (per - 1)) / per, PAGE_W);
  spec = randomGrid(pw);
  seed = 'seed-' + Math.floor(Math.random() * 9999);
  cursor = 0; build();
};

let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => build(), 180); });
build();
`;

const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${ED.title} — composed in your browser</title>
<style>
  body { margin: 0; background: ${embed ? 'transparent' : ED.chrome}; color: ${ED.ink};
         font: 14px/1.5 -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; }
  header { padding: 14px 16px 6px; }
  h1 { font-size: 14px; letter-spacing: .12em; margin: 0 0 3px; font-weight: 700; }
  h1 b { color: ${ED.accent}; }
  .sub { font-size: 12px; opacity: .6; margin-bottom: 12px; }
  .bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; opacity: .85; }
  button { font: inherit; padding: 7px 13px; border-radius: 3px; cursor: pointer;
           border: 1px solid ${ED.ink}44; background: ${ED.ink}12; color: ${ED.ink}; }
  button:active { background: ${ED.ink}22; }
  button:focus-visible { outline: 2px solid ${ED.accent}; outline-offset: 2px; }
  button.accent { border-color: ${ED.accent}; color: ${ED.accent}; }
  label { display: flex; gap: 5px; align-items: center; }
  .meta { font-size: 11px; opacity: .55; margin-top: 6px; font-variant-numeric: tabular-nums; }
  #stage { display: flex; gap: 16px; justify-content: center; padding: 14px 16px 10px; }
  .page { background: ${ED.paper}; box-shadow: 0 8px 34px rgba(0,0,0,.45);
          -webkit-user-select: text; user-select: text; }
</style>
<header>
  ${embed ? '' : `<h1><b>${ED.title}</b> · A BOOK ABOUT THE GRID, COMPOSED BY THE GRID</h1>
  <div class="sub">Seven chapters, twenty plates, no page laid out by hand</div>`}
  <div class="bar">
    <button id="prev">‹</button><span id="folio">—</span><button id="next">›</button>
    <button id="reroll">reroll seed</button>
    <button id="regrid" class="accent">new grid</button>
    <label><input type="checkbox" id="grid"> show the grid</label>
  </div>
  <div class="meta"><span id="spec"></span></div>
  <div class="meta"><span id="type"></span> · <span id="perf"></span> · <span id="seed"></span></div>
</header>
<div id="stage"></div>`;

const app = APP
  .replace('__PLATES__', JSON.stringify(PLATES))
  .replace('__CAPTIONS__', JSON.stringify(CAPTIONS))
  .replace('__PARA__', JSON.stringify(FIELD))
  .replace('__ED__', JSON.stringify(ED));

writeFileSync(out, `${HEAD}\n<script>${lib}<\/script>\n<script type="module">${app}<\/script>`);
const kb = Math.round(Buffer.byteLength(readFileSync(out)) / 1024);
console.log(`${out} — edition ${edition}, ${kb} KB, ${PLATES.length} plates${inline ? ' inlined' : ''}`);
