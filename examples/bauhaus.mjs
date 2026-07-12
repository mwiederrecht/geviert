// BAUHAUS — the bilingual book, after the construction of the book this
// library is built from: Müller-Brockmann's Grid Systems runs German and
// English in parallel columns on the same page. So: two composeDocument runs
// per chapter, one on a grid occupying the LEFT half of the sheet (German),
// one on the RIGHT half (English), merged leaf by leaf. Chapters open fresh
// leaves on both sides, so the two languages resynchronise six times and
// their different lengths never drift more than a chapter apart.
//
// Run: node examples/bauhaus.mjs → examples/out/bauhaus/ (SVGs + _bauhaus.html)

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeDocument, grid, style, typeSystem, renderPage, folio } from '../src/index.js';
import { CHAPTERS, META } from './bauhaus/bauhaus-text.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'bauhaus');
mkdirSync(out, { recursive: true });

const PAPER = '#f7f5ef', INK = '#141416', RED = '#d0301f', QUIET = '#8d8a81';
const plate = (f) => {
  const ext = f.endsWith('.png') ? 'png' : 'jpeg';
  return `data:image/${ext};base64,` + readFileSync(join(here, 'bauhaus', 'plates', f)).toString('base64');
};

// One register for both languages: that is the whole point of the exercise.
const T = typeSystem({ module: 12, roles: {
  body: style(9, 3, { font: 'helvetica' }),
  chapter: style(16, 8, { font: 'helvetica', weight: 'bold' }),
  head: style(9, 3, { font: 'helvetica', weight: 'bold' }),
  caption: style(7, 5, { font: 'helvetica' }),
} }).roles;

// The sheet is one A4; each language owns half of it. The two half-grids
// share the register, the row lattice, and the head/tail margins; only the
// horizontal berth differs. side is pinned so the halves never mirror.
const A4 = { w: 595.28, h: 841.89 };
const EDGE = 46, GAP = 14, HALF = (A4.w - 2 * EDGE - GAP) / 2;
const half = (which) => grid({
  page: A4,
  margins: which === 'de'
    ? { inner: EDGE, head: 50, outer: EDGE + GAP + HALF, tail: 84 }
    : { inner: EDGE + GAP + HALF, head: 50, outer: EDGE, tail: 84 },
  columns: 1, columnGutter: 12, line: T.body.lineHeight, rows: 8, rowGutterLines: 1, side: 'right',
});
const G_DE = half('de'), G_EN = half('en');

// Plates: German side carries Tafel 1 and 3, the English side Plate 2, and
// Kandinsky takes a whole leaf between chapters 2 and 3. No picture is cropped.
const FIGS = {
  de: {
    0: [{ id: 'signet', anchor: '(Tafel 1)', href: plate('signet.png'), aspect: 1280 / 1209,
      sizes: [{ cols: 1, rows: 3 }, { cols: 1, rows: 2 }],
      caption: 'tafel 1. oskar schlemmer, signet des bauhauses, 1922. ein profil aus rechtecken, in den kreis gestellt.' }],
    3: [{ id: 'moholy', anchor: '(Tafel 3)', href: plate('moholy-fotogramm.jpg'), aspect: 1600 / 2098, border: true,
      sizes: [{ cols: 1, rows: 4 }, { cols: 1, rows: 3 }],
      caption: 'tafel 3. lászló moholy-nagy, fotogramm, 1926. metropolitan museum. licht, unmittelbar auf der fläche organisiert.' }],
  },
  en: {
    1: [{ id: 'klee', anchor: '(Plate 2)', href: plate('klee-senecio.jpg'), aspect: 631 / 698, border: true,
      sizes: [{ cols: 1, rows: 3 }, { cols: 1, rows: 2 }],
      caption: 'plate 2. paul klee, senecio, 1922. kunstmuseum basel. a head resolved into fields.' }],
  },
};

