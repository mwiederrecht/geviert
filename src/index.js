// geviert — parameterized graphic design on Swiss grid systems.
// das Geviert: the em quad, typography's square module.

export * from './units.js';
export { lineDivisions, columnWidth, mobileWidths, gerstnerNumber } from './divisions.js';
export { MARGIN_CANONS, marginsFromRatio, marginsForAreaFraction, typeArea, marginAdvisories } from './typearea.js';
export { grid, presets } from './grid.js';
export { mobileGrid } from './mobile.js';
export { field, align, below, above, whitespace, distinctSizes } from './constraints.js';
export { programme } from './programme.js';
export { scoreLayout, DEFAULT_WEIGHTS } from './score.js';
export { Rand, xmur3, sfc32 } from './random.js';
export { renderSVG } from './render/svg.js';
export { renderPage } from './render/page.js';
export { renderDOM } from './render/dom.js';
export { setMeasurer, getMeasurer, setBoxMetrics, getBoxMetrics, measureFromTables } from './type.js';
export { style, typeSystem, measure, breakLines, breakVariable, wordsPerLine, fontMetrics, registerFont, fontFaceCSS, dropCap, sizeForMeasure, setGreedyBreaker } from './type.js';
export { breakParagraph, KP_DEFAULTS } from './linebreak.js';
export { setHyphenator, getHyphenator, syllablesFrom, breakPoints, HYPHEN_RULES } from './hyphenate.js';
export { morphologicalBox, GERSTNER_TYPOGRAM } from './box.js';
export { compoundProgramme, cfield, calign, cbelow, cabove, cwhitespace } from './compound.js';
export { flowText, flowParagraphs, breakIndented, initialIndents, story, sentenceEnds, rejoin } from './flow.js';
export { composeDocument } from './document.js';
export { justifiedRows } from './gallery.js';
export { programmes } from './programmes.js';
export { folio, captionBelow, subtitleSlot, captionFit, gutterCaption, figure, contentsLeaf } from './helpers.js';
export { mobileProgramme, mfield, malign, mbelow, mabove, mwhitespace } from './mobileProgramme.js';
export { useBrowserFonts, pageFromElement } from './browser.js';
