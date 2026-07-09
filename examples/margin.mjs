// THE MARGIN — a square book whose margins are its subject and its design.
// Exercises everything new: justified setting, dropped initials, pull quotes
// that occupy grid fields, a full-page plate, rotated marginal notes.
// Run: node examples/margin.mjs → examples/out/margin/

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../examples/fonts/constantia.js';
import '../examples/fonts/bahnschrift.js';
import { composeDocument, grid, style, typeSystem, renderPage, measure, dropCap } from '../src/index.js';
import { useEnglishHyphenation } from '../src/hyphen-en.js';
import { aspect } from '../tools/image-size.mjs';
import { ESSAY, CAPTIONS, CREDITS, PLATE_FILES } from './margin-text.mjs';

// TeX's own Liang patterns, via the "hyphen" package (ISC). Justified narrow
// measures are unreadable without them.
await useEnglishHyphenation();

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'margin');
mkdirSync(out, { recursive: true });

const PAPER = '#efe9dc';   // vellum
const INK = '#221d18';     // iron gall
const RUBRIC = '#a02c1e';  // the rubricator's red
const GLOSS = '#8a7f6d';

const plate = (n) => 'data:image/jpeg;base64,' +
  readFileSync(join(out, 'secular', `s${String(n).padStart(2, '0')}.jpg`)).toString('base64');

// Constantia, justified, on a 24pt module. Gloss and marginalia in DIN, small.
const T = typeSystem({
  module: 24,
  roles: {
    display: style(14, 10, { font: 'bahnschrift', weight: 'bold' }),  // 24
    body: style(10, 2, { font: 'constantia' }),                       // 12 → 2×12
    caption: style(7, 5, { font: 'bahnschrift' }),                    // 12
  },
}).roles;

// Derived, not guessed: cap height = 3 body lines, well = ink + one word space.
const INITIAL_FOR = (letter) => dropCap(letter, { bodyStyle: T.body, lines: 3, color: RUBRIC });
const QUOTE_STYLE = style(15, 9, { font: 'constantia', italic: true });

// ————— A SQUARE PAGE: 210 × 210 mm. The margin is enormous, and asymmetric:
// the text sits high and toward the spine, and the fore edge is a field of air
// into which the marginal notes are written, sideways, as a reader would.
const MM = (x) => x / 0.376;
const PAGE = { w: MM(210), h: MM(210) };
const MARGINS = { inner: MM(20), head: MM(22), outer: MM(62), tail: MM(34) };

const makeGrid = ({ side }) => grid({
  page: PAGE, margins: MARGINS,
  columns: 4, columnGutter: 12,
  line: 12, rows: 8, rowGutterLines: 1, side,
});

// Quotes are pulled out of the prose and re-anchored: they occupy fields just
// as pictures do, and the text flows around them.
const PROSE = ESSAY.filter((p) => !p.quote).map((p) => (p.initial ? { ...p, initial: INITIAL_FOR(p.text.trimStart()[0]) } : p));
const QUOTES = [
  { anchor: 'And the margin won.', text: ESSAY.find((p) => p.quote)?.quote },
  { anchor: 'Coleridge, who filled hundreds', text: ESSAY.filter((p) => p.quote)[1]?.quote },
];

const figures = [
  ...CAPTIONS.map((caption, i) => {
    const href = plate(PLATE_FILES[i]);
    const n = i + 1;
    return {
      id: `plate-${n}`, anchor: `(Plate ${n})`,
      sizes: n === 2 ? [{ cols: 4, rows: 5 }] : [{ cols: 2, rows: 3 }, { cols: 2, rows: 4 }, { cols: 4, rows: 4 }],
      fullPage: n === 2,          // the glossed page of law gets the whole leaf
      captionBg: n === 2 ? PAPER : undefined,
      aspect: aspect(href),
      aspectWeight: 3,
      href, caption, captionColor: GLOSS,
    };
  }),
  ...QUOTES.filter((q) => q.text).map((q, i) => ({
    id: `quote-${i + 1}`, anchor: q.anchor,
    sizes: [{ cols: 4, rows: 2 }, { cols: 4, rows: 3 }],
    quote: q.text, quoteStyle: QUOTE_STYLE, quoteColor: RUBRIC,
  })),
];

const { pages, report } = composeDocument({
  grid: makeGrid, styles: T, story: PROSE, figures,
  seed: 'margin-7',
  folio: { start: 2, placement: 'outer' },
  ink: INK,
  bodyAlign: 'justify',       // flush both sides, as a manuscript (MB p.80)
  textSpan: 2,
  harmony: { newSize: 1.3, sameBand: 1.0, sharedEdge: 0.4, stacked: 0.3, adrift: 0.9 },
  dispositions: { bands: [0, 2, 4], bandPull: 1.2, heroChance: 0.35, heroPull: 0.9 },
});

