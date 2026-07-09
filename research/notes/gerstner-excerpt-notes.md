# Gerstner, "Designing Programmes" excerpt — my reading notes (2026-07-09)

Source: research/books/gerstner-designing-programmes-excerpt.pdf — the 1964 text as
anthologized in Armstrong, *Graphic Design Theory* (pp. 58-61 of that book). 4 pages,
read in full. Two sections matter enormously: "Programme as logic" (morphological
box) and "Programme as grid" (THE mobile grid primary spec).

## Programme as logic (p. 58-60)

Verbatim anchors:
- "Instead of solutions for problems, programmes for solutions" — the subtitle read
  as: for no problem is there an absolute solution; "there is always a group of
  solutions, one of which is the best under certain conditions."
- "To describe the problem is part of the solution. This implies: not to make
  creative decisions as prompted by feeling but by intellectual criteria. The more
  exact and complete these criteria are, the more creative the work becomes. The
  creative process is to be reduced to an act of selection."
- Method credited to Fritz Zwicky (*Die morphologische Forschung*, 1953) — the
  "morphological box of the typogram": parameters on the left, components on the
  right.
- "It contains thousands of solutions that ... are arrived at by the blind
  concatenation of components. It is a kind of designing automatic."
- Components are "not self-contained"; "something else" is the parcel for leftovers
  when a parameter doesn't break down neatly. Criteria start rough and are refined
  as work proceeds.

The box itself (p. 59) — 4 parameter groups, each parameter with enumerated
components (numbering: parameter digit + component digit, e.g. a21 = sans-serif):

- **a Basis**: 1 Components (word / abbreviation / word group / combined);
  2 Typeface (sans-serif / roman / german / some other / combined);
  3 Technique (written / drawn / composed / some other / combined)
- **b Colour**: 1 Shade (light / medium / dark / combined);
  2 Value (chromatic / achromatic / mixed / combined)
- **c Appearance**: 1 Size (small / medium / large / combined);
  2 Proportion (narrow / usual / broad / combined);
  3 Boldness (lean / normal / fat / combined);
  4 Inclination (upright / oblique / combined)
- **d Expression**: 1 Reading direction (LTR / top-to-bottom / bottom-to-top /
  otherwise / combined); 2 Spacing (narrow / normal / wide / combined);
  3 Form (unmodified / mutilated / projected / something else / combined);
  4 Design (unmodified / something omitted / something replaced / something
  added / combined)

Worked example (p. 60): the intermöbel trademark decoded as a chain
a11-21-33, b14-12, c12-22-33, d11-22-31-43; "only two are actually decisive:
b14 + d43." Parameters as "points of crystallization."

**Library implication:** the morphological box IS our programme concept: an
enumerable parameter space + selection. First-class object candidate:
`morphologicalBox({params}) → enumerate() / chain(selection)`. At minimum it
shapes the API vocabulary (parameters, components, selection, decisive parameters).

## Programme as grid (p. 61) — PRIMARY SPEC of the mobile grid

Verbatim anchors:
- "If the grid is considered as a proportional regulator, a system, it is a
  programme par excellence."
- "Squared paper is a (arithmetic) grid, but not a programme." Le Corbusier's
  (geometric) module can be used as a grid but is primarily a programme.
  Einstein on the module: "It is a scale of proportions that makes the bad
  difficult and the good easy."
- "The typographic grid is a proportional regulator for composition, tables,
  pictures, etc. It is a formal programme to accommodate x unknown items."
- THE design goal, verbatim: "to find the balance, the maximum of conformity to
  a rule with the maximum of freedom. Or: the maximum of constants with the
  greatest possible variability."

The Capital magazine grid, exact numbers:
- **Basic unit = 10 points = the size of the basic typeface INCLUDING the lead.**
  (So: 1 unit = 1 baseline step. The unit is vertical rhythm made square.)
- Text + picture area divided SIMULTANEOUSLY into 1, 2, 3, 4, 5, and 6 columns.
- **58 units along the whole width; always 2 units between columns.**
- "It divides in every case without a remainder":
  - 2 cols: 2×28 + 2
  - 3 cols: 3×18 + 2×2
  - 4 cols: 4×13 + 3×2
  - 5 cols: 5×10 + 4×2
  - 6 cols: 6×8 + 5×2
  (1 col: 1×58.) Column widths by division: 58/28/18/13/10/8 units.
- "The grid looks complicated to anyone not knowing the key. For the initiate it
  is easy to use and (almost) inexhaustible as a programme."
- Diagram at p. 61 bottom: the overlay of all six divisions drawn in one square —
  the famous mobile-grid figure.

## MY DERIVATION (verify in tests): why 58

Condition for an n-column division with gutter g (in units) across N units:
`(N - g·(n-1)) mod n == 0`, column width w = (N - g·(n-1))/n.
For g=2 and n ∈ {1,2,3,4,5,6}: N ≡ 0 (mod 1), even, ≡1 (mod 3), ≡2 (mod 4),
≡3 (mod 5), ≡4 (mod 6) → by CRT, N ≡ 58 (mod 60). **58 is the SMALLEST positive
solution.** Gerstner's number is the minimal simultaneous-division number for
1..6 columns at gutter 2. Kernel feature: `gerstnerNumber(divisions, gutter)`
returns minimal N (and the column widths per division). Test: (1..6, 2) → 58.

## Implications for the kernel (corrections to design-notes v0)

1. Divisions are NOT "2/3/4/6" (my earlier guess) — Capital used **1..6**. The
   library takes an arbitrary set of column counts; the unit count must satisfy
   the divisibility condition (validate; offer gerstnerNumber() to derive it).
2. The unit is the LINE: unit = leading (type size incl. lead). Vertical and
   horizontal share the same unit — that's what makes the area a true modular
   square field. Baseline lock is not an add-on; it IS the unit.
3. Gutter is measured in the same units (Capital: 2). Parameterize.
4. The mobile grid's "rows" work the same way vertically (the diagram is square,
   58×58). Fields = rectangles spanning whole columns/rows of a chosen division.
5. The programme layer's job, in Gerstner's own terms: maximum constants,
   maximum variability — constraints (constants) × enumeration (variability).
