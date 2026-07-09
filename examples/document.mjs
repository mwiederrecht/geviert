// The document layer demo: ONE call — story + anchored figures + grid + type
// system + seed → finished pages. Run: node examples/document.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeDocument, presets, style, typeSystem, renderPage } from '../src/index.js';

const out = join(dirname(fileURLToPath(import.meta.url)), 'out', 'document');
mkdirSync(out, { recursive: true });

const T = typeSystem({
  module: 24,
  roles: { display: style(20, 4, { weight: 'semibold' }), body: style(9, 3), caption: style(7, 1) },
}).roles;

const P1 = 'The grid divides a two-dimensional plane into smaller fields. The fields correspond in depth to a specific number of lines of text, and the width of the fields is identical with the width of the columns. The vertical distance between the fields is one, two or more lines of text. All illustrations, photographs and statistics have the size of one, two, three or four grid fields, as Fig. 1 makes plain. The fewer the differences in the size of the illustrations, the quieter the impression created by the design. ';
const P2 = 'Working with the grid system means submitting to laws of universal validity. The first line of the text in the grid field must fit flush against the top limit of the field, whereas the last line must stand on the bottom limit. There are no half lines in typography: every empty space between title and text, between text and captions, or between sections of text is the equivalent of one or more whole lines. Only in this way can one be certain that the lines of two or more columns are always in alignment. ';
const P3 = 'The typographic grid is a proportional regulator for composition, tables, pictures. It is a formal programme to accommodate x unknown items. The difficulty is to find the balance, the maximum of conformity to a rule with the maximum of freedom, or the maximum of constants with the greatest possible variability. Gerstner’s mobile grid, reproduced in Fig. 2, divides the same square of fifty-eight units simultaneously into one, two, three, four, five and six columns, with two units always standing between them. ';
const P4 = 'To describe the problem is part of the solution. This implies: not to make creative decisions as prompted by feeling but by intellectual criteria. The more exact and complete these criteria are, the more creative the work becomes. The creative process is to be reduced to an act of selection, and the morphological box shown in Fig. 3 contains thousands of solutions arrived at by the blind concatenation of components. ';
const P5 = 'A suitable grid makes it easier to construct the argument objectively, to construct text and illustrative material systematically and logically, and to organize text and illustrations in a compact arrangement with its own rhythm. The last plate, Fig. 4, shows the compound case: two grids sharing one page, each element aligned to its own division while the whole remains in register. ';

const story = P1 + P2 + P3 + P1 + P4 + P2 + P5 + P3 + P1 + P2;

const { pages, report } = composeDocument({
  grid: () => presets.mb32(),
  styles: T,
  title: 'Programmes for solutions',
  story,
  figures: [
    { id: 'fig-1', anchor: 'Fig. 1 makes plain', cols: 2, rows: 2, caption: 'Fig. 1 — Picture sizes are graded in whole grid fields.' },
    { id: 'fig-2', anchor: 'reproduced in Fig. 2', cols: 2, rows: 3, caption: 'Fig. 2 — The mobile grid: 58 units, divisions 1–6.' },
    { id: 'fig-3', anchor: 'shown in Fig. 3', cols: 2, rows: 2, caption: 'Fig. 3 — The morphological box of the typogram.' },
    { id: 'fig-4', anchor: 'Fig. 4, shows the compound', cols: 4, rows: 2, caption: 'Fig. 4 — Two grids, one page, one register.' },
  ],
  seed: 'document-demo-1',
});

pages.forEach((p) => {
  writeFileSync(join(out, `page-${p.number}.svg`), renderPage({ grid: p.grid, items: p.items }));
  writeFileSync(join(out, `page-${p.number}-grid.svg`), renderPage({ grid: p.grid, items: p.items, showGrid: true, showBaselines: true }));
  console.log(`page ${p.number}`);
});
console.log(JSON.stringify(report, null, 2));
