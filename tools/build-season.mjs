// DAS PROGRAMM — a season of twelve concerts, composed in the browser.
//
//   node tools/build-season.mjs out.html [--embed]
//
// The book that tests the title apparatus, and the first with NO PICTURES:
// everything on these pages is type. Müller-Brockmann's most famous work was
// exactly this — the musica viva concert posters for the Tonhalle, pure
// typography on a grid, blue-green-white (his own colour note, p.111).
//
// Every concert opens its own leaf (pageBreak) and draws its TITLE PLACEMENT,
// seeded, from the canonical variants of pp.46-47:
//   1  same size as text, separated by white space
//   2  bold, same size, one empty line between        (ex. 2)
//   3  a larger face at the head                      (ex. 3)
//   4  a still larger size                            (ex. 4)
//   6  italic subtitle                                (ex. 6)
//   7  bold directly over the text, no empty line     (ex. 7)
//   8  the title line placed over a rule              (ex. 8)
// The rest zone (p.69) is the whitespace variants 1 and 3 breathe through.
// The programme is a fiction; the works are real and all of them secular.

import { readFileSync, writeFileSync } from 'node:fs';

const out = process.argv[2] ?? 'season.html';
const embed = process.argv.includes('--embed');

// ── the season ───────────────────────────────────────────────────────────
const ORD = ['ERSTES', 'ZWEITES', 'DRITTES', 'VIERTES', 'FÜNFTES', 'SECHSTES',
  'SIEBTES', 'ACHTES', 'NEUNTES', 'ZEHNTES', 'ELFTES', 'ZWÖLFTES'];

const SEASON = [
  { date: 'Dienstag, 13. Oktober, 20 Uhr', works: [
    ['Ludwig van Beethoven', 'Ouvertüre «Coriolan», op. 62'],
    ['Béla Bartók', 'Musik für Saiteninstrumente, Schlagzeug und Celesta'],
    ['Johannes Brahms', 'Symphonie Nr. 4 e-Moll, op. 98'] ]},
  { date: 'Dienstag, 27. Oktober, 20 Uhr', works: [
    ['Claude Debussy', 'Prélude à l’après-midi d’un faune'],
    ['Maurice Ravel', 'Konzert für Klavier und Orchester G-Dur'],
    ['Igor Strawinsky', 'Der Feuervogel, Suite (1919)'] ]},
  { date: 'Dienstag, 10. November, 20 Uhr', works: [
    ['Joseph Haydn', 'Symphonie Nr. 104 D-Dur «London»'],
    ['Anton Webern', 'Fünf Sätze für Streichorchester, op. 5'],
    ['Robert Schumann', 'Symphonie Nr. 2 C-Dur, op. 61'] ]},
  { date: 'Dienstag, 24. November, 20 Uhr', works: [
    ['Arthur Honegger', 'Pacific 231, mouvement symphonique'],
    ['Sergei Prokofjew', 'Konzert für Violine Nr. 2 g-Moll, op. 63'],
    ['Jean Sibelius', 'Symphonie Nr. 5 Es-Dur, op. 82'] ]},
  { date: 'Dienstag, 8. Dezember, 20 Uhr', works: [
    ['Wolfgang Amadeus Mozart', 'Symphonie Nr. 38 D-Dur «Prager»'],
    ['Paul Hindemith', 'Symphonische Metamorphosen'],
    ['Ludwig van Beethoven', 'Konzert für Klavier Nr. 4 G-Dur, op. 58'] ]},
  { date: 'Dienstag, 12. Januar, 20 Uhr', works: [
    ['Hector Berlioz', 'Le Carnaval romain, Ouvertüre'],
    ['Béla Bartók', 'Konzert für Orchester'],
    ['Franz Schubert', 'Symphonie Nr. 8 h-Moll «Unvollendete»'] ]},
  { date: 'Dienstag, 26. Januar, 20 Uhr', works: [
    ['Igor Strawinsky', 'Symphonie in drei Sätzen'],
    ['Edvard Grieg', 'Konzert für Klavier a-Moll, op. 16'],
    ['Antonín Dvořák', 'Symphonie Nr. 7 d-Moll, op. 70'] ]},
  { date: 'Dienstag, 9. Februar, 20 Uhr', works: [
    ['Charles Ives', 'The Unanswered Question'],
    ['Felix Mendelssohn', 'Konzert für Violine e-Moll, op. 64'],
    ['Piotr I. Tschaikowsky', 'Symphonie Nr. 4 f-Moll, op. 36'] ]},
  { date: 'Dienstag, 23. Februar, 20 Uhr', works: [
    ['Gioachino Rossini', 'Ouvertüre «Die diebische Elster»'],
    ['Darius Milhaud', 'La Création du monde, op. 81'],
    ['César Franck', 'Symphonie d-Moll'] ]},
  { date: 'Dienstag, 8. März, 20 Uhr', works: [
    ['Edgard Varèse', 'Ionisation, für 13 Schlagzeuger'],
    ['Johann Sebastian Bach', 'Konzert für zwei Violinen d-Moll, BWV 1043'],
    ['Ludwig van Beethoven', 'Symphonie Nr. 7 A-Dur, op. 92'] ]},
  { date: 'Dienstag, 22. März, 20 Uhr', works: [
    ['Carl Nielsen', 'Ouvertüre «Helios», op. 17'],
    ['Alban Berg', 'Konzert für Violine «Dem Andenken eines Engels»'],
    ['Johannes Brahms', 'Symphonie Nr. 1 c-Moll, op. 68'] ]},
  { date: 'Dienstag, 5. April, 20 Uhr', works: [
    ['Maurice Ravel', 'Le Tombeau de Couperin'],
    ['Arnold Schönberg', 'Verklärte Nacht, op. 4'],
    ['Jean Sibelius', 'Symphonie Nr. 2 D-Dur, op. 43'] ]},
];

