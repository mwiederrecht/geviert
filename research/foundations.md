# FOUNDATIONS — the canon, consolidated (2026-07-09)

Distilled from the full reading pass: MB = Müller-Brockmann *Grid Systems in Graphic
Design* (printed page cites; exhaustive notes in research/notes/mb-notes-01..04),
KG = Gerstner *Designing Programmes* excerpt (research/notes/gerstner-excerpt-notes.md).
This file is the kernel spec. When code and this file disagree, this file wins;
when this file and the books disagree, the books win.

## 1. Units (MB pp.17-18)

- Didot point = 0.376 mm; 1 mm = 2.66 pt; cicero = 12 Didot pt = 4.51 mm;
  1 Didot pt = 1.07 Anglo pt = 0.0148 in; 798 pt = 30 cm.
- Grid dimensions are natively typographic (points/ciceros); mm for film-setting.
- Paper: ISO 216 A0-A10 (exact mm table MB p.16, ratio √2, halving), B (1000×1414),
  C (917×1297); US Letter 8.5×11 in.

## 2. The vertical module — THE law of the system

- The LINE (type size + leading) is the atomic vertical unit. "No half lines in
  typography" (MB p.58-59); "Only whole empty lines (never halves)" (p.64, p.134).
- ALL vertical distances are whole lines: field heights, gutters between stacked
  fields ("empty lines", Leerzeile; k fields need k−1 gutters), title/text/caption
  gaps, folio offsets (MB pp.58-64, 80, 106, 134).
- Cross-size register: every style's line-height must share a common module.
  Canon: 24 pt = 3×(7+1) = 2×(10+2) = 1×(20+4) (p.66); book itself: 3×(7+1) =
  2×(9+3) = 24 (p.87); captions 2×6pt solid = one 10/12 line (p.59).
- KG makes the same move horizontal: his unit = one line (10pt incl. lead), used
  as the square unit of the whole area.

## 3. Type area (Satzspiegel) construction (MB pp.49-56)

- Type area is designed FIRST, grid second. Pipeline (p.61): sketch type area 1:1
  → divide into columns + gutter → divide columns into field rows → adjust so
  field depth = whole lines.
- Margins: never equal on all four sides ("indecision and dullness", p.41).
  Canons the library ships:
  - MB "well-proportioned": inner:head:outer:tail = 1 : 1.5 : 2 : 3 (p.41 ex.4)
  - Golden-section classic: 3 : 5 : 5 : 8 spread construction (p.51 diag.3)
  - Type area = 1/2 page area variants (p.51 diags.1-2)
  - Free margins (designer-supplied), validated ≥ trim allowance (1-5 mm, p.39-40)
- Tail > head — the type area floats high (p.51).

## 4. Columns (MB pp.30-33, 53-57)

- Column width ↔ type size: ~7 words/line empirical rule, 7-10 target, 10-word
  norm for long text (pp.30-31); narrower column → smaller face (p.57).
- Column counts 1-4 typical; subdivision families 2→4, 3→6, 4→8→16 (pp.52-57, 68).
- Column gutter measured in points, "depending on the size of the type character"
  (p.11); reference grids use 12-16 pt.

## 5. Grid fields / modules (MB pp.11, 57-70)

- Field width = column width. Field height = m whole lines (p.11).
- Division formula: N text lines split into k fields of m lines with g empty
  lines between: **k·m + (k−1)·g = N** (g=1 default). Canon instances:
  55 = 4×13+3 (p.58-59); 53 = 9×5+8 = 6×8+5; 59 = 12×4+11 = 10×5+9 = 6×9+5
  = 5×11+4 = 4×14+3 (p.67). Enumerating all (k,m) for a given N is a kernel
  primitive.
- First line flush against field top; last line STANDS ON field bottom (p.58).
  Optically: picture top = cap line, picture bottom = descender line (p.65).
- Fields merge into larger blocks; merged tops/bottoms must land on text lines
  (p.60). "Illustrations, tables, statistics etc. are treated like grid fields."
- Content quantization: pictures span exactly w columns × h fields; fewer
  distinct sizes = calmer page (p.11). A c-col × r-row grid yields c×r permitted
  formats (p.75: 8; p.79: 20; pp.90-92: 32); the red diagonal through field
  corners is the proportional-scaling construction.
- Master alignment rule: "All the picture fields must align with the lines set
  in the various type sizes" (p.91).

## 6. The three reference A4 grids (MB pp.72-96) — TEST FIXTURES

All A4 (210×297 mm), all sharing a ≈39-cicero type area, dims in ciceros(c)/points(p):

