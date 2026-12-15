# Changelog

All notable changes to Geviert. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project will
follow [Semantic Versioning](https://semver.org/) from its first release.

Rules cite their page: **MB** is Müller-Brockmann, *Grid Systems in Graphic
Design* (1981); **KG** is Gerstner, *Designing Programmes* (1964).

## [Unreleased]

All additions are opt-in; with the defaults, `composeDocument` lays out
exactly as before (tested), except for the fixes under "Fixed" below.

### Added

- `galleryCenterLast` (with `galleryUnits`): a short last row of a group (two pictures under a row of three) stands centred on the column lines instead of flush left beside an empty cell. Off by default.
- `galleryEvenRows` (with `galleryUnits`): a row of pictures of different shapes stands at one height, each as wide as its shape, the row across the full width of the group (no picture wider than its pixels allow). Off by default.
- **The hanging column** (all opt-in, for modular grids whose spare grid
  columns stand beside the text):
  - `marginSide: 'left' | 'right'` keeps the margin column on one side of
    every page (default `'outer'`, mirrored at the spine as before);
  - a paragraph with `hang: true` (a head) leaves the flow and stands in the
    margin column level with the first line of the paragraph after it, which
    keeps `hangKeep` lines (default 3) in its first column; a run of heads
    hangs together; without a margin column it is an inline head;
  - `side: [{ text, role }]` on a paragraph sets pull quotes (or anything)
    in the margin column level with its first line, `sideEnd` (notes) level
    with its last line, where the reference mark is; side items never overprint (a
    later one drops below by a line); `report.sideMoved` lists the ones that
    could not stand level, `report.sideClashes` the ones that could not
    stand clear;
  - `reserve: [{ page, c, r, w, h }]` keeps fields free of text and pictures
    (a title box set by the caller); side items keep clear of it too.
- **Paragraph controls** in `flowParagraphs`: `breakColumn` (opens the next
  box), `keepTogether` (never split unless longer than a box), `keepFirst: n`
  (the first box a paragraph enters holds at least n of its lines);
  keep-with-next now honours the next paragraph's `keepFirst`.
- **Hand placement**: a figure with `page: n` comes due on page n of the
  document (or when the text ends); `plate: true` gives a figure a page of its
  own, as large as the type area holds it, caption under it (never on a page
  with reserved fields).
- **`galleryUnits: true`**: galleries in whole grid units: each picture of a
  row the same whole number of columns wide, its own height, its caption
  under it; `perRow` on the figure fixes the count; a figure-level `caption`
  stands under the whole group. A picture whose pixels cannot fill its cell
  stands at its own size, centred and framed.
- **`platesFullWidth: true`**: on a page with no text left, a picture may
  span the whole type area, margin column included.
- **`textBlock`** on a figure: a block of set text (a pull quote across the
  columns) placed exactly as a picture of its size.
- **`figureFit: 'width'`** in `composeDocument`: a picture is always as wide
  as the text columns it spans (MB p.63: "the width of the pictures must match
  that of the columns of text"), its height follows from its proportions, and
  it takes the fewest whole field rows that hold it, caption included. Text is
  laid in whole-line runs between the real extents of the pictures, so it
  flows up into the lines a picture leaves free and every column under a
  spanning picture starts on the same line. A picture too tall for any legal
  width falls back to the field model and is reported (`exception: 'tall'`).
- **`maxWidth`** on a figure (pt): the widest it may be printed (its pixels'
  limit). In the width model such a picture takes the narrowest measure and
  stands centred in it, hairline-framed (`smallFrame: false` to omit), its
  caption across the measure; reported as `exception: 'small'`.
- **Galleries**: a figure with `gallery: [{ aspect, href, caption?, alt? }]`
  is set as justified rows across its measure: one height per row, rows
  exactly as wide as the measure, one gutter (`galleryGutter`, default the
  column gutter), nothing cropped or stretched. The row breaks are chosen like
  a paragraph's line breaks, by least total badness.
- **`justifiedRows(aspects, width, opts)`**, the gallery layout, exported.
- **`minTextRun`** / **`runPenalty`**: the page search pays `runPenalty` for
  each run of text shorter than `minTextRun` lines between two interruptions,
  and a run still shorter is left empty rather than set as a scrap.
- **`captionLines`**: the most lines of an under-caption in the width model
  (default 3, the field model's limit).
- The report's figures carry `fit`, `exception` and a gallery's `rows`.
- **`galleryMinWidth`** (default 0.42): no picture in a gallery row narrower
  than that share of the measure, so a gallery never becomes thumbnails.
- **`galleryRaggedLast`** / justifiedRows `raggedLast`: a short last row keeps
  the height of the row above and starts at the left (three squares are two
  and one, all one size); text runs on beside it, since a gallery takes from
  each column only as deep as its pictures there.
- In the width model a picture with no room left on a page waits for the next
  page, whole; it is never squeezed to a partial width.
- **`keepOrder`** (default false): pictures appear in the order of the text;
  once one waits for a later page, every later picture waits too; and on a
  page no later picture stands above an earlier one, nor to its left beside it.
  Every picture left off a page costs the same, so a page holds as many as
  fit; once the text is all set, the pictures left pack from the head of the
  page in reading order, narrowest width first.
- Height-fitting a tall picture is offered only when no legal width holds it.
- Tests: the width model, galleries, keepOrder and caption attachment also on
  an 8 x 8 modular grid with a hanging column (textSpan 3), with and without
  margin captions.
- In the width model a picture too tall for the type area at every legal width
  stands as tall as the page allows, whole, centred and framed (reported as
  `exception: tall`), instead of falling back to the field model, where its
  caption could overprint the next picture.
- justifiedRows `raggedLast` only shortens a last row that follows a full one;
  a gallery of a single row still fills the measure.
- `cleanBreaks: { lines, minRun }`: a text box that a picture interrupts
  mid-column stops at the last sentence end in its last `lines` lines (never
  below `minRun`), and the paragraph goes on under the picture. Exported
  `sentenceEnds(line)` and `rejoin(lines, source)`.
- `plateSnap` (with `plateStart`): plates and page-high pictures are a whole
  number of grid columns wide, their sides on column lines.
- `bandOrder`: a picture across every text column cuts the page into bands;
  the text reads across the columns above it, then across the columns below.
- Side items may ask for no hyphenation (`hyphenate: false`); the report
  lists `sideFar`, side items beside a box away from the margin column.

### Fixed (these change the default layout)

- The optimal line breaker let the last line of a paragraph, and any line of
  ragged text, fit only by shrinking its spaces; those lines are set at natural
  spacing, so they ran past the measure. They must now fit as set.
- A lone end mark (■) never starts a line, in both breakers.
- Margin notes read in number order down the page. A note with no room under
  the one before stands at the foot (above any head there) and the earlier
  notes are lifted; notes no longer overprint each other or a head.
- Text moving on to a box of another width is rejoined from the paragraph's
  own text before it is broken again (it printed "exam- ple").

## [0.1.0] - 2026-07-13

The first published release. Everything below shipped in the run-up; the
library is pre-1.0 and the API may still move while the version starts with
a zero. Highlights of the release itself:

- **`programmes`** - named presets (`book`, `essay`, `booklet`): a complete
  commission (legal grid, registered type system, setting) spreadable into
  `composeDocument`, so the shortest path to a good page is one line.
- **Book furniture**: running heads (`runningHead`), footnotes (`notes` on a
  paragraph, set at the foot of the column, never split across pages, refused
  with the arithmetic when they cannot stand), generated contents
  (`report.contents` + `contentsLeaf()`), and cross-references (`{page:id}`
  tokens resolved by recomposition until stable).
- **The no-crop law**: a placed picture keeps its declared aspect inside its
  fields; cropping is opt-in (`fit: 'cover'`); bleeds keep their crop.
- **Right-to-left setting** (`direction: 'rtl'`), measured shaped in a
  browser; measuring joining scripts from width tables throws a teaching
  error instead of composing wrong widths.
- **The manual**: a ~57-page book the library composes about itself, live on
  the site, on a sqrt2 lattice in which every square span of fields has the
  proportion of the paper - with 14 self-generated demonstrations, 6
  commissions printed source-beside-result, its errors quoted, the canon
  with page numbers, and every option accounted for.
- Ten books on the shelf proving the features, including a bilingual
  German/English volume and an Arabic essay.

## [Unreleased]

### The front door (release-readiness pass)

- **`registerFontFile()`** (`geviert/font-file`, optional peer `opentype.js`):
  any TTF/OTF/WOFF becomes a measurable font in one call — path, URL, or
  ArrayBuffer; `embed: true` carries the face into SVG output as a data URI.
  Replaces the offline metrics ritual. PANOSE decides the CSS fallback.
- **TypeScript types** for the whole public surface (`types/index.d.ts`),
  verified against a consumer snippet under `--strict`.
- **Errors teach.** A style that breaks the register is refused WITH the
  nearest legal settings for that size named in the message.
- **Taste constants became named options** with cited defaults:
  `justify: { shrink, stretch }` (elastic limits, both renderers),
  `captionAir`, `titleRule: { offset, width }`, `quoteFit: { ceiling, leading }`,
  `indentWidth` — all on `composeDocument`.
- **The honest number:** 280-page benchmark with 379 figures, justified
  Knuth–Plass, indent device: 9.6 s (~34 ms/page). `tools/bench-book.mjs`.
- Charts (MB p.14), the centred-axis role setting (p.79), and the paragraph
  indent device (p.34) — see AGAINST TABLES.

### The kernel

- **Units and paper.** Didot points, ciceros, millimetres; ISO 216 exactly
  (MB pp.16–18).
- **Type area.** Margin canons (MB's 1:1.5:2:3, the golden 3:5:5:8),
  half-page-area construction (MB pp.39–56).
- **Modular grid.** Field height is a whole number of text lines; gutters are
  whole empty lines; `k·m+(k−1)·g = N` division arithmetic. Ships MB's three
  dimensioned A4 reference grids (8-field p.73, 20-field p.77, 32-field p.88)
  as presets, and the test suite reproduces their printed numbers.
- **Mobile grid.** Gerstner's compound grid: one square area in line-units
  carrying several simultaneous column divisions. `gerstnerNumber()` proves 58
  is the least such area for divisions 1–6 at gutter 2 (KG pp.58–61).
- **Programme.** A constraints DSL, an exhaustive backtracking solver, seeded
  selection with taste scoring: `solutions()`, `layout(seed)`, `reroll()`.
  The morphological box (KG p.59) as an enumerable parameter space.

### Typography

- **Type system.** `typeSystem()` enforces MB's cross-size register: every
  style's line height must meet a shared module (MB pp.59, 66).
- **`sizeForMeasure()`** derives the body size from the column width, largest
  face that still sets ~8 words a line, floored at legibility (MB pp.18, 57).
- **Knuth–Plass line breaking**, made grid-aware: the measure varies line to
  line where a picture intrudes; the ladder rule is a hard constraint;
  tolerance escalates in passes, as TeX does.
- **Hyphenation** through an injectable hook, so the core stays dependency-free.
  An optional adapter over the ISC-licensed `hyphen` package supplies Liang's
  TeX patterns. Minimum stubs, ladder rule, and punctuation handling are ours.
- **Dropped initials.** Size derived from cap height across N body lines; the
  well from ink width plus one sidebearing. No magic numbers (MB p.36).
- Justified setting (MB p.80), with elastic limits on word spaces: a line that
  would need more is left ragged rather than pulled apart.

### The document layer

- **`composeDocument()`**: a story, figures anchored to phrases in the text
  ("(Plate 3)"), a grid, a type system, and a seed → pages. Automatic
  pagination, mirrored recto/verso margins, folios, drift reporting.
- **Page-level figure composition.** A beam search over the figures that come
  due, scored by the book's relational rules: few graded sizes (MB p.11),
  shared edges and banding (pp.60, 91), one picture may dominate (p.70), the
  type area floats high (p.51). Per-page seeded dispositions carry the variety.
- Paragraph flow with widow and orphan control, headings kept with their text,
  and no text segment shorter than three lines.
- **Marginal captions.** When the text span leaves a spare column, that column
  is the caption column, and a caption sits beside its picture rather than
  under it (MB pp.63, 87, 120). The margin column stands at the outer edge and
  mirrors across the spine (MB p.55).
- Bleeds, duotone, full-page plates, pull quotes in grid fields, rotated
  marginal text.

### Rendering

- **SVG renderer** in the book's own conventions: red hairlines, grey blocks,
  the proportional diagonal.
- **DOM renderer.** Live, selectable, searchable text on the baseline grid.
  Baselines are **measured** from the browser with a hidden probe, never
  computed from font metrics: browsers quantise those metrics, and a computed
  baseline lands a constant fraction of a pixel out on every line. Worst
  measured deviation, across every grid the demo can roll: 0.013 px.
- `useBrowserFonts()` measures with canvas, so the widths come from the very
  font about to be drawn.

### Fixed, and worth remembering

- **Sampling bias.** A truncated depth-first prefix pinned the first item of
  every solution to one placement: across 20,000 pooled solutions, item `a` sat
  in row 0 every time. A DFS prefix is one slice of a space, not a sample of
  it. Replaced with seeded randomised restarts, and stochastic softmax
  expansion in the document beam.
- **The anchor column pinned every picture.** Distance from a figure to its
  anchor's column was added raw, so one column of drift cost more than every
  harmony rule combined. It fixed the column and, through it, the size: a wide
  plate must start at column 0, so it always looked further from the anchor
  than a narrow one and never won. Now measured from the picture's centre,
  normalised, and weighted by a named `anchorPull`.
- **Justified last lines.** A text block holds many paragraphs, so "the last
  line of the block" is not "the last line of the paragraph". Every paragraph
  ending, and every heading, was being stretched across the full measure.
- **The baseline was 0.505 px out on every line**, computed from
  `fontBoundingBoxAscent`. Measured instead. → 0.005 px.
- **Justified lines sat 10 px off the grid** in the DOM: absolutely positioned
  words left the line box empty. Justify in flow, with exact `word-spacing`.
- **A duplicate drop cap** appeared when a paragraph with an initial continued
  onto the next page.
- **The folio hung off the page**: a 60-point box anchored at the fore edge.
  It is now the width of its numeral.
- **The body size was fixed at 11 px**, which made most grids unreachable on a
  phone. MB p.57 says the opposite: the column decides the face.

### Not yet

- `count()` on a programme is exponential in the item count; large spaces are
  sampled, not enumerated, and `layout()` reports which it did.
- `composeDocument()` is a beam search. It finds good pages, not the best page.
- Left-to-right, horizontal setting only.

[Unreleased]: https://github.com/mwiederrecht/geviert