const lib = readFileSync('dist/geviert.min.js', 'utf8');

const APP = String.raw`
const G = Geviert;
const SEASON = __SEASON__;
const ORD = __ORD__;
await G.useBrowserFonts({ families: { sans: 'Helvetica, Arial, sans-serif' } });

// musica viva: blue, green, white (MB p.111, his own colour note)
const BLUE = '#1b4ed8', GREEN = '#00744a', INK = '#141416', PAPER = '#f6f5f0';

// A5 upright, the size a programme is: it must fit a coat pocket.
const PAGE = { w: 419.53, h: 595.28 };
const MARGINS = { inner: 40, head: 44, outer: 46, tail: 58 };

// One module, everything registered on it. Body 9/3 = 12pt; the title faces
// stand at 2 and 3 body lines (the register, MB p.66).
const T = G.typeSystem({ module: 12, roles: {
  body: G.style(9, 3, { font: 'sans' }),
  work: G.style(9, 3, { font: 'sans', weight: 'bold' }),          // ex. 2: bold, same size
  sub: G.style(9, 3, { font: 'sans', italic: true }),             // ex. 6: italic subtitle
  t2: G.style(15, 9, { font: 'sans', weight: 'bold' }),           // ex. 3: a larger face
  t3: G.style(26, 10, { font: 'sans', weight: 'bold' }),          // ex. 4: a still larger size
  numeral: G.style(64, 8, { font: 'sans', weight: 'bold' }),      // the concert's own figure
} }).roles;

// The eight placements of pp.46-47, as data. Each concert draws one, seeded.
const PLACEMENTS = [
  { role: 'work', after: 2 },              // ex. 1: same size, set off by white space
  { role: 'work', after: 1 },              // ex. 2: bold, one empty line
  { role: 't2', after: 1 },                // ex. 3: a larger face
  { role: 't3', after: 2 },                // ex. 4: a still larger size
  { role: 't2', after: 1, sub: true },     // ex. 6: with an italic subtitle
  { role: 't2', after: 0, tight: true },   // ex. 7: directly over the text
  { role: 't2', after: 1, rule: true },    // ex. 8: over a rule
  { role: 't3', after: 3, rule: true },    // 4 + 8: the poster page
];

function storyFor(seed) {
  const rand = new G.Rand('season:' + seed);
  const paras = [];
  SEASON.forEach((c, i) => {
    const v = PLACEMENTS[Math.floor(rand.dec() * PLACEMENTS.length)];
    const accent = i % 2 ? GREEN : BLUE;
    paras.push({ text: String(i + 1), role: 'numeral', pageBreak: true, spaceBefore: false, color: accent });
    paras.push({ text: ORD[i] + ' KONZERT', role: v.role, rule: v.rule, spaceAfter: v.after,
                 keepWithNext: true, color: accent });
    if (v.sub) paras.push({ text: 'Grosse Halle · ' + c.date, role: 'sub', spaceBefore: 1, keepWithNext: true });
    else paras.push({ text: 'Grosse Halle · ' + c.date, spaceBefore: v.tight ? false : 1, keepWithNext: true });
    for (const [composer, work] of c.works) {
      paras.push({ text: composer, role: 'work', spaceBefore: 2, keepWithNext: true });
      paras.push({ text: work, spaceBefore: false });
    }
  });
  return paras;
}

// per-paragraph colour: composeDocument keeps unknown fields; boxRuns colours
// runs by the ROLE's style colour, so we inject colours by cloning styles per
// accent. Simpler: post-colour items by matching their first line.
const stage = document.getElementById('stage');
let pages = [], cursor = 0, seed = 'saison-1';

const GAP = 18, MARGIN = 44, LEAF = 300;
const perPage = () => Math.max(1, Math.min(4, Math.floor((window.innerWidth - MARGIN + GAP) / (LEAF + GAP))));
const leafScale = (n) => Math.min((window.innerWidth - MARGIN - GAP * (n - 1)) / n / PAGE.w, 1.2);

function compose() {
  const t0 = performance.now();
  const story = storyFor(seed);
  const res = G.composeDocument({
    grid: ({ side }) => G.grid({
      page: PAGE, margins: MARGINS,
      columns: 2, columnGutter: 14, line: T.body.lineHeight, rows: 6, rowGutterLines: 1, side,
    }),
    styles: T, story, seed, folio: { start: 1, placement: 'outer' }, ink: INK,
    bodyAlign: 'left', textSpan: 2,
  });
  pages = res.pages;

  // colour the accents: numerals and concert titles carry their concert's ink
  const accents = new Map();
  storyFor(seed).forEach((p) => { if (p.color) accents.set(p.text, p.color); });
  for (const pg of pages) for (const it of pg.items) {
    if (it.kind === 'text' && it.lines?.length) {
      const key = it.lines.join(' ');
      if (accents.has(key)) it.color = accents.get(key);
    }
    if (it.kind === 'rule') it.color = '#9a9890';
  }

  if (cursor >= pages.length) cursor = 0;
  draw();
  document.getElementById('perf').textContent = pages.length + ' pages · ' + Math.round(performance.now() - t0) + ' ms';
  document.getElementById('seed').textContent = seed;
}

function draw() {
  const n = perPage(), scale = leafScale(n);
  stage.textContent = '';
  stage.style.gap = GAP + 'px';
  for (let i = cursor; i < Math.min(cursor + n, pages.length); i++) {
    const el = document.createElement('div');
    el.className = 'page';
    stage.appendChild(el);
    G.renderDOM(pages[i], el, { scale, background: PAPER, showGrid: document.getElementById('grid').checked });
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

const step = (d) => {
  const n = perPage();
  const lastStart = Math.floor(Math.max(0, pages.length - 1) / n) * n;
  cursor = Math.max(0, Math.min(lastStart, Math.floor(cursor / n) * n + d * n));
  draw();
};
document.getElementById('prev').onclick = () => step(-1);
document.getElementById('next').onclick = () => step(1);
document.getElementById('grid').onchange = draw;
document.getElementById('reroll').onclick = () => { seed = 'saison-' + Math.floor(Math.random() * 9999); cursor = 0; compose(); };

let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 140); });
compose();
`;

