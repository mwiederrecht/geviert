# Ecosystem survey — does this already exist? (2026-07-09)

**Verdict: NO.** There is no proper, maintained, permissively licensed library for
parameterized grid-based graphic design in the Gerstner / Müller-Brockmann
tradition. Searched: designer names + library/npm/github terms, GitHub topic
pages (grid-system, grid-systems, grid-generation), the creative-coding ecosystem
(p5.js libraries page, Processing), CSS-tool land, and academic/student projects.

## Near misses (all fall short)

### Rune.js — the closest thing
- https://runemadsen.github.io/rune.js/ · https://github.com/runemadsen/rune.js
- MIT, ~657 stars. JS library for "programming graphic design systems" with SVG,
  browser + node. Has a built-in **grid object** (columns/rows/gutters, shapes
  attach to grid cells) plus color, typography, computational-geometry helpers.
- Author Rune Madsen is explicitly Gerstner-influenced — see his essay on
  *Designing Programmes* (https://runemadsen.com/blog/karl-gerstner-designing-programmes/)
  and his free book *Programming Design Systems*
  (https://programmingdesignsystems.com, source: https://github.com/runemadsen/programmingdesignsystems.com)
  which has a whole grid-systems section.
- **Why it falls short:** general drawing library, not a grid-system library; the
  grid is a simple uniform column/row object — no compound grids, no fields, no
  baseline coupling, no constraints/programmes. DORMANT: last release 1.1.8,
  2020-01-23.
- **Still valuable as:** prior-art API study (chainable, designer-friendly), and
  his book chapters as a pedagogy reference.

### basil.js — the Basel school's own tool
- https://basiljs.ch / https://github.com/basiljs/basil.js
- Open source, from the Visual Communication Institute, Basel School of Design.
  "Processing for Adobe InDesign." Actively maintained (Benedikt Groß, Ted Davis,
  et al.). Gallery includes grid work ("Breaking the Grid").
- **Why it falls short:** runs INSIDE InDesign (ExtendScript) — not a standalone
  library, not usable in a browser/canvas/render pipeline. But: closest cultural
  ancestor; worth reading their grid examples for idiom.

### One-off demos / student work
- Gerstner compound grid in CSS Grid (CodePen, Stu Robson):
  https://codepen.io/sturobson/pen/qpYEZd
- Gerstner's mobile grid explained + CSS recreation (ms-studio):
  https://ms-studio.net/notes/karl-gerstners-layout-grid/
- FH Potsdam "Gestalten in Code" — Otl Aicher pictogram grid editor in p5.js:
  https://interface.fh-potsdam.de/gestalten-in-code/projects/otl-aicher/
- Smashing Magazine "Inspired Design Decisions" series does compound grids in
  CSS by hand: https://www.smashingmagazine.com/2019/07/inspired-design-decisions-pressing-matters/
- All sketches/articles, none a library.

### Not it at all
- CSS grid generators (Layoutit, Griddy, Sarah Drasner's CSS Grid Generator,
  Layout Master): web-page layout tools, no compositional grid model.
- npm "grid" packages: data grids (AG Grid etc.) or CSS helpers.
- GitHub "gerstner" search: Gerstner WAVES (ocean shaders), unrelated.

## The gap, precisely
Nobody ships: (1) a faithful model of the compound/"mobile" grid (Gerstner's
58-unit square where 2/3/4/6-column divisions coexist and fields merge modules
across divisions), (2) Müller-Brockmann's module/baseline coupling (type sizes
and leading locked to module heights, the 8/20/32-module page anatomies), or
(3) any notion of a *programme*: constraints over layouts, enumerable solution
space, seeded selection. People re-derive all of this per project, forever.

## Primary sources
- Gerstner, *Designing Programmes* (1964; Lars Müller 2007 reissue):
  https://www.lars-mueller-publishers.com/designing-programmes-0
  — scans on archive.org: https://archive.org/details/designingprogram0000gers_g4d8
  and https://archive.org/details/designingprogram0000karl (borrow),
  plus a PDF excerpt floating at
  https://openlab.citytech.cuny.edu/langecomd3504fa2019/files/2018/10/Gerstner_DesigningProgrammes-1.pdf
- Müller-Brockmann, *Grid Systems in Graphic Design*:
  https://archive.org/details/GridSystemsInGraphicDesignJosefMullerBrockmann
  (direct PDF mirrors on ia802309/ia903105.us.archive.org)
- Rune Madsen, *Programming Design Systems*, grid chapter:
  http://assets.runemadsen.com/classes/programming-design-systems/grid-systems/index.html
- Aicher pictogram system (if we ever add the pictogram-grid flavor):
  https://www.piktogramm.de/en/system/ (pictograms themselves are licensed,
  NOT open — the grid METHOD is what's usable)

## Naming note
"Raster" = working title, from the German title of Müller-Brockmann's book
(*Rastersysteme für die visuelle Gestaltung*). Rename freely.
