// Build a single self-contained HTML page: the library inlined, no external
// requests (an Artifact runs under a strict CSP). Output: an ebook that
// composes itself in the reader's browser, on any device.

import { readFileSync, writeFileSync } from 'node:fs';

const lib = readFileSync('dist/geviert.min.js', 'utf8');
const out = process.argv[2] ?? 'geviert-ebook.html';

const APP = String.raw`
const G = Geviert;
await G.useBrowserFonts({ families: { book: "Georgia, 'Times New Roman', serif", sans: 'Helvetica, Arial, sans-serif' } });

const T = G.typeSystem({ module: 26, roles: {
  display: G.style(17, 9, { font: 'sans', weight: 'bold' }),
  body: G.style(11, 2, { font: 'book' }),
  caption: G.style(8, 5, { font: 'sans' }),
}}).roles;

const PARA = [
  { text: 'I. A BOOK THAT MEASURES ITSELF', keepWithNext: true },
  { text: 'This page was not written in HTML. It was composed a moment ago, inside your browser: a grid was built from the size of the box you are looking at, a type area was derived from its margins, the paragraphs were broken into lines by the algorithm Knuth and Plass published in 1981, and every baseline was laid down on the grid.', initial: true },
  'Turn the phone sideways. The grid is rebuilt, the paragraphs are re-broken, the pages are re-paginated for the new shape. Nothing here is an image. Press and hold on a sentence: it is live text, and you can select it, copy it, or have it read aloud.',
  'The measurement is exact. Every width comes from the browser measuring the very font it is about to draw. The baselines are not calculated at all — they are measured, because browsers quantise font metrics, and a computed baseline lands half a pixel out on every single line.',
  { text: 'II. WHAT THE GRID BUYS', keepWithNext: true },
  { text: 'Because a page is built of fields rather than of glue, a picture is three fields tall, never one hundred and thirty-eight points; a caption lives in the row gutter; a column of text is a run of free field rows. There is no way to express an off-grid position. That is a strange kind of freedom.', initial: true },
  'And because the set of legal pages is finite, layout becomes a search. The rules decide which pages are permitted. Taste decides which permitted page is good. A seed chooses among the good ones — and the same seed always returns the same book.',
  'Press reroll. The book rearranges itself: a different arrangement, correct in exactly the same way, drawn from a space it would take a lifetime to exhaust.',
  { text: 'III. WHY IT MATTERS', keepWithNext: true },
  { text: 'Every typesetter in the world can set a beautiful line. TeX has done it since 1981, and this page borrows its algorithm without apology. What no typesetter does is treat the grid as the primitive — so that a page cannot be expressed off it, and so that the pages obeying the rules can be counted, scored, sampled, and re-rolled.', initial: true },
  'The Swiss designers of the nineteen-fifties wrote the rules down. Karl Gerstner said that instead of solutions for problems we should design programmes for solutions, and then he built his programmes by hand, in ink, because he had nothing else. Josef Müller-Brockmann drew his grids in red so they could be seen in the studio, and the red vanished in the press.',
  'This page is what happens when those books are read as a specification rather than as an inspiration. Every rule it obeys cites a page. Every number it uses is derived. And when it does not know something — how wide a word will be, where a baseline will fall — it does not guess. It measures.',
  'Turn the phone. Press reroll. Show the grid: the frame is here, unstruck.',
];

const stage = document.getElementById('stage');
let pages = [], cursor = 0, seed = 'reader-1';

function build() {
  const t0 = performance.now();
  const wide = window.innerWidth > 820;
  const pw = Math.min(wide ? (window.innerWidth - 90) / 2 : window.innerWidth - 32, 460);
  const ph = Math.max(420, Math.min(window.innerHeight - 220, 720));

  const makeGrid = ({ side }) => G.grid({
    page: { w: pw, h: ph },
    margins: { inner: pw * 0.09, head: ph * 0.06, outer: pw * 0.10, tail: ph * 0.09 },
    columns: 1, columnGutter: 12, line: T.body.lineHeight, rows: 6, rowGutterLines: 1, side,
  });

  const story = PARA.map(p => (typeof p === 'string' ? p :
    (p.initial ? { ...p, initial: G.dropCap(p.text.trimStart()[0], { bodyStyle: T.body, lines: 3, color: '#a02c1e', snap: true }) } : p)));

  const res = G.composeDocument({
    grid: makeGrid, styles: T, story, seed,
    folio: { start: 1, placement: 'outer' }, ink: '#221d18',
    bodyAlign: 'justify', textSpan: 1,
  });
  pages = res.pages;
  const per = wide ? 2 : 1;
  if (cursor >= pages.length) cursor = Math.max(0, pages.length - per);
  draw(wide);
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
  body { margin: 0; background: #23231f; color: #d8d4c8;
         font: 14px/1.5 -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; }
  header { padding: 14px 16px 6px; }
  h1 { font-size: 14px; letter-spacing: .12em; margin: 0 0 3px; color: #fff; font-weight: 700; }
  h1 b { color: #e2593f; }
  .sub { font-size: 12px; color: #96928a; margin-bottom: 12px; }
  .bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; color: #96928a; }
  button { font: inherit; padding: 7px 13px; border-radius: 4px; border: 1px solid #55524a;
           background: #35332e; color: #e6e2d6; cursor: pointer; }
  button:active { background: #48453d; }
  label { display: flex; gap: 5px; align-items: center; }
  #stage { display: flex; gap: 16px; justify-content: center; padding: 14px 16px 10px; }
  .page { background: #efe9dc; box-shadow: 0 8px 34px rgba(0,0,0,.5); border-radius: 2px;
          -webkit-user-select: text; user-select: text; }
  #test { font-size: 11px; color: #7d7a72; padding: 0 16px 26px; }
  @media (prefers-color-scheme: light) { body { background: #1e1e1b; } }
</style>
<header>
  <h1><b>GEVIERT</b> · A BOOK THAT COMPOSES ITSELF</h1>
  <div class="sub">Swiss modular grid · Knuth–Plass line breaking · live, selectable text — no images, no PDF</div>
  <div class="bar">
    <button id="prev">‹</button><span id="folio">—</span><button id="next">›</button>
    <button id="reroll">reroll seed</button>
    <label><input type="checkbox" id="grid"> show the grid</label>
    <span id="perf"></span><span id="seed"></span>
  </div>
</header>
<div id="stage"></div>
<div id="test"></div>`;

const html = `${HEAD}
<script>${lib}<\/script>
<script type="module">${APP}<\/script>`;

writeFileSync(out, html);
console.log(`${out} — ${(html.length / 1024).toFixed(0)} KB, self-contained`);
