// Typeset pages: plate reproductions (MB pp.74, 89), a programme-driven
// editorial series with text/images/captions, and a mobile-grid poster.
// Run: node examples/pages.mjs  →  examples/out/pages/

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  presets, grid, programme, field, align, below, whitespace,
  mobileGrid, mobileProgramme, mfield, mbelow, mwhitespace,
  style, typeSystem, renderPage, folio, gutterCaption,
} from '../src/index.js';

const out = join(dirname(fileURLToPath(import.meta.url)), 'out', 'pages');
mkdirSync(out, { recursive: true });
const save = (name, svg) => { writeFileSync(join(out, name), svg); console.log('  ' + name); };

// ————— The book's own type system (MB p.87): meets every 24pt —————
const T = typeSystem({
  module: 24,
  roles: {
    display: style(20, 4, { weight: 'semibold' }),  // 1 × 24
    title: style(12, 12, { weight: 'semibold' }),   // titles 12pt semi-bold
    body: style(9, 3),                              // 2 × 12 = 24
    caption: style(7, 1),                           // 3 × 8 = 24
  },
}).roles;

const COPY = {
  head: 'Programmes for solutions',
  lead: 'Instead of solutions for problems, programmes for solutions. The typographic grid is a proportional regulator for composition, tables, pictures. It is a formal programme to accommodate x unknown items. The difficulty is to find the balance, the maximum of conformity to a rule with the maximum of freedom, or the maximum of constants with the greatest possible variability.',
  body: 'The grid divides a two-dimensional plane into smaller fields. The fields correspond in depth to a specific number of lines of text, and the width of the fields is identical with the width of the columns. The vertical distance between the fields is one, two or more lines of text. All illustrations, photographs and statistics have the size of one, two, three or four grid fields. The fewer the differences in the size of the illustrations, the quieter the impression created by the design. With the grid, a designer finds solutions which are functional, logical, and also more aesthetically pleasing.',
  body2: 'Working with the grid system means submitting to laws of universal validity. The first line of the text in the grid field must fit flush against the top limit of the field, whereas the last line must stand on the bottom limit. There are no half lines in typography: every empty space between title and text, between text and captions, or between sections of text is the equivalent of one or more whole lines. Only in this way can one be certain that the lines of two or more columns are always in alignment.',
  cap1: 'Fig. 1 — Grid fields align with the lines set in the various type sizes.',
  cap2: 'Fig. 2 — The mobile grid: 58 units, divisions into 1 to 6 columns.',
};

// ————— Plate reproduction: MB p.89 (the book's own 32-field page) —————
{
  const g = presets.mb32();
  const img = g.field(2, 5, 2, 2); // right half, lower — the row gutter below carries the caption
  save('plate-mb89.svg', renderPage({
    grid: g, showGrid: true, showBaselines: true,
    items: [
      { at: [0, 0, 2, 2], kind: 'text', text: COPY.head, style: T.display },
      { at: [0, 2, 2, 6], kind: 'text', text: COPY.body, style: T.body },
      { at: [2, 0, 2, 5], kind: 'text', text: COPY.body2 + ' ' + COPY.lead, style: T.body },
      { rect: img, kind: 'image', seed: 'mb89' },
      gutterCaption(g, img, COPY.cap1, T.caption),
      folio(g, 89, { style: T.body }),
    ],
  }));
}

// ————— Plate reproduction: MB p.74 (8-field page) —————
{
  const g = presets.mb8();
  const img = g.field(1, 1, 1, 2);
  save('plate-mb74.svg', renderPage({
    grid: g, showGrid: true, showBaselines: false,
    items: [
      { at: [0, 0, 2, 1], kind: 'text', text: 'Grid systems in graphic design', style: T.display },
      { at: [0, 1, 1, 3], kind: 'text', text: COPY.lead + ' ' + COPY.body, style: T.body },
      { rect: img, kind: 'image', seed: 'mb74', tone: 'warm' },
      gutterCaption(g, img, COPY.cap2, T.caption),
      { at: [1, 3, 1, 1], kind: 'text', text: COPY.body2, style: T.body },
      folio(g, 74, { style: T.body, placement: 'left' }),
    ],
  }));
}

