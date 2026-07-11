// FODDER — notes toward a catalogue of forty-five flowers.
//
// An essay about the author's own Flowers library (C:\Development\Art\Flowers):
// forty-five blooming flower heads on transparent ground, built as compositing
// stock for grids, waves, mandalas and kaleidoscopes. The facts come from the
// library's own README and pipeline scripts. The register is the industrial
// catalogue, which is the register Müller-Brockmann's cut-out apparatus was
// built for — his p.98 demonstration photograph is a pair of Eames chairs.
// Ours is a peony. The essay knows this is funny and does not smile.

const P = [];
const chapter = (n, title, sub) => {
  P.push({ text: String(n).padStart(2, '0'), role: 'numeral', pageBreak: true, spaceBefore: false, keepWithNext: true });
  P.push({ text: title, role: 'chapter', rule: true, spaceAfter: 1, keepWithNext: true });
  P.push({ text: sub, role: 'sub', spaceBefore: 1, spaceAfter: 2, keepWithNext: true });
};
const head = (t) => P.push({ text: t, role: 'head', spaceBefore: 2, keepWithNext: true });
const p = (t) => P.push(t);

// ─────────────────────────────── 01
chapter(1, 'THE PART, NOT THE PICTURE',
  'A library of forty-five flowers, considered as a parts catalogue.');

p(`There is a folder on a studio machine in which forty-five flowers are blooming. Each one blooms alone, on nothing: a painterly flower head, cut out against a transparent ground, opening from bud to full flower in about five seconds, and then stopping, ready to do it again for whoever asks. They are not pictures. Nobody will ever frame bloom-17. They are parts, in the strict industrial sense: components manufactured to tolerance, stocked in quantity, and meaningless until a design orders them into something (Plate 1).`);

p(`This document is therefore a parts catalogue, and it is set like one on purpose. The typographic register it borrows was perfected for exactly this job: the postwar Swiss designers built their grids to carry industrial matter, machine parts ranged in fields, specifications in columns, and when Josef Müller-Brockmann needed a demonstration photograph for the cut-out apparatus in his grid manual, he reached for a pair of Eames chairs. A chair, a flower head: the apparatus does not care. A cut-out is a cut-out, and it needs the same tying-down.`);

p(`The library began as eighty source paintings, flower heads in the Dutch manner on black grounds. Forty-five of them have so far been through the mill, and mill is the right word: each was relieved of its stem, flattened onto pure black, grown a bud it never had, and taught to open. A second set, painted on white, waits its turn in another folder. The catalogue you are holding documents the first production run.`);

// ─────────────────────────────── 02
chapter(2, 'FORTY-FIVE TOLERANCES',
  'Stem removed, ground flattened, head normalised to 88 per cent, centred.');

p(`Every part in a catalogue is a stack of tolerances, and a flower is no exception. The specification for one unit of this library reads as follows. The stem is removed, because a stem is a location: it roots the flower in a place and a direction, and a part must have neither. The background is flattened to a single value, so the matte can be pulled clean. The open head, the hero still of each unit, is normalised to 88 per cent of frame and centred, because a compositor reaching for flower thirty-one must be able to trust that it occupies the same field as flower seven (Plate 3). Uniformity of this kind is not aesthetic timidity. It is what makes the parts interchangeable, and interchangeability is the entire point of a library.`);

p(`The mill itself is a short chain of machines. An image model does the surgery, taking the stem off and closing the wound as a painter would, in the flower's own manner; the same model manufactures the bud, a closed version of a flower that was only ever painted open, which is to say it invents each flower's own past (Plate 2). A video model then grows the bud into the painted head, and an interpolator smooths the growth into about five seconds of bloom. The whole production run, forty-five flowers from surgery to finished stock, cost roughly twenty dollars of machine time, a number quoted here in the honest tradition of the catalogue, which always prints the price.`);

head('The hero still');

p(`Each unit ships in three states: the bud, the open head, and the bloom that connects them. The open head is the one the catalogue photographs, the way a chair is photographed assembled rather than as a bag of screws (Plate 4). But the working asset is the motion between the states, and the motion was manufactured to a specification as strict as the framing. It runs one way. It does not loop, does not hold, does not ease at the ends. That austerity is the subject of the next chapter, because it is the most deliberate tolerance in the whole specification.`);

// ─────────────────────────────── 03
chapter(3, 'ONE WAY ONLY',
  'The bloom runs from bud to open and never back. This is a decision.');

p(`It would have been easy to make these flowers loop. Every tool in the chain would rather they did; a looping bloom is a finished, satisfying object, a little screensaver of a thing you can watch forever. The library refuses, and ships every bloom as a single one-way run, bud to open, five seconds, stop (Plate 5). The refusal is the most important engineering decision in the folder, and the reason is written in the README with the bluntness of a datasheet: timing, holds and looping are controlled downstream, in the actual piece.`);

