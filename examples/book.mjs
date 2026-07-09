// THE BOOK: her Dutch florals, composed by geviert in one composeDocument call.
// Dark ground (the plates are painted on black — the page joins them), cream
// Georgia with real extracted metrics, gold accents, mirrored margins, outer
// folios. Run: node examples/book.mjs → examples/out/book/

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../examples/fonts/georgia.js';
import {
  composeDocument, grid, style, typeSystem, renderPage,
} from '../src/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out', 'book');
mkdirSync(out, { recursive: true });

const BG = '#100f0d';       // near-black, warmer than the plates' pure black
const INK = '#e9e3d2';      // cream
const GOLD = '#c8a24b';     // old gold

const plate = (n) => 'data:image/jpeg;base64,' +
  readFileSync(join(out, 'plates', `plate-${String(n).padStart(2, '0')}.jpg`)).toString('base64');

// ————— type system: Georgia on a 26pt module (2×13 body, 1×26 display) —————
const T = typeSystem({
  module: 26,
  roles: {
    display: style(22, 4, { font: 'georgia', weight: 'bold' }), // 26
    body: style(10, 3, { font: 'georgia' }),                    // 13
    caption: style(8, 5, { font: 'georgia', italic: true }),    // 13 — registers 1:1
  },
}).roles;

// ————— the story (anchors "(Plate N)" carry the figures) —————
const story = [
  'The flowers in this book do not exist. Neither did the flowers in the bouquets of the Dutch Golden Age. When Ambrosius Bosschaert arranged tulips beside roses beside fritillaries in a single vase, he painted an impossibility: those blooms never open in the same month, and no table in Middelburg ever held them together. The bouquet was assembled in the studio, flower by flower, from studies made in different seasons — a composite of attentions, not a record of an afternoon. The painting of flowers was, from the beginning, a generative practice (Plate 1).',
  'The tradition kept its conventions close. The ground is black or near-black, so that each petal carries its own light. The light itself is patient and comes from the left. Every head is rendered at the peak of its particular bloom, even though the peak of one is the decay of another. Rachel Ruysch, who painted into her eighties, would hold a finished spray of blossom in suspension against the dark for weeks of working time; Jan van Huysum guarded his methods so jealously that he let no visitor into the studio while the dew drops dried (Plate 2).',
  'A tulip in 1637 could cost more than a canal house, and the paintings knew it. The striped and feathered petals that commanded those prices — the breaks, the flames — were the work of a virus nobody had named. The most valuable patterns were symptoms. It is hard to imagine a better parable for generative art: the collectors paid for the algorithm gone wrong, for the rare seed, for the output that could not be commanded twice (Plate 3).',
  'The eighty flower heads gathered here were painted in that tradition by a different kind of studio. Each was grown from a text prompt asking for a single head in the Dutch floral manner, isolated on black, and each came out carrying the conventions honestly: the leftward light, the black ground, the bloom at its peak (Plate 4). They were never meant to hang alone. Like Bosschaert’s studies, they are stock for future bouquets — building blocks for composited works, for grids and waves and mandalas and kaleidoscopes not yet made (Plate 5).',
  'Every head in the library has been taken further. The stems were removed and the grounds flattened to true black, so that each flower floats free and can be placed against anything (Plate 6). For every open bloom, a closed bud was regenerated in the same palette and the same light — a beginning invented for an ending that already existed (Plate 7). Between bud and bloom, motion was interpolated: each flower in the library opens, on a transparent ground, in a loop that can be composed like a note of music (Plate 8).',
  'What the seventeenth century did with pigment and patience — hold every flower at its best hour forever — the library does with video. But the deeper kinship is in the method. The Dutch painters kept books of studies and assembled impossible bouquets from them on demand. A library of eighty blooming heads is exactly such a book of studies, waiting for its arrangements (Plate 9). The arrangements will be many, because the parts were made to recombine: the same rose can anchor a mandala, drift in a wave, or multiply into a kaleidoscope without being repainted (Plate 10).',
  'The pages of this book were not laid out by hand. A grid was chosen, a type system, a handful of permitted plate sizes; the text was written with its plates anchored in place, and a programme composed every page — placing each flower as near its mention as the fields allow, flowing the text around it column by column, mirroring the margins page by page, counting the folios. Instead of solutions for problems, programmes for solutions (Plate 11).',
  'It is right that it should end with a single head against the dark, the way the tradition began: one flower, one light, one long attention. The rest — the bouquets, the seasons that never met, the arrangements still to come — is composition (Plate 12).',
].join(' ');

