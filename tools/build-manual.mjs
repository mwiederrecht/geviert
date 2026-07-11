// THE GEVIERT MANUAL — the library's account of itself, at book length.
//
//   node tools/build-manual.mjs site/public/manual.html --embed   (the live book)
//   node tools/build-manual.mjs examples/out/manual/_print.html --print
//
// Grid Systems in Generative Design: A composition manual for programmers,
// typographers and seeded machines. Set on the library's rendering of MB's own
// page (A4, four columns, eight rows, grotesque body 9/12, two text columns),
// with a red matrix cover after his. The volume contains: ten chapters of
// specification, thirteen chapter plates, a specimen section reproducing pages
// from every book the library has composed (each with source and seed), the
// complete public API set in monospace, the test suite by name, and the canon
// table. If it can be said about the library, this book says it.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { MANUAL, PLATE_PICKS } from '../examples/manual/manual-text.mjs';

const out = process.argv[2] ?? 'manual.html';
const embed = process.argv.includes('--embed');
const print = process.argv.includes('--print');

const lib = readFileSync('dist/geviert.min.js', 'utf8');
const manifest = JSON.parse(readFileSync('site/public/manual-plates/manifest.json', 'utf8'));

// ── parse the manuscript into paragraphs with roles ──
const story = [];
let chapterN = 0;
for (const block of MANUAL.split(/\n\n+/)) {
  const t = block.trim();
  if (!t) continue;
  if (t.startsWith('# ')) {
    chapterN++;
    story.push({ text: `${chapterN} ${t.slice(2)}`, role: 'chapter', rule: true,
      spaceAfter: 1, keepWithNext: true, pageBreak: chapterN > 1 });
  } else if (t.startsWith('## ')) {
    story.push({ text: t.slice(3), role: 'head', spaceBefore: 2, keepWithNext: true });
  } else {
    story.push(t.replace(/\n/g, ' '));
  }
}

// ── chapter plates from the specimen stock ──
const href = (file) => (print
  ? 'file:///' + process.cwd().replace(/\\/g, '/') + '/site/public/manual-plates/' + file
  : '/manual-plates/' + file);
const plates = PLATE_PICKS.map((p) => {
  const m = manifest.find((x) => x.source.includes(p.match));
  if (!m) throw new Error('no specimen matches ' + p.match);
  return { id: 'plate-' + p.cue, anchor: `(Plate ${p.cue})`,
    sizes: [{ cols: 2, rows: 3 }, { cols: 2, rows: 2 }], aspect: m.aspect,
    href: href(m.file), caption: `Plate ${p.cue}. ${p.caption}`, border: true, file: m.file };
});
const usedFiles = new Set(plates.map((p) => p.file));

// ── the specimen section stock: everything else, two to a page ──
// FODDER stays a single plate (the cut-out apparatus, Plate 10); its catalogue
// pages do not flood the specimen section.
const specimens = manifest.filter((m) => !usedFiles.has(m.file) && m.book !== 'bloom');

// ── the API, verbatim, wrapped for the mono measure ──
const dts = readFileSync('types/index.d.ts', 'utf8').split('\n').map((l) => l.replace(/\t/g, '  '));
const wrap = (line, max) => {
  const outLines = [];
  let l = line;
  while (l.length > max) { outLines.push(l.slice(0, max)); l = '    ' + l.slice(max); }
  outLines.push(l);
  return outLines;
};
const API_LINES = dts.flatMap((l) => wrap(l.trimEnd(), 88));