// ————— The marginalia: notes written sideways up the fore edge, in the vast
// outer margin the essay is about. Each page gets the note that belongs to it.
const NOTES = [
  'the scribe pricked the parchment first',
  'a commentary upon the commentary',
  'quidquid non agnoscit glossa',
  'hanc marginis exiguitas non caperet',
  'he never wrote it anywhere else',
  'the centre states; the margin thinks',
  'the stricter the centre, the wilder the edge',
  'parchment was a herd',
  'scraped again',
  'the margin is the first decision',
  'what runs off the frame?',
  'a picture, or a window',
];
function marginalia(page, i) {
  const g = page.grid;
  const note = NOTES[i % NOTES.length];
  const st = style(8, 4, { font: 'bahnschrift' });
  // the fore edge: outer margin on a recto, mirrored on a verso
  const foreX = page.side === 'left'
    ? MARGINS.outer * 0.42
    : g.page.w - MARGINS.outer * 0.58;
  return [{
    kind: 'text', text: note, style: st, color: GLOSS,
    rect: { x: foreX, y: g.typeArea.y + g.typeArea.h, w: g.typeArea.h, h: st.lineHeight },
    rotate: -90, rotateAbout: 'start',
  }];
}

// ————— Cover: the type area is a small island; the margin is the design.
const cg = makeGrid({ side: 'right' });
const cover = renderPage({
  grid: cg, background: PAPER,
  items: [
    { rect: cg.field(0, 0, 4, 2), kind: 'text', text: 'THE MARGIN', style: style(46, 8, { font: 'constantia', weight: 'bold' }), color: INK },
    { rect: cg.field(0, 2, 3, 2), kind: 'text', color: RUBRIC, style: style(11, 5, { font: 'constantia', italic: true }),
      text: 'On the part of the page that belongs to the reader: the gloss that swallowed the law, the theorem that was lost, the notebook that contradicts itself, and the emptiness that decides everything else.' },
    { rect: cg.field(0, 6, 2, 2), kind: 'text', color: GLOSS, style: T.caption, anchor: 'bottom',
      text: 'GEVIERT · square octavo · seed margin-7' },
    // the rubricator's mark, sideways in the fore edge
    { rect: { x: cg.page.w - MARGINS.outer * 0.5, y: cg.typeArea.y + cg.typeArea.h, w: cg.typeArea.h, h: 12 },
      kind: 'text', text: 'hanc marginis exiguitas non caperet', style: style(9, 3, { font: 'constantia', italic: true }),
      color: GLOSS, rotate: -90, rotateAbout: 'start' },
  ],
});

const colGrid = makeGrid({ side: (pages.length + 1) % 2 === 0 ? 'left' : 'right' });
const colophon = renderPage({
  grid: colGrid, background: PAPER,
  items: [
    { rect: colGrid.field(0, 0, 4, 1), kind: 'text', text: 'COLOPHON', style: T.display, color: RUBRIC },
    { rect: colGrid.field(0, 2, 4, 3), kind: 'text', style: T.caption, color: INK, align: 'justify', text:
      'A square book, 210 by 210 millimetres, set in Constantia, 10 on 12, justified, on a four-column grid of thirty-two fields. ' +
      'The margins are deliberately unequal and enormous: twenty millimetres at the spine, sixty-two at the fore edge, into which the ' +
      'marginal notes are written sideways, as a reader would write them. Initials sink three lines and are set in the rubricator’s red. ' +
      'Pull quotes occupy grid fields exactly as pictures do. One plate takes the whole leaf. Composed entirely by programme, seed “margin-7”; ' +
      'hyphenated with TeX’s own Liang patterns; no page was laid out by hand. Typeset by GEVIERT.' },
    { rect: colGrid.field(0, 5, 4, 3), kind: 'text', style: T.caption, color: GLOSS, text: CREDITS },
  ],
});

const bodySvgs = pages.map((p, i) => renderPage({
  grid: p.grid, background: PAPER,
  items: [...p.items, ...(p.plate ? [] : marginalia(p, i))],
}));
const svgs = [cover, ...bodySvgs, colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `margin-${String(i).padStart(2, '0')}.svg`), svg));

const shown = renderPage({ grid: pages[1].grid, items: pages[1].items, background: PAPER, showGrid: true, showBaselines: true });
writeFileSync(join(out, 'margin-grid-shown.svg'), shown);

const px = (x) => (x * 0.376).toFixed(1);
const html = `<!doctype html><meta charset="utf-8"><style>@page{size:${px(PAGE.w)}mm ${px(PAGE.h)}mm;margin:0}html,body{margin:0;background:#000}.pg{width:${px(PAGE.w)}mm;height:${px(PAGE.h)}mm;page-break-after:always}svg{display:block;width:${px(PAGE.w)}mm;height:${px(PAGE.h)}mm}</style>` +
  [...svgs, shown].map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_margin.html'), html);

const words = PROSE.map((p) => (typeof p === 'string' ? p : p.text)).join(' ').split(/\s+/).length;
console.log(`THE MARGIN · ${words} words · cover + ${pages.length} + colophon`);
console.log('fits:', report.fits, '| leftover:', report.leftoverWords);
console.log('figures:', report.figures.map((f) => `${f.id}:${f.placed ? 'p' + f.page : 'MISSING'}`).join(' '));
