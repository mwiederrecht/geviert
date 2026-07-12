// THE GEVIERT MANUAL — the manuscript. Ten chapters in the house register:
// a technical manual of total seriousness. Lines beginning '# ' are chapter
// titles; '## ' are section heads; everything else is body paragraphs
// separated by blank lines. Plate cues are inline: (Plate N).

export const MANUAL = `
# FOREWORD

This volume is the complete account of a typesetting programme. The programme is called geviert. It composes pages of type, figures and grids from a story, a set of constraints and a seed, and it does so in about thirty four milliseconds per page at a length of two hundred and eighty pages. We have written this manual in the conviction that a library which enforces rules must state them. A rule that lives only in source code is an accident waiting to be discovered. A rule that is printed, numbered and defended is a working method.

The manual is addressed to programmers, typographers and seeded machines. The programmer will find here every function the library exposes, with its arguments and its refusals. The typographer will find the reasoning of Josef Müller-Brockmann carried into executable form, with page references to Grid Systems in Graphic Design wherever a decision descends from that book. The seeded machine will find a vocabulary of constraints sufficient to compose a book without further instruction.

The manual should be read in order. The sections build. The unit precedes the register, the register precedes the type area, the type area precedes the grid, and the grid precedes everything that is placed upon it. A reader who begins at the chapter on figures will encounter terms defined three chapters earlier and will have only himself to blame.

One standing instruction governs all disagreements. Where the library and this manual disagree, the library is correct, and the manual must be corrected. Where the library and Müller-Brockmann disagree, Müller-Brockmann is correct, and the library must be corrected. The manual therefore occupies the lowest rank in its own hierarchy of authority. We consider this arrangement healthy.

Finally, a convention of disclosure. Every specimen reproduced in this volume was composed by the library from a seed, and every specimen prints its seed. The same seed returns the same page forever. A specimen without its seed is an anecdote. A specimen with its seed is evidence, and this manual deals in evidence.

# THE UNIT AND THE REGISTER

## Leading is added space

The library measures type with two numbers, and the second is the one that is misunderstood. In style(size, leading), the leading is space added between lines. The line height is the sum of the two. Thus style(9, 3) sets a 9 point face on a 12 point line. We insist on this older sense of the word because it names a physical act, the insertion of strips of lead, and because a typographer who thinks in added space thinks about the space.

Software that treats line height as a multiplier of the size invites fractional results. Fractional line heights produce registers that drift, and drifting registers produce facing pages whose lines do not back up. The library declines the multiplier entirely. Every style declares its addition in whole points, and the arithmetic of the page stays in whole numbers from the first line to the last. (Plate 1)

## The line is the atomic vertical unit

All vertical measurement in the library is conducted in lines. A paragraph is so many lines tall. A title occupies whole body-line slots. Space before and after a heading is counted in whole lines. A grid field is a whole number of text lines high, and the gutter between fields is a whole number of empty lines. There is no vertical quantity in the library expressed in points that is not derived from a count of lines.

Müller-Brockmann permits no half lines in typography, and we have taken him at his word. The half line is where registers die. Once a single element sits half a line off, every element below it argues with the baseline of the facing column, and the reader, who never consciously sees a baseline, senses the argument anyway.

## The register and its module

The function typeSystem({ module, roles }) establishes the register. The module is the base line height, and every role in the system must divide it or be a multiple of it. A body on a 12 point line admits a caption on a 6 point line and a title on a 24 point line. It does not admit a subhead on a 14 point line, however handsome the subhead.

When a role violates the module, the library refuses it. The refusal is not silent. The error names the nearest legal settings, so that the correction is a matter of reading rather than of arithmetic. This behaviour follows Müller-Brockmann's demonstrations on pages 59 and 66, where every subsidiary style is shown locking into the body register. A system that accepted the 14 point subhead and quietly rounded it would be lying to its typographer. We prefer the refusal. (Plate 2)

## The column decides the face

The function sizeForMeasure(width) answers the oldest question in book typography from the wrong end, which is the correct end. Given a measure, it returns the largest face that holds roughly eight words to the line, constrained to the range of 8 to 12 point for book work. The column decides the face. The typographer who chooses a favourite size first and then forces a column around it has the procedure backwards.

The eight word line descends from Müller-Brockmann's account of reading rhythm on pages 18 and 57, and the book range from his sizing tables on pages 30 and 31. A line much longer tires the return sweep of the eye. A line much shorter fractures the sentence. The library holds the corridor, and within it the seed may do as it likes.

# THE TYPE AREA AND THE GRID

## The canons of the margin

The type area is the region of the page that carries text, and the margins are the silence around it. The library ships two canons of proportion for that silence. The first divides the margins in the ratio 1:1.5:2:3. The second is the golden canon, 3:5:5:8. Both descend from the classical tradition that Müller-Brockmann inventories on page 51, and both place the type area high on the page with the largest margin at the foot.

A margin is not residue. The reader's thumbs live there, the page numbers live there, and in this library the captions may live there. A canon guarantees that the four silences stand in a stated relation, and a stated relation is one that can be enforced by a test. The library carries 104 of those.

## The area fraction

The function marginsForAreaFraction scales a chosen canon until the type area is exactly a stated fraction of the paper area. The canonical fraction is one half. The proportions of the canon are preserved throughout the scaling, so the margins keep their ratio while the type area arrives at its size. Müller-Brockmann observes on page 51 that a type area of about half the paper produces a page that is both economical and calm, and the 1:2 relation of type to paper is the library's default position.

We note the discipline this imposes. A typographer may choose the canon and may choose the fraction. The margins themselves are then a consequence. The library computes them to the point and will not accept a hand-adjusted spine that breaks the canon.

## The spine of a thick book

The spine margin deserves a separate paragraph because thick books punish those who neglect it. As a book gains bulk, the paper curves into the binding, and a spine margin adequate for eighty pages swallows the first words of every line at four hundred. The canon's inner value must therefore be read as a minimum for slender work. For thick books the typographer widens the spine and lets the canon scale around the decision.

The library accommodates this by treating the canon as a proportion to be scaled rather than as a table of fixed millimetres. The relation among the four margins is the law. Their absolute size answers to the paper and to the binding. (Plate 3)

## The grid and its fields

The function grid() divides the type area into fields. The height of every field is a whole number of text lines, and every gutter between fields is a whole number of empty lines. The grid is therefore an arrangement of the register rather than a drawing laid over it. A field boundary is always a baseline, and text entering any field sits on the same register as text in any other.

Three presets accompany the function. mb8, mb20 and mb32 reproduce the dimensioned A4 grids that Müller-Brockmann publishes on pages 73, 77 and 88 of Grid Systems, field for field and gutter for gutter. A reader may set this manual's specimens beside the book's diagrams and measure the agreement. (Plate 4)

## What cannot be expressed

We close the chapter with a specification item that is easily mistaken for an omission. The library contains no syntax for an off-grid position. There is no coordinate argument, no offset parameter, no escape hatch by which an element may be nudged three points to the left of its field. Every placement in the library is a placement into fields, and the fields are made of whole lines.

This absence is deliberate and is to be maintained. A grid system with an exception mechanism is a suggestion system. The moment one caption may sit off the grid, every caption is a negotiation, and the programme returns to the condition of manual paste-up that it was written to end. What the syntax cannot say, the page cannot do.

# SETTING TEXT

## The breaker

Geviert breaks paragraphs with the Knuth-Plass algorithm by default. The algorithm considers the paragraph as a whole and selects the set of breakpoints whose total badness is the least, escalating its tolerance in passes when a strict setting cannot be found. In practice this means a loose line early in the paragraph may be accepted so that four tight lines later on become possible. A greedy breaker sees only the line before it and cannot make this trade. We regard the difference as visible at reading distance and decisive at arm's length.

Total badness is a number, and the reader never sees it. The reader sees its absence: word spaces of even colour, a right edge without craters, paragraphs that end where they intend to end. When the manual speaks of a well set page it is speaking of a minimised sum.

## Greedy setting

A greedy breaker is available on request. There are compositions, chiefly those regenerated at interactive rates, in which the paragraph-global optimum is a luxury. For these the optional peer pretext accelerates greedy breaking by a factor of about thirty, with line-for-line agreement verified by an included eval script. We permit this. We do not celebrate it.

## The grid-aware measure

The breaker in geviert is grid-aware. Where a figure intrudes into the column, the measure changes for exactly those lines, and the breaker knows the changed measure before it breaks. Text does not collide with pictures and then apologise; it is set to the space that exists. The measure of each line is a fact of the grid, and the paragraph is composed against the facts. (Plate 5)

## Hyphenation

Hyphenation is provided through the optional peer hyphen, which applies Liang's TeX patterns. Without it the breaker sets unhyphenated text and accepts the looser fit this implies. With it, word division becomes one more degree of freedom in the minimisation.

One rule stands above the tolerance passes. The ladder rule is hard: consecutive hyphenated line endings beyond the permitted count are refused, whatever the badness cost of avoiding them. A ladder of hyphens down the right edge of a column is a typographic defect that no arithmetic can excuse, and the library does not negotiate on the point.

## Justified setting

Justification in geviert is performed by elastic word spaces. Each space may shrink to 0.55 of its natural width and may stretch to 4.0 times it. Both limits are overridable, and both defaults are the product of deliberation; the practitioner who widens them should be prepared to defend the resulting colour.

A line that cannot be justified within these limits is left ragged. We consider a single ragged line in a justified paragraph a lesser evil than a line of gaping or crushed spaces, and the library enforces this preference without consultation.

The last line of a paragraph is never justified (p.80). It ends where the words end. A final line stretched across the full measure announces that a machine was present and unsupervised; geviert declines to make the announcement.

## Paragraph devices

Müller-Brockmann admits a small number of devices for articulating paragraphs (p.34), and geviert implements them as options rather than habits. The empty line separates paragraphs by one whole line of the register; the vertical rhythm is preserved because the separation is a line, and lines are the unit.

The first-line indent is one em, that is, one geviert, and paragraphs that open a column or follow a title are set flush. An indent after a heading indents nothing that needed distinguishing, and the library omits it there as a matter of course.

The dropped initial (p.36) is sized from a whole number of body lines of cap height. Its well is derived from the ink width of the letter plus one sidebearing, measured rather than estimated, so that the text stands off the initial by a constant optical interval whatever the letter. A W and an I receive different wells because they have different ink. (Plate 6)

## The centred axis

Setting on a centred axis is available (p.79). Müller-Brockmann records the axis as a historical form of dignity and a present form of inconvenience, and this manual takes the same view. Centred text resists the grid's left edges and forfeits the reader's fixed point of return. The library sets it correctly when asked. The manual notes that it is asked less often by those who have read Chapter 3.

## Setting right to left

The library sets right-to-left scripts. Under direction rtl the reading order of the text columns runs right to left across the page, the ragged edge falls on the left, the first-line indent falls on the right, and the elastic spaces of justified setting stretch by exactly the arithmetic of the preceding sections. Measurement is performed on shaped text through the browser's own engine, because the width of a joined Arabic word is a property of its joining and no table of isolated forms can know it. The first book set this way was Arabic, and its colophon states its seed.

# TITLES AND THEIR APPARATUS

## Roles

A paragraph in the story may carry a role. The role selects its style from styles[role], and the typographic system of Chapter 2 has already guaranteed that this style is legal: every role's line height divides the module or is a whole multiple of it. A title therefore occupies whole body-line slots on the register. The ratio between a title line and a body line is an integer because the system refused every configuration in which it was anything else. The composer does not check this at page time. There is nothing left to check.

## Conduct of the title

A title is never split across a page boundary and is never justified. The first rule is structural: a heading exists to bind itself to what follows, and a heading orphaned at the foot of a page binds itself to nothing. The second rule is typographic: display sizes expose every irregularity of space, and elastic justification at 24 point is a public confession. Titles are set ragged on the grid's axis and are moved whole or left whole.

## The hairline

The option rule: true draws a hairline beneath the title. This reproduces placement example 8 of Müller-Brockmann's survey of title positions (p.47). The hairline is an instrument of separation, thin because separation requires presence rather than weight. The library draws exactly one, at exactly the measure. (Plate 7)

## Space before and after

Space around a title is specified by spaceBefore and spaceAfter, in whole lines (pp.69-70). Fractional space above a heading would break the register for every line beneath it on the page, and so the syntax does not admit fractions; the practitioner cannot request what the practitioner must not have.

We call the resulting interval the rest zone. The space before a title is customarily greater than the space after it, so that the title adheres to its own text and stands apart from the preceding matter. Both values are the designer's decision. Their wholeness is not.

## The fresh leaf

The option pageBreak opens a fresh leaf before the title. A chapter that begins mid-page begins in another chapter's residue. Where the hierarchy warrants it, the library ends the page, whatever the cost in white paper. Paper is the cheapest material in the book.

## The eight placements

Pages 46 and 47 of Grid Systems exhibit eight canonical placements of title, subtitle and text. This manual treats the eight as a sample space. A seed drawn through Rand(seed) may select among them, and a programme in the sense of Chapter 8 may enumerate them as one axis of the morphological box. Müller-Brockmann drew eight diagrams; we observe that eight diagrams constitute a distribution, and we sample it.

# FIGURES ON THE FIELD

## Anchoring

Every figure in geviert is anchored to a phrase in the story. The anchor declares the sentence to which the picture belongs, and the composer's obligation is to place the figure near the place where that sentence falls. A picture placed by page number is placed by accident; text reflows and the accident travels. A picture placed by phrase follows its subject through every recomposition. The anchor is the figure's citizenship in the text.

## The size vocabulary

Figure sizes are expressed in whole fields. A figure is one field, or two by two, or three wide by two deep; it is never 1.4 fields, because the grid has no syntax for 1.4 of anything. Müller-Brockmann prescribes a few graded sizes rather than a continuum (p.11), and the library enforces the prescription by construction. A book set with four figure sizes reads as designed. A book set with forty reads as assembled.

## The beam search and the harmony weights

Placement is decided by a beam search over candidate pages, scored by the harmony weights. The weights are institutional policy and the manual states them in full: newSize 1.2, sameBand 1.0, sharedEdge 0.35, stacked 0.25, adrift 0.8. A new size on the page costs 1.2; repetition of the current band costs 1.0; a shared edge between figures costs 0.35; direct stacking costs 0.25; distance from the anchor is charged as adrift at 0.8.

These numbers were arrived at by looking at pages, and they are amendable through the options, and the practitioner who amends them assumes responsibility for the pages that result. The beam is a search. It finds good pages and does not claim the best page, and the manual considers this honesty a feature of the specification. (Plate 8)

## anchorPull

The weight anchorPull, presently 0.45 and measured from the figure's centre, has a history that the manual records with regret. The pull was once a law. Under the law, every picture was drawn so forcibly toward its phrase that the entire figure population settled into a single column, page after page, in defiance of the whole apparatus of Chapter 3. The incident is documented. The law was demoted to a preference, weighted, and rebalanced against the harmony terms, and the columns have been mixed ever since. A rule that produces one outcome is a bug wearing a uniform.

## Dispositions

Each page receives a seeded disposition: a band row assignment drawn per page, with heroChance 0.3 governing whether one picture is permitted to dominate the page. Müller-Brockmann allows the dominant picture explicitly (p.70), and the type area floats high on such pages in accordance with p.51. The disposition is drawn from the seed, so two runs of the same book quarrel about nothing.

## Drift

The report returned by composeDocument states the drift of every figure: the distance between the figure as placed and the phrase to which it is anchored. Drift is not an error. It is a measured concession, and the composer confesses it per figure so that the designer may audit the concessions rather than hunt for them. (Plate 9)

## The cut-out apparatus

For photographs freed from their rectangles, Müller-Brockmann prescribes an apparatus (p.98), and geviert implements its four devices. tint lays a colour area beneath the cut-out, sized to whole fields. border draws a line border with the field's dimensions. bracket sets rules at the top and bottom limits of the figure. overprint lays colour over the photograph in multiply. Each device restores to the irregular silhouette a stated relation to the grid. A cut-out without apparatus floats; a cut-out with apparatus stands.

## Captions

A caption may sit under its picture, growing the band by whole lines (p.64), or it may sit in the margin column when the text span leaves one, beside the picture with top edges level, mirrored with the spine (pp.55, 63, 87, 120). The mirroring is enforced: a margin caption on a verso and its counterpart on a recto face one another across the fold. Captions are text and therefore live on the register, whatever their proximity to pictures.

## Charts

A figure may carry chart data. The bars are then drawn whole text lines tall (pp.14, 58-59), so that a chart is legible against the adjacent column the way two rulers are legible against each other. Labels are set beneath the axis in the caption style; values stand one line above each bar. Müller-Brockmann drew his statistics on the same module as his prose, and the library sees no grounds for a second module.

## Pull quotes

A pull quote occupies fields and is sized to fill them, to a ceiling of 2.2 times the display size, with leading at 28 percent, centred in the reserved rectangle. The quote is an object of the grid before it is a sentence of the text, and its size is derived from its container rather than asserted against it.

## fullPage, bleed, duotone

Three closing instruments. fullPage surrenders an entire page to one figure. bleed carries the image past the trim, where the grid's authority ends at the knife. duotone renders the photograph in two inks, executed in SVG through feColorMatrix, with unique clip ids so that two duotones on one spread do not inherit each other's edges. Used together on a chapter opening, the three constitute the library's loudest permissible gesture. (Plate 10)

# THE DOCUMENT

## What goes in

composeDocument(story, figures, grid, styles, seed) is the whole ceremony. The story is the text, already divided into paragraphs, some of them carrying roles. The figures are anchored to phrases in that story and sized in the whole-field vocabulary of Chapter 6. The grid is a grid() object whose field heights are whole text lines. The styles map roles to registered faces. The seed is a string. Five arguments enter. A book comes back.

## What comes back

The return value is the pages and a report. The report contains fits, leftoverWords, and the drift of every figure measured from its anchor. This manual wishes to be clear about the character of that report. It is not an advertisement. If the story did not fit, fits is false and leftoverWords counts the words that were left standing outside the building. If a figure was placed far from its phrase, the drift figure says so, per figure, in units that do not flatter. A composition system that reports only its successes is a marketing department. Ours files an honest return.

## The book is bound

A document is composed for a bound book, and a bound book has a spine. The margins therefore mirror. What is the inner margin on a recto is the inner margin on a verso, and the canons of Chapter 3 are applied with the spine as the axis of reflection (p.51). A layout that looks correct on a single floating rectangle and wrong across a gutter has been designed for a screen and printed by mistake. (Plate 11)

## Folios

Page numbers are placed according to the same discipline as everything else. A folio occupies a defined position relative to the type area and mirrors with the spine. It does not wander. The reader who consults the folio is asking the book a question, and the book should answer from the same place every time.

## The margin column travels with the text

When the text span leaves a marginal column free, captions may stand in it, beside their pictures, top edges level, mirrored with the spine. This column is an arrival of the text span rather than an invention of the caption apparatus. Where the span widens and consumes the column, the caption returns beneath the picture and grows the band in whole lines. The two placements are the same law observed under two conditions.

## Composition is final

We state this once and expect it to be remembered. Resizing a rendering re-draws. It never re-composes. The pages returned by composeDocument are the document. A renderer may scale them, and the SVG renderer scales them without loss, but no renderer is permitted to reflow a paragraph, relocate a figure, or renegotiate a page break in response to a window. A document whose line breaks depend on the width of the reader's browser is weather.

## Cost

A composed page costs approximately 34 milliseconds at 280 pages. The manual reports this figure so that the reader does not mistake determinism for expense. Rigour is fast when it is specified.

# RENDERING AND MEASUREMENT

## Two renderers

The library ships two renderers and no third. The SVG renderer produces a self-contained file. The DOM renderer produces live text in a browser. Both draw the same composed pages, because Chapter 7 has already established that composition is finished before either of them is consulted. A renderer in this system is a draughtsman. It holds no opinions about layout.

## The SVG conventions

The SVG output is self-contained. Duotone treatment is performed with feColorMatrix inside the file. Clip paths carry unique ids so that two plates pasted into one page do not clip one another's pictures, an accident this manual regards as beneath discussion. With embed, registerFontFile carries the face itself into the output, so the file renders identically on a machine that has never heard of the font. (Plate 12)

## The DOM renderer

The DOM renderer sets live text. The reader may select it, copy it, and search it. This is a courtesy the SVG file cannot extend and the DOM renderer must therefore extend perfectly: the live text sits on the same baselines, to the same measure, as the composed page dictates. The worst measured deviation is 0.013 pixels. The typical deviation is 0.002. We publish these numbers because the next section explains why we are entitled to them.

## The doctrine of measurement

Nothing is computed that can be measured. This is the standing doctrine of the rendering layer and the reader should treat it as such. Font metrics, as reported, describe a font. They do not describe what a particular browser did with that font at a particular fractional size on a particular afternoon. Browsers quantize. Metrics files do not know this. The renderer therefore places a hidden probe into the document, sets a glyph, and measures where the baseline actually landed. The measured value is used. The computed value is not consulted.

## The 0.505 pixel incident

The doctrine was not always in force. In an earlier state of the library the baseline was computed from font metrics, and every line on every page landed 0.505 pixels from where it belonged. The error was constant, invisible in isolation, and cumulative in effect: every rule, every figure edge, every caption sat a half pixel off the register it claimed to honour. This manual records the episode with regret. A register that is wrong by a constant is wrong. The baseline is now measured by the probe, and the numbers of the preceding section are the result.

## useBrowserFonts

Where the composition must agree with what a browser will draw, useBrowserFonts measures the fonts through canvas. The advance widths used by the line breaker are then the advance widths the browser will use, and the paragraph that was composed is the paragraph that appears. The alternative, composing against one set of widths and rendering against another, produces lines that are almost correct, and almost correct lines are the signature of systems that trusted a table.

## registerFontFile

registerFontFile turns any TTF, OTF, or WOFF into a measurable font in one call. It reads the file through the optional peer opentype.js and, from the face's PANOSE classification, chooses the appropriate CSS fallback stack, so that a document degrades toward a relative rather than a stranger. One call. The manual sees no reason a font should require more ceremony than a paragraph.

## Optional peers and the zero-dependency rule

The core carries zero runtime dependencies. This is a rule, and it stands. opentype.js is an optional peer for font registration. hyphen is an optional peer for Liang's TeX hyphenation patterns. pretext is an optional peer that accelerates greedy breaking by about thirty times with line-for-line agreement, verified by an included eval script. Each peer extends the library. None is required by it. A composition system that cannot compose without its accessories has confused itself with its accessories.

# THE PROGRAMME LAYER

## The founding instruction

Gerstner's thesis is the founding instruction of this layer and we restate it in his spirit: the designer's task is to describe the programme and let the programme produce the solutions. A grid, correctly specified, is the set of all layouts that obey it. The programme layer exists to make that set addressable. The designer states constraints. The machine enumerates what satisfies them. Taste, which Chapter 10 will formalise, selects among the survivors.

## The constraints DSL

Constraints are written in a small DSL over grids. The vocabulary is deliberately narrow, because Chapter 3 has already established that the grid admits no off-grid position and the DSL inherits that austerity. A constraint names what must hold. It does not suggest. The solver beneath the DSL is an exhaustive backtracking solver: it visits the space of placements, prunes what violates a constraint, and returns solutions that are correct by construction. A solution from this layer does not need to be checked. It needs to be looked at. (Plate 13)

## The sampling discipline

When the space of solutions exceeds the pool, the solver samples. The manual must here relate a failure. An earlier implementation drew its pool as a truncated depth-first prefix of the search tree. The prefix was deterministic, and it was also a prefix: across 20,000 pooled solutions, certain item placements never varied, because the truncation fell before the branches that would have moved them. The pool was large and it was unrepresentative. The remedy is seeded randomised restarts. Each restart enters the tree at a seeded angle, and the pool now covers the space it claims to sample. The reader designing a solver is invited to learn this at our expense rather than at theirs.

## layout(seed) and locks

The working interface is layout(seed). A seed produces a layout from the pool, deterministically and forever, per the doctrine of Chapter 10. reroll produces another. Elements the designer wishes to keep are locked, and the reroll then varies only what remains free. This is the correct division of labour: the machine proposes within the constraints, the designer fixes what has become right, and the space contracts around the fixed points until a page remains.

## The mobile grid and the number 58

Gerstner's mobile grid admits simultaneous divisions of one square area. The least area that takes every division from one through six with a two-unit gutter is 58 units, and the library computes this through gerstnerNumber rather than reciting it, because a constant that could have been a function is a small dishonesty. Fifty-eight is a modest number. It is, as Gerstner demonstrated, a sufficient one.

## The morphological box

The morphological box (KG p.59) is treated by this layer as an enumerable parameter space: axes of variation, each with discrete values, whose Cartesian product is the space of designs. The box is a data structure here. The programme layer walks it, the constraints prune it, the seed indexes into what survives. Gerstner drew the box by hand and filled its cells by judgement. We have mechanised the walking and left the judgement where it was.

# ON DETERMINISM AND TASTE

## Seeds

A seed is a string. The reader may use a word, a date, a sentence, or the name of a client. Rand(seed) hashes the string through xmur3 and feeds the resulting state to sfc32, and we name these functions the way an engineer names the machinery in a plant room, because that is what they are: the hash that seats the state and the generator that turns it over. Every random decision in the library, from the beam's tie-breaks to the per-page figure dispositions to the programme layer's restart angles, draws from this stream and from no other source.

## The guarantee

Same seed, same book, forever. There is no version of this guarantee with conditions attached and the manual will not manufacture one. No clock is read. No machine identity is consulted. The composed book of a given seed on a given input is a mathematical object, and it can be reproduced next year, on other hardware, by other hands, page for page. Where behaviour changes between releases, the release notes say so, because a silent change to determinism is a broken promise with good manners.

## Taste as a disclosure requirement

The beam that places figures is scored by harmony weights: newSize 1.2, sameBand 1.0, sharedEdge 0.35, stacked 0.25, adrift 0.8, with anchorPull 0.45 measured from the figure's centre. This small object of named numbers is the taste of the system, and the manual's position is that publishing it is a disclosure requirement. Every layout engine has preferences. Most keep them in the walls. Ours are printed in the specification, may be overridden, and appear in this chapter so that the reader knows precisely whose judgement is operating when a picture settles where it does. Preferences with weights can be argued with. Laws in the walls cannot.

## The beam is a search

The beam finds good pages. It does not claim the best page. The space of placements is large, the beam is finite, and a system that announced optimality over a space it had not exhausted would be reporting a feeling. The report of Chapter 7 states what was achieved and the weights above state what was sought. The reader may inspect both.

# THE UNIT, DEMONSTRATED

The chapters above state the law; the chapters that follow enter the evidence. Every plate in this part was composed by the library at the moment this copy of the manual was composed, from the seed on the colophon. None is an illustration in the decorative sense. Each is the output of the rule it stands beside, and if the rule were removed from the library the plate would change or refuse to exist. The reader who distrusts a claim is invited to distrust the plate, recompose, and watch the plate come back. The demonstrations run from page {page:d1} to page {page:d10}; the commissions, with their programmes printed whole, begin on page {page:com1code}.

## One leading, one point, one page of drift

The register is not a preference about neatness; it is arithmetic, and arithmetic compounds. Demonstration 1 sets the same paragraph twice against the same 12 point lattice: once at 9 on 3, where the line height equals the module and every baseline lands on a lattice line from the first to the last, and once at 9 on 4, one point over, where the first baseline lands true and every line after it adds a point of error (Demonstration 1). Nothing about the second setting looks wrong at line two. By the foot of the column it is adrift by more than a whole line, and a second column set beside it would shear against it visibly. This is why the type system refuses an off-module role at construction rather than warning about it at page time: a one point error is invisible exactly as long as it is cheap to fix.

## The column decides the face

Chapter 2 stated the dependency: measure first, then size, seven to ten words a line (MB pp.18, 30-31, 57). Demonstration 2 sets one paragraph at one size across three measures (Demonstration 2). In the narrow column the 9 point face manages about four words a line and the setting falls apart into stripes; in the wide column it carries thirteen and the eye loses the return; in the middle column it carries eight and reads. The lesson is directional. The column width is given by the grid, so the face must be chosen to suit it, and sizeForMeasure exists so that the choice is a computation, printed with its words-per-line count, rather than a squint.

# THE SETTING, DEMONSTRATED

## What justification costs, and where the cost goes

A justified column buys two straight edges, and pays for them in word spaces. The only question is whether the payment is spread or dumped. Demonstration 3 sets the same paragraph twice at the same measure (Demonstration 3): once broken greedily, line by line with no look-ahead, and once by the Knuth-Plass algorithm the library borrows, which breaks the whole paragraph at once and distributes the strain. The mean deviation of the greedy setting's spaces from the natural space is roughly twice that of the paragraph-at-once setting, and the number is printed beneath each column because a typographic argument that will not state its measurements is a mood. The library's elastic limits, 0.55 to 4 times the natural space, bound the worst line in either case; a line that cannot be set within them is left ragged, which is a report, not a failure.

# THE SEARCH, DEMONSTRATED

## Four seeds, four pages, one law

Demonstration 4 composes one small page four times, changing nothing but the seed (Demonstration 4). The manuscript is the same, the grid is the same, the pictures are the same sizes from the same graded set. The pages differ in everything the rules leave open: which band the pictures sit on, which column the text enters, where the white space pools. This is the entire thesis of the library at panel size. A programme that produced one page would be a layout; a programme that produced arbitrary pages would be noise. The claim defended here is the middle one: the seeds walk a space whose every point is legal, and the reader may hold all four pages to every rule in Part One.

## The weights are load-bearing

Chapter 8 published the harmony weights and called them the taste of the system. Demonstration 5 removes them (Demonstration 5). The left page is composed under the shipped weights; the right page is the same commission with every relational cost set to zero, so that the beam scores placements only by their distance from the anchor. The right page is legal. Every picture sits in whole fields on the register; nothing overlaps; a rule-checker would pass it. It is also visibly worse: sizes multiply, pictures relate to nothing, the page has no bands. This is the strongest available argument that the weights do work: not that removing them breaks the rules, but that removing them keeps the rules and loses the page.

## The disposition is a decision, made once

Demonstration 6 composes the same page three times with the band choice pinned: pictures on the top band, the middle band, the foot band (Demonstration 6). In ordinary composition the seed draws this disposition once per page and the beam pulls placements toward it; here the draw is forced so the pull is visible. The point is architectural. Variety in this library does not come from loosening the rules; it comes from a small set of page-level decisions, made before any picture is placed, that the rules then serve. Coherence per page, variety across pages.

# THE PICTURE, DEMONSTRATED

## The crop is a confession

A picture placed into fields that do not share its proportions must lose material or keep it. Demonstration 7 shows both policies on the same commission (Demonstration 7): on the left the default, in which the picture keeps its aspect, hangs from the head of its fields at full width, and its caption follows its true edge; on the right the opt-in, fit set to cover, in which the picture fills the fields exactly and surrenders its margins to the crop. The default is the law stated in Chapter 6 and it exists because of what this manual's plates are: pages. A cropped photograph is a photograph; a cropped page is a misquotation. Cover remains available for material that can afford it, and asking for it in the source is the confession the law requires.

## A chart is text that learned to stand up

Demonstration 8 draws a statistic under the baseline lattice (Demonstration 8). Every bar is a whole number of text lines tall, by construction rather than by rounding: the chart item quantises its values to the line and prints beside prose without a seam, because bar and body answer to the same unit (MB pp.14, 58-59). The lattice is drawn through the panel so the reader can audit the claim bar by bar. A chart whose bars land between lines would be a picture of numbers; this one is typography.

# THE MARGIN, DEMONSTRATED

## The white is specified

Margins in this library are not the leftover after content; they are set first, and two constructions from the canon are drawn in Demonstration 9 (Demonstration 9). The first gives the type area half the paper's area, the second a third, both with margins in the advisory proportions in which the inner margin is narrowest, the head next, and the tail deepest, so the type area floats high and the page does not look as though its contents were about to fall out of it (MB p.51). The construction is printed with its arithmetic because marginsForAreaFraction is a function, and a function's output belongs in its documentation.

# THE DIRECTION, DEMONSTRATED

## The mirror is exact

Demonstration 10 sets a short passage twice: Latin left to right, Arabic right to left (Demonstration 10). Under direction rtl the first column is the rightmost, the first-line indent falls on the right, the ragged edge falls on the left, and justification stretches the same elastic spaces between the same limits. Nothing else changes, and that is the demonstration: direction in this library is a reading order, not a second engine. The Arabic is measured shaped, in a real browser, because the width of a joined word is a property of its drawn form and of nothing else.

# THE APPARATUS, DEMONSTRATED

## The paragraph announces itself

Müller-Brockmann names the lawful ways a paragraph may declare its own beginning: the empty line, the indented first line, the initial (MB p.34). Demonstration 11 sets the same three paragraphs under the first two devices (Demonstration 11). Under the empty line the page spends a whole line of its register on each seam and reads airily; under the indent the paragraphs set solid and the seam costs one em of the first line. Neither is free and neither is wrong; the option is paragraphDevice, and the indent's em is itself an option, defaulting to the body size. What is not offered is a half-line of space, for the reason Part One made structural: there is no such distance on the page.

## The title stands on its apparatus

A title is not a large paragraph. It owns a face, whole slots of the register, a hairline if asked, and a rest zone of whole empty lines that gives it its importance (MB pp.46-47, 69-70). Demonstration 12 sets the same chapter opening twice (Demonstration 12): once with its apparatus, the rule under the line and the rest zone after it, and once stripped, the title crowded by its own text at the ordinary line spacing. The stripped version wastes nothing and says nothing. The rest zone is the typographic equivalent of pausing before speaking, and it is specified in whole lines because every pause on this page is.

## The quote fills its field

A pull quote occupies grid fields exactly as a picture does, and like a picture it must fill them. Demonstration 13 shows the fitting (Demonstration 13): on the left the library's sizing, the largest face whose broken lines fill the field, centred on whole lines; on the right the same quote with the fitting ceiling forced low, so the words sit small in the top corner of a dead field. The right panel is what a naive implementation produces and what quoteFit exists to prevent: a field is a claim on the reader's attention, and a claim half-occupied is half-retracted.

## The bleed is licensed, not taken

A picture that reaches the edge of the type area may be carried off the edge of the paper; MB reserves the device for plates that must be monumental (p.39), and the library grants it only on the sides the picture already touches. Demonstration 14 composes the same commission twice (Demonstration 14): once contained, once with bleed granted, the picture running through the margin to the trim. The rule to notice is the license's condition. A picture in the middle of the page asking to bleed is refused by geometry, because bleed in this library is an extension of an edge already reached, never a teleport to one.

# THE ERRORS, QUOTED

A library's error messages are its posture under stress, and this one was written to teach at the moment of refusal. The messages below are quoted verbatim; each is thrown before any page exists, because the cheapest place to catch a typographic error is prior to typography.
^ Quoted from the very build of the library that composed this copy; if the wording changes, this page changes with it.

## The register refused

Ask the type system for a role whose line height misses the module and it answers with the two nearest settings that do not:

>>> Type system breaks baseline register: head: line height 18pt (10pt + 8pt) does not register with the 8pt module. Every distance on the page is a multiple of one module, so line heights must divide it or be divided by it (MB pp.59, 66). Nearest legal settings for 10pt: 10/6 (line 16), 10/14 (line 24).

The error happened, in this exact form, to the author of this manual while setting the Arabic essay on the shelf, and the correction it named is the one the published book uses. The manual reports this as a satisfied customer.

## The geometry refused

A grid whose type area cannot hold its rows in whole lines is refused at construction:

>>> Type area too shallow for 8 field rows at 12pt lines

There is no partial acceptance and no silent shrinking of the demand. The caller asked for eight rows; the page can honestly hold fewer; the library declines to pretend otherwise and says how the demand and the page disagree.

## The citizenship refused

A figure whose anchor does not occur in the story is an orphan, and orphans are refused before placement:

>>> Figure plate-3: anchor "(Plate 3)" not found in story

The anchor is the figure's citizenship in the text. A picture that cannot say which sentence it belongs to would be placed by accident and would travel when the text reflows; the library prefers the author find out at compose time, in one line, with the figure named.

# NINE BOOKS, NINE PROOFS

The library's shelf is its evidence locker, and each volume on it was composed to prove a capability under load. One page of each is entered here, with the claim it carries. Every seed is on record and every book can be recomposed from it.

## The Margin

A square book made to exercise the difficult things at once: pull quotes occupying grid fields, rotated marginal text, justified setting, dropped initials with derived wells (Case 1). Its proof is coexistence: each device is easy alone and the page holds all of them on one register.

## The Numeral

The first book set with the full title apparatus: chapter numerals on three lines, titles over hairlines, italic subtitles, bold heads, in a face with old-style figures (Case 2). Its proof is the register across sizes: five roles, one module, no baseline broken.

## The Centering

An all-DIN book with a marginal caption column, signal numerals, duotone plates, and bleeds (Case 3). Its proof is the caption canon: captions beside their pictures, top edges level, never printing over one another.

## Against Tables

An essay on statistical drawing whose charts are drawn by the library, bars a whole number of text lines tall, charting the book's own body (Case 4). Its proof is the chart item as a grid citizen, demonstrated at book length rather than panel length.

## Stilleven

Twenty plates of Dutch flower pieces on a dark ground, drop caps, marginal captions, widow control (Case 5). Its proof is the beam under pressure: many pictures, few sizes, pages that hold together for forty leaves.

## Stilleven, edition B

The same manuscript and the same pictures on a landscape grid in another face (Case 6). Its proof is the thesis of the whole library: one argument, two typographies, no hand-work between them. The words did not change; the programme did.

## The Field

An essay on where the grid came from, illustrated by grids the library drew about itself (Case 7). Its proof is self-reference done soberly: the plates are outputs of the machinery the prose describes, which is the method this manual's Part Two adopted.

## The Dot and the Grid

The Arabic essay: right-to-left composition, measured shaped in a real browser, folios in Arabic-Indic numerals, plates from the manuscript tradition (Case 8). Its proof is direction as a first-class option, and it found and fixed the caption's bidi conduct on the way, which is what proofs are for.

## Bauhaus

The bilingual book: German on the left half of every sheet, English on the right, one register for both, chapters resynchronising on fresh leaves (Case 9). Its proof is the construction of the book this library is built from, reproduced by composition rather than homage.

# SIX COMMISSIONS, SOURCE AND ALL

Documentation that shows results without programmes asks for trust, and documentation that shows programmes without results asks for imagination. This part declines both requests. Each commission below is an ordinary function. The manual prints its source by reading the function object, then calls it and prints the return value beside the listing, so the code and the page cannot disagree: they are one object, read twice. The reader may retype any of them against the interface printed at the back of this volume.
^ Function.prototype.toString is specified to return the source text of the function; the manual leans on the specification, which is what specifications are for.

##! A concert bill

Five items, one grid, no composer (Commission 1). The smallest useful programme: fields taken by coordinates, a display line, a rule, a text block, a red field two rows deep. Everything a poster needs is already in the grid; the composer exists for the pages a poster does not have.

##! An essay page

The composer at page one (Commission 2). Two columns, a figure anchored to a phrase of its own manuscript, the caption on the picture, justification within the elastic limits, indents for the seams. The manuscript of this page is the paragraph printed on it, which the reader is invited to verify.

##! A chapter opening

The title apparatus, ordered rather than drawn (Commission 3). A numeral role, a chapter role over its hairline, a rest zone of whole lines, and a type system of module nine holding all of it to one register. Six lines of programme; the rest is Chapter 5.

##! A statistic

The chart as a grid citizen (Commission 4). Four values, quantised to whole text lines, drawn on the same lattice as the prose and printed with the baselines showing so the quantisation can be checked by eye.

##! A page that reads right to left

Direction as one option among the others (Commission 5). The same composer, the same limits, the mirror exact; the Arabic is measured shaped in the browser this manual is composing in.

##! A dominant picture

The hero disposition, requested with certainty (Commission 6). Müller-Brockmann permits one picture to dominate the page, and the request is made once, page-level, before placement; the beam then serves it, and the small picture pays rent to the large one under the harmony weights.

# THE CANON, PAGE BY PAGE

What follows is the canon the library executes, each rule with its citation. The list is printed in the manual for the same reason the interface is: a library that claims to compile a book owes its reader the page numbers.

No half lines in typography: every vertical distance is whole lines (MB pp.58-59). Field height is a whole number of text lines, and the gutters between fields are whole empty lines (MB pp.64, 134). The narrower the column, the smaller the typeface (MB p.57). Seven to ten words a line, 8 to 12 point for the text of books (MB pp.18, 30-31).

Cross-size register: every style's line height meets one module (MB pp.59, 66). A picture's width matches the width of a column of text (MB p.63). The band under a captioned picture grows in whole body lines (MB p.64). Captions belong in the caption column, beside their picture (MB pp.63, 87, 120). The margin column sits at the outer edge, and mirrors (MB p.55).

Few graded picture sizes, and one picture may dominate (MB pp.11, 70). The type area floats high: mass may not sink (MB p.51). Lines may be set flush right and left, but never the last (MB p.80). Statistics take the size of one to four grid fields, so a chart's bars are whole text lines (MB pp.14, 58-59).

A title is set in its own face, on whole slots of the register, in one of eight canonical placements (MB pp.46-47, 87). Empty spaces around titles are whole lines; the rest zone gives a title its importance (MB pp.69-70). A paragraph announces itself by an empty line, an indented first line, or an initial (MB pp.34, 36). The centred axis is one of the six settings of text (MB p.79). A cut-out is tied down by a tint beneath, a field border, bracketing rules, or an overprint (MB p.98).

The type area may stand in a 1:2 relation to the paper area, with wide spines for thick books (MB p.51). The mobile grid: one unit count, many simultaneous divisions (KG pp.58-61). The morphological box: the parameter space, enumerated (KG p.59). Instead of solutions for problems, programmes for solutions (KG, 1964, the sentence this library is a compilation of).

# EVERY OPTION, ACCOUNTED FOR

composeDocument takes one options object. Every key is listed here with its default and its reason, because an option that appears only in the type declarations is an option the reader will meet for the first time in a failure.

## grid

A geometry, or a function of the page number and side that returns one. Bound work alternates rectos and versos and the margins mirror at the spine, so a function is the honest form; a single geometry is accepted for unbound leaves.

## styles

The roles of the type system: body is required, and any role a paragraph names must exist. Roles arrive pre-checked by typeSystem, so an illegal line height cannot reach the composer.

## story

A string for one continuous flow, or an array of paragraphs with roles, rules, space before and after in whole lines, keep-with-next, page breaks, initials, and quotes. The array form is the book form.

## figures

Anchored pictures: each names the substring of the story it belongs beside, its graded sizes in whole fields, and optionally its aspect, caption, frame devices, bleed, chart data, or full-page claim. Placement is the beam's; citizenship is the anchor's.

## seed

The string from which every open decision is drawn. Same seed, same book, forever; the default is the word doc, and changing it is the first thing a reader should try.

## folio

Start number and placement, or false. Folios sit on the register like everything else.

## textSpan and textSnap

How many grid columns one text column occupies, and whether figures snap to whole text columns. The book's own page sets two text columns on a four-column grid (MB p.87), and a picture that leaves a sliver of prose beside itself is the reason snapping defaults on when spans exceed one.

## harmony, anchorPull, dispositions, explore

The published taste: the relational weights of Chapter 8, the pull toward the anchor, the per-page band and dominance choices, and the softmax temperature of the search. All overridable, all disclosed, all demonstrated in Part Two.

## bodyAlign and justify

Ragged left or justified, and the elastic limits for word spaces as multiples of the natural space, shrink 0.55 and stretch 4 by default. The last line is never justified and no option makes it so.

## direction

ltr or rtl: the reading order for columns, indents, and ragged edges. Demonstrated above; measured shaped when the writing system requires it.

## paragraphDevice and indentWidth

The empty line or the first-line indent (MB p.34), and the em of the indent when indenting, defaulting to the body size.

## minSegmentLines

The shallowest strip of text the composer will fill, three lines by default, because two lines alone read as a fragment wherever they stand.

## marginCaptions

Captions move to the margin column when the page has one, and back under their pictures when told to stay.

## captionAir, titleRule, quoteFit

The breathing room around an under-caption before the band grows a line (MB p.64); the offset and weight of the hairline under a titled line (MB p.47, placement eight); the ceiling and leading of a pull quote fitted to its field.

## runningHead

True for the current chapter's title, a fixed string, or a function of the page number, side, and chapter. Set at the outer edge of the head margin, in the runningHead role if the type system has one and the caption role otherwise, on every page except chapter openings and the first. The head at the top of this page is this option at work.

## notes, on the paragraph

A paragraph may carry notes. The library numbers them across the book, appends the superscript marker to the paragraph's text before anything is measured, and sets the notes at the foot of the last text column of the page where the paragraph ends, above a short hairline, in the note role, else the caption. A note that cannot stand whole at the foot of its column is refused with the arithmetic stated; notes are never split across pages. The previous chapter carries two.

## the page token

Story text may carry the token page:figureId in curly braces, and it resolves to the page the figure lands on. Pages depend on the text and the text depends on the pages, so the library composes, substitutes, and recomposes until the numbers hold still. Unresolved ids are set as 00 and reported. The cross-references in the opening of Part Two are this token at work.

## report.contents and contentsLeaf

The report lists every chapter and head with the page it landed on, and contentsLeaf turns that list into a contents page: titles left, folios flush at the column edge. The contents leaf of this volume is set with it.

## title, titleRows, maxPages, ink

The optional opening title and its reserved rows; the runaway guard, fifty pages by default; and the ink, the default colour of everything not otherwise coloured.

# CLOSING

The reader now possesses the specification, the demonstrations, the canon with its page numbers, the accounting of every option, the interface in full, and the names of the tests that hold it all in place. Nothing about this volume is exempt from itself: it was composed by the machinery it documents, from the seed printed in its colophon, and every claim in it can be re-run. The manual considers that the only binding kind of documentation, and is composed accordingly.
`;