| grid | cols×rows | field w | field h | col gutter | row gutter | type area |
|---|---|---|---|---|---|---|
| 8-field | 2×4 | 19c | 12c9 | 12p | 15p | 38c12 × 54c9 |
| 20-field | 4×5 | 8c10 | 9c10 | 16p | 14p | 39c4 × 53c10 |
| 32-field | 4×8 | 9c | 5c9 | 12p | 15p | 39c × 54c9 |

- 8- and 32-field share the exact envelope (39c × 54c9 ≈ 17.6 × 24.7 cm); 32 = 8
  with each field split 2×2 (family 8→16→32).
- The book's own spec (p.87): 32-field A4, Helvetica; titles 12pt semi-bold,
  text 9/3, captions 7/1; 2 text columns (spanning 2 grid cols each) + 4 caption
  columns. Module: 2×(9+3) = 3×(7+1) = 24pt.
- Field counts observed in practice: 8, 9, 12, 15, 16, 18, 20, 21, 24, 32, 48,
  49, 54, 60, 65, 72 (pp.104-131); grids nest by subdivision (9→18→36, p.107;
  16+20 compound, p.115).

## 7. Gerstner's mobile grid (KG p.61) — THE COMPOUND MODEL

- Unit = 1 line (type size incl. lead; Capital: 10 pt). The area is measured in
  these units BOTH ways — the module is square.
- Width N units; the same area carries SIMULTANEOUS divisions into 1..6 columns,
  gutter = 2 units between columns. Divisibility: (N − g·(n−1)) mod n = 0 for
  every n in the division set. Capital: N=58, g=2 → widths 58/28/18/13/10/8.
- 58 is the MINIMAL N for {1..6}, g=2 (CRT; N ≡ 58 mod 60). Kernel primitive:
  `gerstnerNumber(divisions, gutter)` → minimal N + per-division column widths.
- Fields exist per division; a compound layout may draw from different divisions
  for different elements — that's the "mobile" in mobile grid.
- Purpose, verbatim: "the maximum of conformity to a rule with the maximum of
  freedom ... the maximum of constants with the greatest possible variability."

## 8. Placement & style rules (the constraint vocabulary)

From MB, rules the programme layer should express as predicates:
- whitespace quanta: gaps are whole lines / whole grid units (p.80)
- subtitles: same size as text, 1 empty line before AND after (p.106)
- picture↔text gap: 1-2+ empty lines (pp.62, 110)
- captions: (a) bottom-anchored, run upward from column baseline (p.108);
  (b) reserved strips above/below picture zone (p.105); (c) dedicated narrow
  column (p.120); (d) set in row gutters sized for caption lines (pp.63, 131)
- folio: below/beside type area; lateral offset = column gutter; vertical
  offset = whole lines; side folios baseline-aligned; size = body size (pp.42-44)
- display/title zone: free top band of the grid (p.68); rest-zone whitespace
  emphasizes the title (p.69)
- tint/text edge rule: text and tint must not share both edges — indent text
  inside a field-aligned tint, or bleed the tint past field-aligned text (p.101)
- cut-out content gets re-rectangularized: field-sized backing panel, border,
  or top/bottom rules (pp.98-100)
- uniformity contract (p.134 rules a-n): per-role fixed sizes/positions, one
  leading per size, colour-role mapping, images ONLY in field multiples
- pictures dominate their whitespace or the page dulls (p.70); fewer sizes =
  quieter (p.11)

## 9. What the library enforces vs advises

ENFORCE (validity — violating breaks the system):
- whole-line field heights + gutters; k·m+(k−1)·g = N
- field boundaries on baselines; merged fields land on lines
- content spans = whole columns × whole fields
- compound divisibility condition on unit counts
ADVISE (scoring/warnings — craft, not law):
- 7-10 words/line for the chosen face+measure; margins unequal; tail > head;
  fewer distinct picture sizes; pictures dominate whitespace; trim allowance

## 10. Test plates (reproduce = correct)

1. Division arithmetic: 55=4×13+3; 53→{9×5, 6×8}; 59→{12×4, 10×5, 6×9, 5×11, 4×14} (MB p.58-67)
2. The three A4 grids' exact dimensions from §6, incl. derived type areas
3. 24-pt cross-size module (7/1, 10/2, 20/4 and 9/3, 7/1 book variant)
4. gerstnerNumber({1..6}, 2) = 58 with widths 28/18/13/10/8 (KG p.61)
5. Margin canons: 1:1.5:2:3 and golden 3:5:5:8
6. ISO 216 A-series exact mm table (MB p.16)
7. Book-plate layouts: MB p.74 (8-field filled page), p.89 (32-field filled page),
   Olivetti 3×3 stand plan (p.154), "Sport" 2×4 panels (p.152)
