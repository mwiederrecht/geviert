# Geviert

**A page is a constraint, not a canvas.**

[![a page composed by geviert](docs/hero.jpg)](https://geviert.melissawiederrecht.com)

## See it compose itself

**[geviert.melissawiederrecht.com](https://geviert.melissawiederrecht.com)** — a
real book, composed in your browser as the page loads. Reroll the seed, roll a
new grid, show the grid. The text is live: select it, copy it, search it. Every
baseline is measured, not computed, and lands within 0.013 px of the lattice.

*das Geviert* — the em quad, typography's square module, from the old German verb
*vieren*, "to make four." Pronounced geh-FEERT.

A permissive open-source library for parameterized graphic design on grid systems
in the Swiss tradition: Karl Gerstner (*Designing Programmes*, 1964) and Josef
Müller-Brockmann (*Grid Systems in Graphic Design*, 1981). Built from a full
reading of the sources (see `research/`); the canon is encoded as executable
rules and the test suite reproduces the books' own numbers.

**Gerstner's thesis is the API:** *instead of solutions for problems, programmes
for solutions.* You author constraints; the library enumerates every layout that
satisfies them; a seed picks one. Deterministic: same programme + same seed →
same layout, forever.

## The pieces

- **Units & paper** — Didot points, ciceros, mm; ISO 216 exact (MB pp.16-18)
- **Type area** (`typearea.js`) — margin canons (MB 1:1.5:2:3, golden 3:5:5:8),
  half-page-area construction, craft advisories (MB pp.39-56)
- **Modular grid** (`grid.js`) — the MB grid: field height = whole lines, gutters
  = whole empty lines, k·m+(k−1)·g = N division arithmetic; ships the three
  dimensioned A4 reference grids (8/20/32 fields, MB pp.73/77/88) as presets
- **Mobile grid** (`mobile.js`) — Gerstner's compound grid: one square area in
  line-units carrying simultaneous column divisions; `gerstnerNumber()` finds
  the minimal unit count for your divisions (58 for 1..6 at gutter 2)
- **Programme** (`programme.js`) — constraints DSL + exhaustive backtracking
  solver + seeded selection with taste scoring; `solutions()`, `layout(seed)`,
  `reroll(seed, {lock})`
- **SVG renderer** (`render/svg.js`) — grids, layouts, and mobile-grid figures
  drawn in the book's own conventions (red hairlines, grey blocks, the
  proportional diagonal)
- **Typography** (`type.js`) — styles, AFM metrics (Helvetica/Times), ragged
  line breaking, and `typeSystem()` enforcing MB's cross-size register: every
  style's line height must meet the shared module (24pt canon)
- **Typeset pages** (`render/page.js`) — text flowed into fields on the
  baseline lock (last line stands on the field bottom, MB p.58), images clipped
  to field rects (or deterministic placeholders), rules and blocks
- **Placement helpers** (`helpers.js`) — folio placement per MB pp.42-44/68,
  bottom-anchored captions (p.108), subtitle slots (p.106)
- **Mobile programmes** (`mobileProgramme.js`) — the solver over Gerstner's
  compound grid, with column division and row division chosen independently
  per item (2-division wide, 6-division deep) — cross-division layouts nobody
  else ships

## Quick taste

```js
import { presets, programme, field, align, below, whitespace, renderSVG } from 'geviert';

const p = programme({
  grid: presets.mb20(),                      // MB's dimensioned 20-field A4 grid
  content: {
    headline: { cols: [2, 4], rows: 1 },
    image:    { cols: [2, 3], rows: [2, 3] },
    body:     { cols: 1, rows: [2, 3] },
    caption:  { cols: 1, rows: 1 },
  },
  constraints: [
    field('headline').inBand('top', 1 / 5),
    below('image', 'headline'),
    align('caption', 'image').leftEdge(),
    below('caption', 'image'),
    whitespace().atLeast(0.15),
  ],
});

const layout = p.layout('edition-7');        // seed → layout, deterministic
const svg = renderSVG(layout);               // book-style drawing
const variants = p.solutions({ limit: 100 }); // or enumerate the space
const re = p.reroll('edition-8', { from: layout, lock: ['headline'] });
```

```js
import { mobileGrid, gerstnerNumber } from 'geviert';

gerstnerNumber([1, 2, 3, 4, 5, 6], 2);       // → 58. That's why Capital was 58 units.
const mg = mobileGrid({ unit: 10, units: 58 });
mg.field(4, 1, 0, 2, 3);                     // a field on the 4-column division
```

- **Morphological box** (`box.js`) — Gerstner's enumerable parameter space
  (KG pp.58-60), with his own typogram box shipped verbatim as
  `GERSTNER_TYPOGRAM`; `pick(seed)` chooses style chains the way `layout(seed)`
  chooses placements
- **Caption system** — `captionFit()`/`gutterCaption()` put captions IN the
  row gutter the grid was constructed to hold (MB p.63); `figure()` bundles
  picture + caption into one whole-line extent nothing can crowd
- **Real fonts** — `registerFont()` takes exact widths/metrics + optional
  embedded data URI; `tools/font-metrics.mjs` extracts everything from a
  TTF/OTF (via opentype.js)

## Running

```
npm test             # 41 canon tests — assertions cite book pages
npm run examples     # examples/out/: grids, KG p.61 figure, contact sheet,
                     # plate reproductions, 6 typeset editions, mobile poster
npm run build        # dist/geviert.js (+ .min) browser bundle
node tools/svg-to-pdf.mjs in.svg out.pdf   # print-ready PDF at true size
```

## Status

Working foundations, research phase docs in `research/` (reading notes for all
162 MB pages + the Gerstner excerpt, `foundations.md` spec, naming research).
Not yet published to npm. Sibling project: Qurtuba (Islamic geometric patterns).

License: MIT.