// ————— figure size vocabulary: few graded sizes (MB p.11) —————
const SIZES = { s: { cols: 1, rows: 2 }, m: { cols: 1, rows: 3 }, l: { cols: 2, rows: 3 } };
const CAPS = [
  'Plate 1 — The impossible bouquet begins with one head.',
  'Plate 2 — Patient light, from the left, against the dark.',
  'Plate 3 — The break in the petal: the algorithm gone wrong.',
  'Plate 4 — A prompt in the Dutch floral manner.',
  'Plate 5 — Stock for bouquets not yet made.',
  'Plate 6 — Stem removed, ground flattened to true black.',
  'Plate 7 — A bud invented for a bloom that already existed.',
  'Plate 8 — Between bud and bloom, motion.',
  'Plate 9 — A book of studies, waiting for arrangements.',
  'Plate 10 — Made to recombine.',
  'Plate 11 — Programmes for solutions.',
  'Plate 12 — One flower, one light, one long attention.',
];
const GRADE = ['l', 's', 'm', 's', 'm', 'l', 's', 'm', 's', 'm', 'l', 'm'];
const figures = CAPS.map((caption, i) => ({
  id: `plate-${i + 1}`,
  anchor: `(Plate ${i + 1})`,
  ...SIZES[GRADE[i]],
  href: plate(i + 1),
  caption,
}));

// ————— the grid: 2 columns × 6 field rows, mirrored margins —————
const MARGINS = { inner: 34, head: 48, outer: 64, tail: 88 };
const makeGrid = ({ side }) => grid({
  page: 'A4',
  margins: MARGINS,
  columns: 2, columnGutter: 18,
  line: 13, rows: 6, rowGutterLines: 1,
  side,
});

const { pages, report } = composeDocument({
  grid: makeGrid,
  styles: T,
  story,
  figures,
  seed: 'stilleven-1',
  folio: { start: 2, placement: 'outer' }, // content starts on page 2 (verso of the cover leaf)
  ink: INK,
});

// ————— cover: same grid discipline, one plate, the title hung on a field line —————
const coverGrid = makeGrid({ side: 'right' });
const titleField = coverGrid.field(0, 4, 2, 1);
const cover = renderPage({
  grid: coverGrid,
  background: BG,
  items: [
    { rect: { x: 0, y: 0, w: coverGrid.page.w, h: coverGrid.page.h }, kind: 'image', href: plate(1) },
    { rect: titleField, kind: 'text', text: 'STILLEVEN', style: style(44, 8, { font: 'georgia', weight: 'bold' }), color: INK },
    { rect: coverGrid.field(0, 5, 2, 1), kind: 'text', text: 'Eighty flower heads in the Dutch manner · a library and its book', style: T.caption, color: GOLD },
  ],
});

// ————— colophon —————
const colGrid = makeGrid({ side: pages.length % 2 === 0 ? 'right' : 'left' });
const colophon = renderPage({
  grid: colGrid,
  background: BG,
  items: [
    { rect: colGrid.field(0, 4, 2, 2), kind: 'text', style: T.caption, color: GOLD, text:
      'Set in Georgia, 10 on 13, on a two-column grid of twelve fields with mirrored margins, ' +
      'composed entirely by programme: figures placed by their anchors, text flowed by whole lines, ' +
      'folios on the fore edge. Typeset by GEVIERT — das Geviert, the em quad — seed “stilleven-1”. ' +
      'Flowers from the studio library of Melissa Wiederrecht, 2026.' },
  ],
});

// ————— write pages + assemble the PDF-ready HTML —————
const svgs = [cover, ...pages.map((p) => renderPage({ grid: p.grid, items: p.items, background: BG })), colophon];
svgs.forEach((svg, i) => writeFileSync(join(out, `book-${String(i).padStart(2, '0')}.svg`), svg));
const html = '<!doctype html><meta charset="utf-8"><style>@page{size:210mm 297mm;margin:0}html,body{margin:0;background:#000}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}</style>' +
  svgs.map((s) => `<div class="pg">${s}</div>`).join('');
writeFileSync(join(out, '_book.html'), html);

console.log(`pages: cover + ${pages.length} + colophon`);
console.log(JSON.stringify(report.figures.map((f) => `${f.id}: p${f.page} (anchor p${f.anchorPage}, drift ${f.drift})`), null, 1));
console.log('fits:', report.fits, '| leftover words:', report.leftoverWords);