// ── the suite, by name ──
const TESTS = [];
for (const f of readdirSync('test')) {
  if (!f.endsWith('.test.js')) continue;
  const src = readFileSync('test/' + f, 'utf8');
  for (const m of src.matchAll(/^test\('([^']+)'/gm)) TESTS.push(m[1]);
}

const APP = String.raw`
const G = Geviert;
const STORY = __STORY__;
const PLATES = __PLATES__;
const SPECIMENS = __SPECIMENS__;
const API_LINES = __API__;
const TESTS = __TESTS__;
const HREFBASE = __HREFBASE__;

await G.useBrowserFonts({ families: {
  sans: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  mono: "Consolas, 'Cascadia Mono', monospace",
} });

const PAPER = '#f6f4ee', INK = '#1b1b1e', RED = '#c8102e', QUIET = '#8b887f';
const A4 = { w: 595.28, h: 841.89 };

// The book's own page, in our arithmetic: the module is 12, the body 9/3,
// titles semibold on two lines, captions 7/5 on the module.
const T = G.typeSystem({ module: 12, roles: {
  body: G.style(9, 3, { font: 'sans' }),
  display: G.style(16, 8, { font: 'sans', weight: 'bold' }),
  chapter: G.style(16, 8, { font: 'sans', weight: 'bold', color: RED }),
  head: G.style(9, 3, { font: 'sans', weight: 'bold' }),
  caption: G.style(7, 5, { font: 'sans' }),
  mono: G.style(7.5, 4.5, { font: 'mono' }),
} });
const R = T.roles;

const makeGrid = ({ side }) => G.grid({
  page: A4, margins: { inner: 42, head: 46, outer: 50, tail: 80 },
  columns: 4, columnGutter: 12, line: R.body.lineHeight, rows: 8, rowGutterLines: 1, side,
});

// ── compose the chapters ──
const t0 = performance.now();
const res = G.composeDocument({
  grid: makeGrid, styles: R, story: STORY, figures: PLATES,
  seed: 'manual-1', folio: { start: 4, placement: 'outer' }, ink: INK,
  bodyAlign: 'justify', textSpan: 2, aspectWeight: 0.4,
  paragraphDevice: 'indent', maxPages: 120,
});
const pages = res.pages;

// chapters and the pages they landed on, for the contents leaf
const contents = [];
for (const p of pages) for (const it of p.items) {
  if (it.role === 'chapter' && it.lines) contents.push({ title: it.lines.join(' '), page: p.number });
}

// ── helpers for hand-built leaves ──
const HAIR = 0.6;
function matrixItems(g, tone) {
  const ta = g.typeArea, items = [];
  for (const col of g.columns) for (const x of [col.x, col.x + col.w]) {
    items.push({ kind: 'block', rect: { x: x - HAIR / 2, y: ta.y, w: HAIR, h: ta.h }, fill: tone });
  }
  for (const row of g.rows) {
    items.push({ kind: 'rule', rect: { x: ta.x, y: row.y, w: ta.w, h: 0 }, width: HAIR, color: tone });
    items.push({ kind: 'rule', rect: { x: ta.x, y: row.y + 4, w: ta.w, h: 0 }, width: HAIR, color: tone });
  }
  return items;
}
let pageNo = pages.length ? pages[pages.length - 1].number : 3;
const foGrid = (side) => makeGrid({ side });
function leaf(side, items, numbered = true) {
  const g = foGrid(side);
  if (numbered) {
    pageNo++;
    items = [...items, G.folio(g, pageNo, { placement: 'outer', style: R.body, side })];
  }
  const pg = { number: numbered ? pageNo : 0, grid: g, side, items };
  for (const it of pg.items) if (it.kind === 'text' && !it.color) it.color = INK;
  return pg;
}

// ── cover: his construction, our arithmetic: white matrix on red, type hung ──
{
  const g = foGrid('right');
  const items = matrixItems(g, '#e05a5f');
  const hang = (c, r, w, h) => { const f = g.field(c, r, w, h); return { x: f.x, y: f.y + 10, w: f.w, h: f.h - 10 }; };
  // The title, set solid the way MB set his: two tight blocks hung from the
  // first row, lines a leading apart, the pairs a half line apart. The grid
  // rules the page; the title is one object standing on it.
  const TITLE = G.style(30, 6, { font: 'sans', weight: 'bold' });
  const T2 = G.style(30, 6, { font: 'sans' });
  const top = g.field(0, 0, 4, 4);
  ['Grid Programmes', 'in Generative Design'].forEach((t, i) => items.push(
    { kind: 'text', rect: { x: top.x, y: top.y + 10 + i * 36, w: top.w, h: 40 }, text: t, style: TITLE, color: '#fff' }));
  ['Geviert Programme', 'in der visuellen Gestaltung'].forEach((t, i) => items.push(
    { kind: 'text', rect: { x: top.x, y: top.y + 10 + 90 + i * 36, w: top.w, h: 40 }, text: t, style: T2, color: '#fff' }));
  items.push(
    { kind: 'text', rect: hang(0, 5, 3, 2), style: R.body, color: '#fff',
      text: 'A composition manual for programmers, typographers and seeded machines' },
    { kind: 'text', rect: hang(0, 7, 3, 1), style: R.body, color: '#fff', text: 'GEVIERT' },
  );
  pages.unshift({ number: 0, grid: g, side: 'right', items, cover: true });
}

// ── title leaf ──
pages.splice(1, 0, leaf('left', (() => {
  const g = foGrid('left');
  return [
    { kind: 'rule', rect: { x: g.typeArea.x, y: g.field(0, 1, 1, 1).y, w: g.typeArea.w, h: 0 }, width: 2, color: RED },
    { kind: 'text', rect: { ...g.field(0, 1, 4, 2), y: g.field(0, 1, 1, 1).y + 12 }, text: 'THE GEVIERT MANUAL',
      style: G.style(34, 14, { font: 'sans', weight: 'bold' }), color: INK },
    { kind: 'text', rect: g.field(0, 3, 3, 1), style: R.body, color: INK,
      text: 'The complete specification of the geviert composition library, with ten chapters, thirteen plates, a specimen section drawn from every book the library has set, the public interface in full, and the test suite by name. Every specimen prints its seed.' },
    { kind: 'text', rect: g.field(0, 7, 3, 1), style: R.caption, color: QUIET,
      text: 'MIT · ZERO RUNTIME DEPENDENCIES · SEED MANUAL-1' },
  ];
})(), false));

// ── contents leaf ──
pages.splice(2, 0, leaf('right', (() => {
  const g = foGrid('right');
  const items = [
    { kind: 'text', rect: g.field(0, 0, 4, 1), text: 'CONTENTS', style: R.display, color: INK },
  ];
  const lh = R.body.lineHeight;
  const ta = g.typeArea;
  contents.forEach((c, i) => {
    const y = g.field(0, 1, 1, 1).y + i * lh * 2;
    items.push({ kind: 'text', rect: { x: ta.x, y, w: ta.w * 0.8, h: lh }, lines: [c.title], text: '', style: R.body, color: INK });
    items.push({ kind: 'text', rect: { x: ta.x + ta.w - 40, y, w: 40, h: lh }, lines: [String(c.page)], text: '', style: R.body, color: RED });
  });
  items.push({ kind: 'text', rect: { x: ta.x, y: g.field(0, 1, 1, 1).y + contents.length * lh * 2 + lh, w: ta.w * 0.8, h: lh * 3 },
    text: 'Followed by: the specimens; the interface; the suite, by name; the colophon.', style: R.caption, color: QUIET });
  return items;
})(), false));

// ── the specimen section ──
pages.push(leaf(pageNo % 2 ? 'left' : 'right', (() => {
  const g = foGrid('left');
  return [
    { kind: 'text', rect: g.field(0, 2, 4, 1), text: 'THE SPECIMENS', style: G.style(28, 20, { font: 'sans', weight: 'bold' }), color: RED },
    { kind: 'text', rect: g.field(0, 3, 3, 2), style: R.body, color: INK,
      text: 'What follows reproduces ' + SPECIMENS.length + ' pages from the books the library has composed to date, two to a leaf, in their published order. Each is a real page from a real volume, printed here at reduced size with its source and seed. None was made for this manual. The manual regards prior work as the only admissible portfolio.' },
  ];
})()));
for (let i = 0; i < SPECIMENS.length; i += 2) {
  const side = (pageNo + 1) % 2 ? 'right' : 'left';
  const g = foGrid(side);
  const items = [];
  [SPECIMENS[i], SPECIMENS[i + 1]].forEach((sp, k) => {
    if (!sp) return;
    const cell = g.field(k * 2, 0, 2, 6);
    const w = Math.min(cell.w, cell.h * sp.aspect);
    const rect = { x: cell.x + (cell.w - w) / 2, y: cell.y, w, h: w / sp.aspect };
    items.push({ kind: 'image', rect, href: HREFBASE + sp.file, fit: 'meet' });
    items.push({ kind: 'frame', rect, width: 0.5, color: '#c9c5b8' });
    items.push({ kind: 'text', rect: { x: rect.x, y: rect.y + rect.h + 6, w: rect.w, h: R.caption.lineHeight * 3 },
      text: sp.source.replace('examples/out/', '') + ' · seed ' + sp.seed, style: R.caption, color: QUIET });
  });
  pages.push(leaf(side, items));
}

// ── the interface, verbatim ──
pages.push(leaf((pageNo + 1) % 2 ? 'right' : 'left', (() => {
  const g = foGrid('right');
  return [
    { kind: 'text', rect: g.field(0, 2, 4, 1), text: 'THE INTERFACE', style: G.style(28, 20, { font: 'sans', weight: 'bold' }), color: RED },
    { kind: 'text', rect: g.field(0, 3, 3, 2), style: R.body, color: INK,
      text: 'The public interface follows, in full, as the TypeScript declarations ship it: ' + API_LINES.length + ' lines. The manual prints the interface because an interface a reader cannot see is an interface the reader must guess, and this volume was written against guessing.' },
  ];
})()));
{
  const mlh = R.mono.lineHeight;
  let i = 0;
  while (i < API_LINES.length) {
    const side = (pageNo + 1) % 2 ? 'right' : 'left';
    const g = foGrid(side);
    const ta = g.typeArea;
    const perPage = Math.floor(ta.h / mlh) - 1;
    const chunk = API_LINES.slice(i, i + perPage);
    i += perPage;
    pages.push(leaf(side, [{
      kind: 'text', rect: { x: ta.x, y: ta.y, w: ta.w, h: chunk.length * mlh },
      lines: chunk.map((l) => l === '' ? ' ' : l), text: '', style: R.mono, color: INK,
    }]));
  }
}

// ── the suite, by name ──
pages.push(leaf((pageNo + 1) % 2 ? 'right' : 'left', (() => {
  const g = foGrid('right');
  return [
    { kind: 'text', rect: g.field(0, 2, 4, 1), text: 'THE SUITE, BY NAME', style: G.style(28, 20, { font: 'sans', weight: 'bold' }), color: RED },
    { kind: 'text', rect: g.field(0, 3, 3, 2), style: R.body, color: INK,
      text: 'The library carries ' + TESTS.length + ' tests, and their names are assertions of the canon. They are printed here in full because a claim of coverage without a list of claims is weather. Each runs on every change, with no network and no browser.' },
  ];
})()));
{
  const clh = R.caption.lineHeight;
  let i = 0;
  while (i < TESTS.length) {
    const side = (pageNo + 1) % 2 ? 'right' : 'left';
    const g = foGrid(side);
    const items = [];
    for (let col = 0; col < 2 && i < TESTS.length; col++) {
      const cell = g.field(col * 2, 0, 2, 8);
      const per = Math.floor(cell.h / clh);
      const chunk = TESTS.slice(i, i + per).map((t, k) => (i + k + 1) + '. ' + t);
      i += per;
      items.push({ kind: 'text', rect: cell, lines: chunk.flatMap((t) => G.breakLines(t, cell.w, R.caption)).slice(0, per), text: '', style: R.caption, color: INK });
    }
    pages.push(leaf(side, items));
  }
}

// ── colophon ──
pages.push(leaf((pageNo + 1) % 2 ? 'right' : 'left', (() => {
  const g = foGrid('left');
  return [{ kind: 'text', rect: g.field(0, 4, 3, 3), style: R.caption, color: QUIET, text:
    'THE GEVIERT MANUAL. Set by the library it specifies: grotesque 9 on 12 on a four-column grid of thirty-two fields, ' +
    'two text columns, first lines indented one em, justified with elastic spaces between 0.55 and 4 of the natural space, ' +
    'plates placed by the beam under the published weights, composed from seed “manual-1” in ' + Math.round(performance.now() - t0) + ' milliseconds. ' +
    'The cover reproduces the construction of the cover of Grid Systems in Graphic Design (Niggli, 1981), to which this volume owes its rules and its manners. ' +
    'Specimens from the library’s prior books, each with its seed. The interface and the test names are printed from the working tree. GEVIERT, das Geviert, the em quad.' }];
})(), false));

// ── UI (identical instrument to the other live books) ──
const stage = document.getElementById('stage');
let cursor = 0, zoomF = 1;
const GAP = 18, MARGIN = 44;
const leaves = () => {
  const avail = Math.max(240, window.innerWidth - MARGIN);
  const n = Math.max(1, Math.min(4, Math.floor((avail + GAP) / (300 * zoomF + GAP))));
  return { n, scale: Math.min((avail - GAP * (n - 1)) / n / A4.w, 1.1) * zoomF };
};
function draw() {
  const { n, scale } = leaves();
  stage.textContent = '';
  stage.style.gap = GAP + 'px';
  stage.style.justifyContent = (scale * A4.w * n + GAP * (n - 1) > window.innerWidth - MARGIN) ? 'flex-start' : 'center';
  for (let i = cursor; i < Math.min(cursor + n, pages.length); i++) {
    const el = document.createElement('div');
    el.className = 'page';
    stage.appendChild(el);
    G.renderDOM(pages[i], el, { scale, background: pages[i].cover ? '#c8102e' : PAPER });
  }
  document.getElementById('folio').textContent = (cursor + 1) + '–' + Math.min(cursor + leaves().n, pages.length) + ' / ' + pages.length;
  document.getElementById('zoom').textContent = Math.round(scale * 100) + '%';
  if (window.parent !== window) {
    requestAnimationFrame(() => parent.postMessage({ geviert: 'h', h: Math.ceil(stage.getBoundingClientRect().bottom) + 6 }, '*'));
  }
}
const step = (d) => {
  const { n } = leaves();
  const lastStart = Math.floor(Math.max(0, pages.length - 1) / n) * n;
  cursor = Math.max(0, Math.min(lastStart, Math.floor(cursor / n) * n + d * n));
  draw();
};
document.getElementById('prev').onclick = () => step(-1);
document.getElementById('next').onclick = () => step(1);
const setZoom = (f) => { zoomF = Math.min(2.5, Math.max(1, f)); draw(); };
document.getElementById('zin').onclick = () => setZoom(zoomF * 1.25);
document.getElementById('zout').onclick = () => setZoom(zoomF / 1.25);
document.getElementById('perf').textContent = pages.length + ' pages · ' + Math.round(performance.now() - t0) + ' ms · seed manual-1';
let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 140); });
draw();

if (__PRINT__) {
  document.querySelector('header').remove();
  stage.remove();
  const holder = document.createElement('div');
  document.body.appendChild(holder);
  holder.innerHTML = pages.map((p) => '<div class="pg">' +
    G.renderPage({ grid: p.grid, items: p.items, background: p.cover ? '#c8102e' : PAPER }) + '</div>').join('');
  const st2 = document.createElement('style');
  st2.textContent = '@page{size:210mm 297mm;margin:0}html,body{margin:0;background:#fff}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}';
  document.head.appendChild(st2);
  document.title = 'READY';
}
`;

const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>THE GEVIERT MANUAL · composed in your browser</title>
<style>
  body { margin: 0; background: ${embed ? 'transparent' : '#dedbd2'}; color: #1b1b1e;
         font: 14px/1.5 -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; }
  header { padding: 14px 16px 6px; }
  .bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; }
  #folio { background: #f6f4ee; border: 1px solid #1b1b1e33; border-radius: 3px; padding: 6px 10px;
           font-variant-numeric: tabular-nums; }
  button { font: inherit; padding: 7px 13px; border-radius: 3px; cursor: pointer;
           border: 1px solid #1b1b1e33; background: #f6f4ee; color: #1b1b1e; }
  button:hover { background: #fff; }
  button:focus-visible { outline: 2px solid #c8102e; outline-offset: 2px; }
  .meta { font-size: 11px; opacity: .55; margin-top: 6px; font-variant-numeric: tabular-nums; }
  #stage { display: flex; justify-content: center; align-items: flex-start; padding: 14px 16px 18px; overflow-x: auto; }
  .page { box-shadow: 0 10px 36px rgba(0,0,0,.35); flex: none; -webkit-user-select: text; user-select: text; }
</style>
<header>
  <div class="bar">
    <button id="prev" aria-label="Previous pages">‹</button><span id="folio">·</span><button id="next" aria-label="Next pages">›</button>
    <button id="zout" aria-label="Zoom out" style="margin-left:10px">−</button><button id="zin" aria-label="Zoom in">+</button>
    <span class="meta" style="margin:0">shown at <span id="zoom">·</span> of print size</span>
  </div>
  <div class="meta"><span id="perf"></span></div>
</header>
<div id="stage"></div>`;

const app = APP
  .replace('__PRINT__', print ? 'true' : 'false')
  .replace('__STORY__', JSON.stringify(story))
  .replace('__PLATES__', JSON.stringify(plates.map(({ file, ...p }) => p)))
  .replace('__SPECIMENS__', JSON.stringify(specimens.map((s) => ({ file: s.file, source: s.source, seed: s.seed, aspect: s.aspect }))))
  .replace('__API__', JSON.stringify(API_LINES))
  .replace('__TESTS__', JSON.stringify(TESTS))
  .replace('__HREFBASE__', JSON.stringify(print
    ? 'file:///' + process.cwd().replace(/\\/g, '/') + '/site/public/manual-plates/'
    : '/manual-plates/'));

writeFileSync(out, `${HEAD}\n<script>${lib}<\/script>\n<script type="module">${app}<\/script>`);
console.log(`${out}: ${Math.round(Buffer.byteLength(readFileSync(out)) / 1024)} KB, ${story.length} paragraphs, ${plates.length} plates, ${specimens.length} specimens, ${API_LINES.length} api lines, ${TESTS.length} tests`);
