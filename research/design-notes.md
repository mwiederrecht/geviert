# Design notes v0 (2026-07-09, from the kickoff conversation)

The one-sentence thesis, per Gerstner: *instead of solutions for problems,
programmes for solutions.* The designer authors a constraint set; the machine
enumerates the valid layouts; a seed picks one. Deterministic, seedable —
the same contract as Melissa's minted work: **seed → layout**.

## Architecture (mirrors Qurtuba's philosophy)

1. **Pure geometry kernel, renderer-agnostic.**
   `(page, margins, columns, rows, gutters, baseline) → modules + guides`.
   Everything in abstract units, returns rects/lines. No canvas, no DOM.
   Few hundred lines; easy. The math is NOT the hard part.

2. **The canon layer — encode the books faithfully.** The differentiator.
   - Gerstner's mobile grid is not "a 58×58 square": it's a compound system
     where 2/3/4/6-column divisions coexist; *fields* are merges of modules
     within (and across) divisions.
   - Müller-Brockmann: baseline-grid coupling (type sizes/leading locked to
     module heights), the classic 8/20/32-module page anatomies.
   - **Validation = reproduce the plates.** If the library can regenerate the
     layouts in the books from parameters, it's correct. The plate gallery is
     simultaneously the test suite and the docs. (Same move as Qurtuba's
     plate reconstructions.)

3. **The programme layer — random layouts given constraints (HER feature,
   the killer feature, no prior art anywhere).**
   - Key insight: fields are DISCRETE (merges of modules on known divisions),
     so the layout space is finite and enumerable — real constraint solving,
     not jitter-and-pray.
   - Constraints as cheap predicates over candidate field assignments:
     "headline gets a field ≥2 columns wide in the top third", "image and
     caption share a left edge", "≥20% of modules stay empty", "no two text
     blocks vertically adjacent".
   - Solver: CSP-style backtracking enumerates ALL valid layouts
     deterministically; the seed indexes into them.
   - Falls out for free: `solutions()` (contact sheet of every valid layout),
     `reroll(seed, {lock: [...]})` (pin an element, re-roll the rest).
   - Scoring layer on top: rank valid layouts by taste heuristics (whitespace
     distribution, count of shared axes, optical balance) so sampling favors
     the good region of the space, not the merely legal one.

4. **Thin renderers.** SVG first; canvas/p5 adapters after. MIT.

## API sketch (feel, not commitment)

```js
const programme = geviert.programme({
  grid: { page: [420, 594], margins: {...}, divisions: [2, 3, 4, 6], baseline: 12 },
  content: { headline: {...}, image: {...}, caption: {...}, body: {...} },
  constraints: [
    field('headline').minCols(2).inBand('top', 1/3),
    align('image', 'caption').leftEdge(),
    whitespace().atLeast(0.2),
  ],
});

programme.layout(seed)                       // one deterministic solution
programme.solutions()                        // enumerate all valid layouts
programme.reroll(seed2, { lock: ['headline'] })
```

The top-level object is the PROGRAMME, not the grid. A constrained-layout
programme is itself a mintable/licensable algorithm, not just a design tool.

## Open questions
- Solution-space size: how big does enumeration get on a 6-division compound
  grid with 5-6 content items? Need a back-of-envelope + prototype before
  committing to full enumeration vs. lazy/sampled search.
- Content model: how much does the library know about content? (text needs
  lines→baseline math; images have aspect ratios that prefer certain fields)
- Typography: how far in? Baseline/leading coupling yes; font metrics maybe
  (optical alignment is a deep hole — the muller-brockmann-grid CSS skill
  taught us ink-vs-box alignment matters).
- Shared substrate with Qurtuba: what does the common planar-geometry kernel
  actually contain for THIS project? (Grids are axis-aligned rects — may need
  almost nothing shared. Don't force it.)
- Morphological box: expose Gerstner's parameter-space-enumeration idea as a
  first-class object, or keep it as a docs/essay concept?
- Audience: generative artists, design educators (every Programming-Design-
  Systems-style course), editorial/type designers, poster tools.

## Reading queue (per read-chapters-not-crops rule: full page sequences)
1. Müller-Brockmann, *Grid Systems* — the whole thing; extract the module
   anatomies + baseline math + every reproducible plate.
2. Gerstner, *Designing Programmes* — the mobile grid chapter + morphological
   box; extract the exact 58-unit construction and field rules.
3. Rune Madsen's grid-systems chapter — API/pedagogy prior art.
4. basil.js grid examples — idiom study.