// chapter plates: a real page for every claim, source and seed on record
export const PLATE_PICKS = [
  { cue: 1,  match: 'charts/charts-02',   caption: 'Georgia 9 on 12, whole points throughout. From AGAINST TABLES, seed tables-1.' },
  { cue: 2,  match: 'numeral/numeral-02', caption: 'Four roles, one register: numeral, title, body, caption. From THE NUMERAL, seed numeral-3.' },
  { cue: 3,  match: 'centering/modern-02',caption: 'The golden canon scaled to its page. From THE CENTERING, modern edition.' },
  { cue: 4,  match: 'out/mb32',           caption: 'The 32-field preset beside its source: MB p.88, field for field.' },
  { cue: 5,  match: 'book/essay-05',      caption: 'The measure changing where the plates intrude. From STILLEVEN, seed stilleven-essay-1.' },
  { cue: 6,  match: 'margin/margin-03',   caption: 'A dropped initial with its derived well. From THE MARGIN.' },
  { cue: 7,  match: 'numeral/numeral-05', caption: 'A title over its hairline, placement example 8. From THE NUMERAL.' },
  { cue: 8,  match: 'book/essay-07',      caption: 'Six figures placed by the beam under the stated weights. From STILLEVEN.' },
  { cue: 9,  match: 'centering/modern-05',caption: 'Marginal captions, top edges level with their plates. From THE CENTERING.' },
  { cue: 10, match: 'bloom/fodder-06',    caption: 'The cut-out apparatus: overprint and tint on one spread. From FODDER, seed fodder-2.' },
  { cue: 11, match: 'book/essayB-04',     caption: 'A bound spread with mirrored margins. From STILLEVEN, edition B.' },
  { cue: 12, match: 'shabaka/shabaka-02', caption: 'Measured, shaped, right to left. From THE GRID (Arabic), seed shabaka-1.' },
  { cue: 13, match: 'out/mobile-58-units',caption: 'The mobile grid at 58 units, computed. After KG pp.58-61.' },
];