const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DAS PROGRAMM — composed in your browser</title>
<style>
  body { margin: 0; background: ${embed ? 'transparent' : '#e9e7e0'}; color: #141416;
         font: 14px/1.5 -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; }
  header { padding: 14px 16px 6px; }
  h1 { font-size: 14px; letter-spacing: .12em; margin: 0 0 3px; font-weight: 700; }
  h1 b { color: #1b4ed8; }
  .sub { font-size: 12px; opacity: .6; margin-bottom: 12px; }
  .bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; opacity: .9; }
  button { font: inherit; padding: 7px 13px; border-radius: 3px; cursor: pointer;
           border: 1px solid #14141644; background: #14141610; color: #141416; }
  button:active { background: #14141622; }
  button:focus-visible { outline: 2px solid #1b4ed8; outline-offset: 2px; }
  button.accent { border-color: #1b4ed8; color: #1b4ed8; }
  label { display: flex; gap: 5px; align-items: center; }
  .meta { font-size: 11px; opacity: .55; margin-top: 6px; font-variant-numeric: tabular-nums; }
  #stage { display: flex; justify-content: center; align-items: flex-start; padding: 14px 16px 18px; }
  .page { box-shadow: 0 10px 36px rgba(0,0,0,.35); flex: none;
          -webkit-user-select: text; user-select: text; }
</style>
<header>
  ${embed ? '' : `<h1><b>DAS PROGRAMM</b> · TWELVE CONCERTS, ALL TYPE</h1>
  <div class="sub">A5 · Helvetica · blue, green, white · each title placement drawn from MB pp.46-47</div>`}
  <div class="bar">
    <button id="prev">‹</button><span id="folio">—</span><button id="next">›</button>
    <button id="reroll" class="accent">reroll the season</button>
    <label><input type="checkbox" id="grid"> show the grid</label>
    <span class="meta" style="margin:0">shown at <span id="zoom">—</span> of print size</span>
  </div>
  <div class="meta"><span id="perf"></span> · <span id="seed"></span></div>
</header>
<div id="stage"></div>`;

const app = APP.replace('__SEASON__', JSON.stringify(SEASON)).replace('__ORD__', JSON.stringify(ORD));
writeFileSync(out, `${HEAD}\n<script>${lib}<\/script>\n<script type="module">${app}<\/script>`);
console.log(`${out} — ${Math.round(Buffer.byteLength(readFileSync(out)) / 1024)} KB`);