// ── compose each chapter twice, pad, merge ──
const merged = [];
for (let i = 0; i < CHAPTERS.length; i++) {
  const side = (lang, g) => composeDocument({
    grid: () => g, styles: T, story: CHAPTERS[i][lang], figures: FIGS[lang][i] ?? [],
    seed: `bauhaus-1-${lang}-${i}`, folio: false, ink: INK,
    bodyAlign: 'justify', paragraphDevice: 'indent', textSpan: 1,
  }).pages;
  const de = side('de', G_DE), en = side('en', G_EN);
  const n = Math.max(de.length, en.length);
  for (let k = 0; k < n; k++) {
    merged.push({ grid: G_DE, side: 'right',
      items: [...(de[k]?.items ?? []), ...(en[k]?.items ?? [])] });
  }
  // Kandinsky's leaf after the preliminary course, full width, uncropped
  if (i === 1) {
    const ta = { x: EDGE, w: A4.w - 2 * EDGE };
    const w = ta.w, h = w / (1600 / 1166);
    const y = G_DE.field(0, 1, 1, 1).y;
    merged.push({ grid: G_DE, side: 'right', plateLeaf: true, items: [
      { kind: 'image', rect: { x: ta.x, y, w, h }, href: plate('kandinsky-comp8.jpg') },
      { kind: 'frame', rect: { x: ta.x, y, w, h }, width: 0.75, color: INK },
      { kind: 'text', rect: { x: ta.x, y: y + h + 10, w: HALF, h: 48 }, style: T.caption, color: INK,
        text: 'tafel 2a. wassily kandinsky, komposition 8, 1923, guggenheim museum. gemalt im ersten dessauer jahr der formenlehre.' },
      { kind: 'text', rect: { x: EDGE + HALF + GAP, y: y + h + 10, w: HALF, h: 48 }, style: T.caption, color: INK,
        text: 'plate 2a. wassily kandinsky, composition 8, 1923, guggenheim museum. painted in the first year of the grammar of form.' },
    ] });
  }
}

// ── folios across the merged book (title leaf unnumbered, text starts at 2) ──
merged.forEach((p, k) => {
  p.items.push(folio(G_EN, k + 2, { placement: 'outer', style: T.body, side: 'right' }));
});

// ── title leaf ──
const ta = G_DE.typeArea;
merged.unshift({ grid: G_DE, side: 'right', items: [
  { kind: 'rule', rect: { x: ta.x, y: G_DE.field(0, 1, 1, 1).y, w: A4.w - 2 * EDGE, h: 0 }, width: 2, color: RED },
  { kind: 'text', rect: { x: ta.x, y: G_DE.field(0, 1, 1, 1).y + 18, w: A4.w - 2 * EDGE, h: 90 },
    text: META.title, style: style(64, 14, { font: 'helvetica', weight: 'bold' }), color: INK },
  { kind: 'text', rect: { x: ta.x, y: G_DE.field(0, 3, 1, 1).y, w: HALF, h: 40 },
    text: META.subtitleDe, style: T.body, color: INK },
  { kind: 'text', rect: { x: EDGE + HALF + GAP, y: G_DE.field(0, 3, 1, 1).y, w: HALF, h: 40 },
    text: META.subtitleEn, style: T.body, color: INK },
  { kind: 'text', rect: { x: ta.x, y: G_DE.field(0, 7, 1, 1).y, w: HALF, h: 20 },
    text: 'geviert', style: T.caption, color: RED },
] });

// ── colophon leaf ──
merged.push({ grid: G_DE, side: 'right', items: [
  { kind: 'text', rect: { x: EDGE, y: G_DE.field(0, 4, 1, 1).y, w: HALF, h: 260 },
    text: META.colophonDe, style: T.caption, color: QUIET },
  { kind: 'text', rect: { x: EDGE + HALF + GAP, y: G_DE.field(0, 4, 1, 1).y, w: HALF, h: 260 },
    text: META.colophonEn, style: T.caption, color: QUIET },
] });

// ── render ──
const svgs = merged.map((p) => renderPage({ grid: p.grid, items: p.items, background: PAPER }));
svgs.forEach((svg, i) => writeFileSync(join(out, `bauhaus-${String(i).padStart(2, '0')}.svg`), svg));
const html = '<!doctype html><meta charset="utf-8"><style>@page{size:210mm 297mm;margin:0}html,body{margin:0}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}</style>' +
  svgs.map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_bauhaus.html'), html);
console.log(`examples/out/bauhaus: ${svgs.length} pages`);