// ————— Programme-driven editorial series: one programme, six typeset seeds —————
{
  const g = presets.mb20();
  const p = programme({
    grid: g,
    content: {
      headline: { cols: [3, 4], rows: 1 },
      image: { cols: [2, 3], rows: [2, 3] },
      body: { cols: 2, rows: [2, 3] },
      sidebar: { cols: 1, rows: [1, 2] },
    },
    constraints: [
      field('headline').inBand('top', 1 / 5),
      below('image', 'headline'),
      below('body', 'headline'),
      align('body', 'headline').leftEdge(),
      // image stays clear of the last row so its caption has a gutter to live in
      field('image').inBand('top', 4 / 5),
      whitespace().atLeast(0.1),
    ],
  });

  const cells = [];
  for (let i = 1; i <= 6; i++) {
    const seed = 'edition-' + i;
    const L = p.layout(seed, { pool: 8000 });
    const items = [
      { rect: L.rects.headline, kind: 'text', text: COPY.head, style: T.display },
      { rect: L.rects.image, kind: 'image', seed },
      gutterCaption(g, L.rects.image, COPY.cap1, T.caption),
      { rect: L.rects.body, kind: 'text', text: COPY.body, style: T.body },
      { rect: L.rects.sidebar, kind: 'text', text: COPY.body2, style: T.caption },
      folio(g, i, { style: T.body }),
    ];
    const name = `edition-${i}.svg`;
    save(name, renderPage({ grid: g, items, showGrid: false }));
    save(`edition-${i}-grid.svg`, renderPage({ grid: g, items, showGrid: true, showBaselines: true }));
    cells.push({ seed, name, score: L.score.toFixed(2) });
  }

  const html = `<!doctype html>
<meta charset="utf-8">
<title>geviert — typeset editions</title>
<style>
  body { font-family: Helvetica, Arial, sans-serif; background: #f2f2f0; margin: 2rem; }
  h1 { font-size: 1rem; letter-spacing: 0.06em; }
  p.k { font-size: 0.75rem; color: #555; max-width: 60ch; }
  .sheet { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.4rem; }
  figure { margin: 0; background: white; padding: 0.7rem; box-shadow: 0 1px 3px rgba(0,0,0,0.15); }
  img { width: 100%; height: auto; display: block; }
  figcaption { font-size: 0.7rem; color: #444; margin-top: 0.4rem; display: flex; justify-content: space-between; }
  a { color: #c8102e; }
</style>
<h1>GEVIERT — one programme, six typeset editions (MB 20-field grid)</h1>
<p class="k">Same constraints, different seeds. Each edition links its grid-overlay twin.
Type system: display 20/4, body 9/3, captions 7/1 — every style meets on the 24-point module.</p>
<div class="sheet">
${cells.map((c) => `  <figure><img src="${c.name}" alt="${c.seed}"><figcaption><span>${c.seed} · <a href="edition-${c.seed.split('-')[1]}-grid.svg">grid</a></span><span>score ${c.score}</span></figcaption></figure>`).join('\n')}
</div>
`;
  writeFileSync(join(out, 'editions.html'), html);
  console.log('  editions.html');
}

// ————— Mobile-grid poster: divisions working simultaneously —————
{
  const unit = 14;
  const margin = 4 * unit;
  const mg = mobileGrid({ unit, units: 58, gutter: 2, divisions: [1, 2, 3, 4, 6], origin: { x: margin, y: margin } });
  const page = { w: mg.size.w + margin * 2, h: mg.size.h + margin * 2 };

  const P = typeSystem({
    module: unit * 3, // 42pt module on the 14pt unit
    roles: {
      poster: style(34, 8, { weight: 'bold' }),  // 1 × 42
      standfirst: style(11, 3),                  // 3 × 14 = 42
      small: style(11, 3),
    },
  }).roles;

  const mp = mobileProgramme({
    grid: mg,
    content: {
      // The compound move: column division and row division independent.
      title: { divisions: [1, 2], cols: 1, rowDivisions: [6], rows: 1 },
      image: { divisions: [3], cols: [2, 3], rowDivisions: [3], rows: 1 },
      text: { divisions: [6], cols: [2, 4], rowDivisions: [6], rows: [1, 2] },
      note: { divisions: [6], cols: 2, rowDivisions: [6], rows: 1 },
    },
    constraints: [
      mfield('title').inBand('top', 0.3),
      mbelow('image', 'title'),
      mbelow('text', 'image'),
      mfield('note').inBand('bottom', 0.25),
      mwhitespace().atLeast(0.25),
    ],
  });

  const L = mp.layout('poster-1', { pool: 6000 });
  save('poster-mobile.svg', renderPage({
    page,
    items: [
      { rect: L.rects.title, kind: 'text', text: 'the mobile grid', style: P.poster },
      { rect: L.rects.image, kind: 'image', seed: 'poster' },
      { rect: L.rects.text, kind: 'text', text: COPY.lead, style: P.standfirst },
      { rect: L.rects.note, kind: 'text', text: '58 units · divisions 1 2 3 4 6 · gutter 2 · geviert', style: P.small, anchor: 'bottom' },
    ],
  }));
  // and its skeleton with the divisions showing
  const { renderSVG } = await import('../src/index.js');
  save('poster-mobile-skeleton.svg', renderSVG(mg, { divisions: [2, 3, 6], scale: 1 }));
}

console.log('done');