p(`What that sentence understands is the difference between a part and a performance. A looping flower has already decided its own choreography: when it breathes, how long it rests, what its tempo is. Put twelve of them in a grid and you have twelve soloists ignoring one another. A one-way bloom decides nothing. It is pure potential motion, a phrase that the composition downstream can play forward, backward, held, staggered across a wave, or frozen at any instant, in whatever time signature the piece demands (Plate 6). The asset stays mute so that the artwork can speak.`);

p(`There is a name for material like this in every art that has it. Music calls it a sample; architecture calls it a module; the kitchen calls it mise en place. The generative arts have not quite settled on a word, and the folder under discussion uses the unglamorous one that this essay has taken for its title. What the word lacks in dignity it repays in accuracy: fodder is what you lay in so that some future appetite, whose shape you do not yet know, will find the larder full.`);

// ─────────────────────────────── 04
chapter(4, 'TYING THE CUT-OUT DOWN',
  'Four devices from the grid manual, demonstrated on their own illustrations.');

p(`A cut-out has no edges, and that is its problem. A photograph that fills a rectangle is tied into the grid by its own boundary; every side agrees with a field line, and the page holds it. A silhouetted flower touches the grid nowhere. Left alone on the page it floats, optically unmoored, related to nothing, which is precisely the fault the grid exists to prevent. Müller-Brockmann, writing about industrial advertising, prescribed the remedies, and every picture in this chapter is taking its own medicine.`);

p(`The first device is the one under most of the plates in this catalogue: an area of colour laid beneath the cut-out, sized exactly to grid fields. The colour area has edges where the flower has none, so the field takes hold of the colour and the colour takes hold of the flower, which is, in his words, firmly tied into the grid and aligned with it in depth and on the sides (Plate 7). The second is the line border drawn to the field's own dimensions, a drawn edge where no photographic edge exists. The third brackets the field with rules above and below, a shelf for the part to sit on (Plate 2 sits on one). The fourth is the loudest: an area of colour printed over the photograph itself, to make it stand out and look dominant (Plate 8). He adds, with the economy of a man pricing a print run, that where four-colour reproduction is too dear, a solid tint is the next best solution. The catalogue register again: even the aesthetics come with a cost column.`);

p(`Notice what all four devices have in common. None of them touches the flower. The surgery of chapter two changed the part; these change only its mounting. That distinction is the whole discipline of the grid in one small lesson: the page does not ask its contents to deform, it builds them a fixture, and the fixture is what aligns (Plate 9).`);

// ─────────────────────────────── 05
chapter(5, 'WHAT THE LARDER IS FOR',
  'Grids, waves, mandalas, kaleidoscopes: the futures a part is stocked against.');

p(`The README states the library's destiny in a parenthesis: building blocks for composited pieces, grids, waves, mandalas, kaleidoscopes. None of those pieces exists yet. That is not a gap in the plan; it is the plan. A library is a bet placed on one's own future appetite, and it is a peculiar kind of self-portrait: it records not what the artist has made but what she suspects she will want. Forty-five flowers that open on command, in any order, at any tempo, on any ground, are the raw material of a hundred pieces and the finished form of none.`);

p(`This is also, quietly, the same wager this typesetting system makes, which is why the two projects keep finding themselves in the same room. A library of blooms and a library of layout rules are both refusals of the one-off: both spend their effort above the individual artefact, on the space of artefacts, trusting a later selection, a seed, a composition, an appetite, to reach in and pull one out. The flower does not know what mandala it will join. The rule does not know what page it will govern. Both are content to wait, exactly as stock waits, dimensioned, tolerated, catalogued (Plate 10).`);

p(`So this document closes the way catalogues close, with the stock list and an invitation to order. Forty-five units, transparent ground, bud and hero still included, bloom five seconds one way, tolerances as specified in chapter two. The second production run, the flowers on white, is in preparation. The mandalas are expected to follow, and when they arrive, nothing in them will need to be painted, because the painting is already done and sitting in the larder, opening on command, forty-five times over.`);

export const FODDER = P;

export const CAPTIONS = [
  'Plate 1. Unit 02. One part, transparent ground, awaiting an order.',
  'Plate 2. Unit 40 in four states, bud to open. The bracket rules are device three.',
  'Plate 3. Unit 17 in the line border, device two: a drawn edge where no photographic edge exists.',
  'Plate 4. Unit 11, hero still, normalised to 88 per cent and centred.',
  'Plate 5. Unit 61. Five seconds, one way, stop.',
  'Plate 6. Unit 19. The asset stays mute so the artwork can speak.',
  'Plate 7. Unit 05 on its colour area: tied into the grid, aligned in depth and on the sides.',
  'Plate 8. Unit 38 under an overprinted tint, device four: dominant.',
  'Plate 9. Unit 73. The fixture aligns; the part is untouched.',
  'Plate 10. Unit 40, open. Stock, waiting.',
];
