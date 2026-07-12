// THE GEVIERT MANUAL — the library's account of itself, at book length.
//
//   node tools/build-manual.mjs site/public/manual.html --embed   (the live book)
//   node tools/build-manual.mjs examples/out/manual/_print.html --print
//
// Grid Systems in Generative Design: A composition manual for programmers,
// typographers and seeded machines. Set on the library's rendering of MB's own
// page (A4, four columns, eight rows, grotesque body 9/12, two text columns),
// with a red matrix cover after his. The volume contains: ten chapters of
// specification, thirteen chapter plates, a specimen section reproducing pages
// from every book the library has composed (each with source and seed), the
// complete public API set in monospace, the test suite by name, and the canon
// table. If it can be said about the library, this book says it.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { MANUAL, PLATE_PICKS } from '../examples/manual/manual-text.mjs';

const out = process.argv[2] ?? 'manual.html';
const embed = process.argv.includes('--embed');
const print = process.argv.includes('--print');

const lib = readFileSync('dist/geviert.min.js', 'utf8');
const manifest = JSON.parse(readFileSync('site/public/manual-plates/manifest.json', 'utf8'));

// ── parse the manuscript into paragraphs with roles ──
const story = [];
let chapterN = 0;
for (const block of MANUAL.split(/\n\n+/)) {
  const t = block.trim();
  if (!t) continue;
  if (t.startsWith('# ')) {
    chapterN++;
    story.push({ text: `${chapterN} ${t.slice(2)}`, role: 'chapter', rule: true,
      spaceAfter: 1, keepWithNext: true, pageBreak: chapterN > 1 });
  } else if (t.startsWith('## ')) {
    story.push({ text: t.slice(3), role: 'head', spaceBefore: 2, keepWithNext: true });
  } else if (t.startsWith('##! ')) {
    story.push({ text: t.slice(4), role: 'head', spaceBefore: 2, keepWithNext: true, pageBreak: true });
  } else if (t.startsWith('>>> ')) {
    story.push({ text: t.slice(4).replace(/\n/g, ' '), role: 'mono', spaceBefore: 1, spaceAfter: 1 });
  } else if (t.includes('\n^ ')) {
    const parts = t.split('\n^ ');
    story.push({ text: parts[0].replace(/\n/g, ' '), notes: parts.slice(1).map((n) => n.replace(/\n/g, ' ')) });
  } else {
    story.push(t.replace(/\n/g, ' '));
  }
}

// ── chapter plates from the specimen stock ──
const href = (file) => (print
  ? 'file:///' + process.cwd().replace(/\\/g, '/') + '/site/public/manual-plates/' + file
  : '/manual-plates/' + file);
// On the manual's sqrt2 lattice a 4x4 span IS an A-series portrait page, so
// every plate that is a page gets exactly the fields of its own proportion.
const ISO = Math.SQRT1_2;
const sizesFor = (aspect) => {
  if (Math.abs(aspect - ISO) < 0.02) return [{ cols: 4, rows: 4 }];
  if (aspect > 1.3) return [{ cols: 8, rows: 4 }, { cols: 4, rows: 2 }];
  if (Math.abs(aspect - 1) < 0.06) return [{ cols: 4, rows: 3 }];
  return [{ cols: 4, rows: 3 }];
};
const plates = PLATE_PICKS.map((p) => {
  const m = manifest.find((x) => x.source.includes(p.match));
  if (!m) throw new Error('no specimen matches ' + p.match);
  return { id: 'plate-' + p.cue, anchor: `(Plate ${p.cue})`,
    sizes: sizesFor(m.aspect), aspect: m.aspect,
    href: href(m.file), caption: `Plate ${p.cue}. ${p.caption}`, border: true, file: m.file };
});
const usedFiles = new Set(plates.map((p) => p.file));
const CASE_PICKS = [
  [1, 'margin/margin-04'], [2, 'numeral/numeral-03'], [3, 'centering/modern-03'],
  [4, 'charts/charts-04'], [5, 'book/essay-03'], [6, 'book/essayB-02'],
  [8, 'shabaka/shabaka-03'], [9, 'bauhaus/bauhaus-03'],
];
for (const [n, match] of CASE_PICKS) {
  const m = manifest.find((x) => x.source.includes(match));
  if (!m) throw new Error('no case page matches ' + match);
  plates.push({ id: 'case-' + n, anchor: `(Case ${n})`, sizes: sizesFor(m.aspect),
    aspect: m.aspect, href: href(m.file), border: true, file: m.file,
    caption: `Case ${n}. ` + m.source.replace('examples/out/', '') + ' · seed ' + m.seed });
}
// THE FIELD ships as a PDF only; its case page is the title leaf.
plates.push({ id: 'case-7', anchor: '(Case 7)', sizes: sizesFor(794 / 1123),
  aspect: 794 / 1123, border: true, file: null,
  href: print ? 'file:///' + process.cwd().replace(/\\/g, '/') + '/site/public/plates/field.jpg' : '/plates/field.jpg',
  caption: 'Case 7. THE FIELD, the title leaf, with its strip of field plates · seed seed-7' });


// ── the specimen section stock: everything else, two to a page ──

// ── the API, verbatim, wrapped for the mono measure ──
const dts = readFileSync('types/index.d.ts', 'utf8').split('\n').map((l) => l.replace(/\t/g, '  '));
const wrap = (line, max) => {
  const outLines = [];
  let l = line;
  while (l.length > max) { outLines.push(l.slice(0, max)); l = '    ' + l.slice(max); }
  outLines.push(l);
  return outLines;
};
const API_LINES = dts.flatMap((l) => wrap(l.trimEnd(), 88));

// ── the suite, by name ──
const TESTS = [];
for (const f of readdirSync('test')) {
  if (!f.endsWith('.test.js')) continue;
  const src = readFileSync('test/' + f, 'utf8');
  for (const m of src.matchAll(/^test\('([^']+)'/gm)) TESTS.push(m[1]);
}

const APP = String.raw`
const G = Geviert;
const STORY = __STORY__;
const PLATES = __PLATES__;
const API_LINES = __API__;
const TESTS = __TESTS__;
const HREFBASE = __HREFBASE__;

await G.useBrowserFonts({ families: {
  sans: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  mono: "Consolas, 'Cascadia Mono', monospace",
  ar: "'Sakkal Majalla', 'Traditional Arabic', 'Segoe UI', serif",
} });

const PAPER = '#f6f4ee', INK = '#1b1b1e', RED = '#c8102e', QUIET = '#8b887f';
const A4 = { w: 595.28, h: 841.89 };

// The book's own page, in our arithmetic: the module is 12, the body 9/3,
// titles semibold on two lines, captions 7/5 on the module.
const T = G.typeSystem({ module: 12, roles: {
  body: G.style(9, 3, { font: 'sans' }),
  display: G.style(16, 8, { font: 'sans', weight: 'bold' }),
  chapter: G.style(16, 8, { font: 'sans', weight: 'bold', color: RED }),
  head: G.style(9, 3, { font: 'sans', weight: 'bold' }),
  caption: G.style(7, 5, { font: 'sans' }),
  mono: G.style(7.5, 4.5, { font: 'mono' }),
} });
const R = T.roles;

// ── the √2 lattice ──
// The register fixes the vertical: fields of 6 lines, row gutter one line,
// so the row pitch is 84pt and any span of r rows is 84r-12 deep. The
// horizontal is continuous, so it takes the irrational part: column pitch =
// row pitch / √2, column gutter = row gutter / √2. Then EVERY SQUARE SPAN
// (c = c) has the proportion of the paper itself, 1:√2, exactly - gutters
// included - at every scale, the way the A-series halves into itself. Every
// plate in this volume that IS a page therefore stands in fields of its own
// proportion, and the generated plates are drawn at their span's exact ratio.
const LATTICE_W = 660 / Math.SQRT2;   // 8 columns: (8*84 - 12) / sqrt2
const makeGrid = ({ side }) => G.grid({
  page: A4, margins: { inner: 50, head: 46, outer: A4.w - 50 - LATTICE_W, tail: 80 },
  columns: 8, columnGutter: 12 / Math.SQRT2, line: R.body.lineHeight, rows: 8, rowGutterLines: 1, side,
});
const spanAspect = (c, r) => ((84 * c - 12) / Math.SQRT2) / (84 * r - 12);

// ── the demonstrations: plates the manual composes about itself, live ──
// Each is generated here, at composition time, by the machinery under
// discussion. No external file is referenced: text, rules, blocks, and the
// renderer's own grid and baseline instruments only. Change the rule in the
// library and the plate changes with it; that is the point of the part.
const DPAPER = '#f6f4ee';
const stripWH = (svg) => svg.replace(/ width="[^"]*" height="[^"]*"/, '');
function panelSVG(panels, W, H) {
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '">';
  s += '<rect width="' + W + '" height="' + H + '" fill="' + DPAPER + '"/>';
  for (const p of panels) {
    s += stripWH(p.svg).replace('<svg ', '<svg x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" ');
    s += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="none" stroke="#c9c5b8" stroke-width="0.7"/>';
    if (p.label) {
      const lines = Array.isArray(p.label) ? p.label : [p.label];
      lines.forEach((l, i) => {
        s += '<text x="' + p.x + '" y="' + (p.y + p.h + 14 + i * 11) + '" font-family="Helvetica, Arial, sans-serif" font-size="8.5" fill="#57544c">' + l + '</text>';
      });
    }
  }
  return s + '</svg>';
}
const duri = (svg) => 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);

const SAMPLE = 'The grid divides the type area into fields, and the field is the unit of every placement. A picture takes one field, or two, or four; a column of text takes a stack of them; and the white between takes whole empty lines, because the page has one vertical unit and everything on the page answers to it. This is the whole discipline. It is small enough to state in a paragraph and strict enough to hold a book together, and the reader is looking at its output at this moment.';
const SAMPLE2 = SAMPLE + ' ' + SAMPLE + ' ' + SAMPLE;
const DBODY = () => G.style(9, 3, { font: 'sans' });

function dPage(g, styles, story, opts, show) {
  const res = G.composeDocument(Object.assign({
    grid: () => g, styles, story, seed: 'demo', folio: false,
  }, opts));
  return G.renderPage(Object.assign({ grid: g, items: res.pages[0].items, background: DPAPER }, show || {}));
}
function dGrid(page, margins, cols, line, rows) {
  return G.grid({ page, margins, columns: cols, columnGutter: 8, line, rows, rowGutterLines: 1, side: 'right' });
}

const DEMOS = [];

// D1 · the register: 9/3 vs 9/4 against the same 12pt lattice
{
  const page = { w: 330, h: 430 }, mg = { inner: 18, head: 24, outer: 18, tail: 26 };
  const panel = (leading) => dPage(dGrid(page, mg, 1, 12, 3), { body: G.style(9, leading, { font: 'sans' }) },
    SAMPLE2, {}, { showBaselines: true });
  DEMOS.push({ id: 'd1', anchor: '(Demonstration 1)', border: true, aspect: 732 / 478,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: panel(3), x: 24, y: 16, w: 330, h: 430, label: 'a. 9 on 3: line 12, the module. Every baseline on the lattice, first to last.' },
      { svg: panel(4), x: 378, y: 16, w: 330, h: 430, label: 'b. 9 on 4: line 13 against the same lattice. One point per line, compounding.' },
    ], 732, 478)),
    caption: 'Demonstration 1. One paragraph, one 12 point lattice, two leadings. The lattice is drawn by the renderer; the drift is drawn by the arithmetic. The type system refuses setting b at construction.' });
}

// D2 · the measure decides: one face, three columns
{
  const st = DBODY();
  const mk = (w, h) => dPage(dGrid({ w: w + 36, h }, { inner: 18, head: 22, outer: 18, tail: 24 }, 1, 12, 3),
    { body: st }, SAMPLE, {}, {});
  const wpl = (w) => G.wordsPerLine(w, st).toFixed(1);
  const fit = G.sizeForMeasure(236);
  DEMOS.push({ id: 'd2', anchor: '(Demonstration 2)', border: true, aspect: 898 / 442,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: mk(92, 390), x: 22, y: 14, w: 128, h: 390, label: ['a. 92 pt: ' + wpl(92), 'words a line.'] },
      { svg: mk(236, 390), x: 172, y: 14, w: 272, h: 390, label: 'b. 236 pt: ' + wpl(236) + ' words a line. The column reads.' },
      { svg: mk(372, 390), x: 466, y: 14, w: 408, h: 390, label: ['c. 372 pt: ' + wpl(372) + ' words a line.', 'The eye loses the return.'] },
    ], 898, 442)),
    caption: 'Demonstration 2. One paragraph at 9 point across three measures. sizeForMeasure(236) answers: ' +
      fit.size + ' on ' + fit.leading + ', ' + fit.wordsPerLine.toFixed(1) + ' words a line, within the canon.' });
}

// D3 · justification: where the strain goes
{
  const st = DBODY(), W3 = 250;
  const meanStrain = (lines) => {
    let s = 0, n = 0;
    for (let i = 0; i < lines.length - 1; i++) { s += Math.abs(G.measure(lines[i], st) - W3) / W3; n++; }
    return n ? (100 * s / n) : 0;
  };
  const greedy = meanStrain(G.breakLines(SAMPLE2, W3, st));
  const kpRes = G.breakParagraph(SAMPLE2, function () { return W3; }, st);
  const kp = meanStrain(kpRes.lines ? kpRes.lines : kpRes);
  const page = { w: W3 + 36, h: 430 }, mg = { inner: 18, head: 22, outer: 18, tail: 24 };
  const panel = (align) => dPage(dGrid(page, mg, 1, 12, 3), { body: st }, SAMPLE2, { bodyAlign: align }, {});
  DEMOS.push({ id: 'd3', anchor: '(Demonstration 3)', border: true, aspect: 664 / 480,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: panel('left'), x: 24, y: 16, w: 286, h: 430, label: 'a. Ragged, greedy line breaks. Mean line-fill strain ' + greedy.toFixed(0) + '%.' },
      { svg: panel('justify'), x: 354, y: 16, w: 286, h: 430, label: 'b. Justified, paragraph-at-once breaks. Mean strain ' + kp.toFixed(0) + '%.' },
    ], 664, 480)),
    caption: 'Demonstration 3. The same paragraph, ragged and justified, with the strain measured and printed. The elastic limits, 0.55 to 4 of the natural space, bound the worst line in either setting.' });
}

// shared mini-page commission for the search demonstrations
const MINI = {
  grid: () => dGrid({ w: 298, h: 421 }, { inner: 14, head: 16, outer: 14, tail: 22 }, 3, 8, 4),
  styles: () => ({ body: G.style(6, 2, { font: 'sans' }), caption: G.style(5, 3, { font: 'sans' }) }),
  figs: () => ([
    { id: 'm1', seed: 'stone', sizes: [{ cols: 2, rows: 2 }, { cols: 1, rows: 1 }] },
    { id: 'm2', seed: 'leaf', sizes: [{ cols: 1, rows: 1 }, { cols: 1, rows: 2 }] },
    { id: 'm3', seed: 'sea', sizes: [{ cols: 1, rows: 1 }] },
  ]),
  page: (seed, extra) => dPage(MINI.grid(), MINI.styles(), SAMPLE2, Object.assign({ figures: MINI.figs(), seed }, extra || {}), { showGrid: true }),
};

// D4 · four seeds, one law
{
  const seeds = ['April', 'Mai', 'Juni', 'Juli'];
  const w = 250, h = 353;
  DEMOS.push({ id: 'd4', anchor: '(Demonstration 4)', border: true, aspect: 1116 / 402,
    sizes: [{ cols: 4, rows: 3 }, { cols: 4, rows: 2 }],
    href: duri(panelSVG(seeds.map((s, i) => (
      { svg: MINI.page(s), x: 22 + i * (w + 24), y: 16, w, h, label: 'seed ' + s })), 1116, 402)),
    caption: 'Demonstration 4. One commission, four seeds. Same manuscript, same grid, same graded picture sizes; every page legal, no page the same. The fields are drawn so the placements can be audited.' });
}

// D5 · the harmony weights, present and removed
{
  const w = 300, h = 424;
  DEMOS.push({ id: 'd5', anchor: '(Demonstration 5)', border: true, aspect: 700 / 474,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: MINI.page('weights'), x: 24, y: 16, w, h, label: 'a. The shipped weights: sizes repeat, edges shared, one band.' },
      { svg: MINI.page('weights', { harmony: { newSize: 0, sameBand: 0, sharedEdge: 0, stacked: 0, adrift: 0 }, explore: 0.9 }), x: 376, y: 16, w, h,
        label: 'b. Weights zeroed, same seed: legal on every rule, and worse.' },
    ], 700, 474)),
    caption: 'Demonstration 5. The relational weights removed, nothing else changed. The right page passes every hard rule and fails the eye, which is the argument for publishing the weights instead of hiding them.' });
}

// D6 · the disposition, pinned to each band
{
  const w = 236, h = 334;
  const pin = (band) => MINI.page('band', { dispositions: { bands: [band], bandPull: 3, heroChance: 0, heroPull: 1 } });
  DEMOS.push({ id: 'd6', anchor: '(Demonstration 6)', border: true, aspect: 852 / 384,
    sizes: [{ cols: 4, rows: 2 }, { cols: 4, rows: 3 }],
    href: duri(panelSVG([0, 1, 2].map((b, i) => (
      { svg: pin(b), x: 22 + i * (w + 30), y: 16, w, h, label: 'band ' + b })), 852, 384)),
    caption: 'Demonstration 6. The page-level band choice forced to the top, middle, and foot. In composition the seed draws this once per page; the beam then serves the decision.' });
}

// D7 · the crop, refused and confessed
{
  const w = 300, h = 424;
  const commission = (fit) => dPage(
    dGrid({ w: 298, h: 421 }, { inner: 14, head: 16, outer: 14, tail: 22 }, 2, 8, 4),
    { body: G.style(6, 2, { font: 'sans' }), caption: G.style(5, 3, { font: 'sans' }) },
    SAMPLE2,
    { figures: [{ id: 'c', seed: 'crop', aspect: 1.55, fit, tint: '#e3ddcb', sizes: [{ cols: 2, rows: 3 }],
      caption: 'the picture, aspect 1.55, in fields of another proportion' }], seed: 'd7' },
    { showGrid: true });
  DEMOS.push({ id: 'd7', anchor: '(Demonstration 7)', border: true, aspect: 700 / 474,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: commission(undefined), x: 24, y: 16, w, h, label: 'a. Default: proportion kept, hung from the head; the tint shows the fields.' },
      { svg: commission('cover'), x: 376, y: 16, w, h, label: 'b. fit: cover, by request: the fields filled, the margins surrendered.' },
    ], 700, 474)),
    caption: 'Demonstration 7. A picture of aspect 1.55 in fields that do not share it. The default keeps the picture whole and lets the caption follow its true edge; the crop must be asked for in the source.' });
}

// D8 · the chart on the lattice
{
  const g8 = dGrid({ w: 340, h: 300 }, { inner: 18, head: 20, outer: 18, tail: 24 }, 3, 10, 3);
  const svg8 = dPage(g8,
    { body: G.style(7, 3, { font: 'sans' }), caption: G.style(6, 4, { font: 'sans' }) },
    SAMPLE,
    { figures: [{ id: 'ch', chart: { data: [240, 225, 168, 157, 96] }, sizes: [{ cols: 3, rows: 2 }],
      caption: 'five values, quantised to whole lines' }], seed: 'd8' },
    { showBaselines: true });
  DEMOS.push({ id: 'd8', anchor: '(Demonstration 8)', border: true, aspect: 388 / 348,
    sizes: [{ cols: 2, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([{ svg: svg8, x: 24, y: 16, w: 340, h: 300,
      label: 'Bars a whole number of text lines tall, on the lattice they share with the prose.' }], 388, 348)),
    caption: 'Demonstration 8. A statistic drawn under the baseline lattice. Each bar ends on a line because the chart item quantises to the unit; the audit is visual and takes one glance per bar.' });
}

// D9 · the margins, constructed
{
  const page = { w: 298, h: 421 };
  const pan = (frac, name) => {
    const m = G.marginsForAreaFraction(page, { inner: 2, head: 3, outer: 4, tail: 6 }, frac);
    const ta = { x: m.inner, y: m.head, w: page.w - m.inner - m.outer, h: page.h - m.head - m.tail };
    return { m, svg: G.renderPage({ page, items: [
      { kind: 'block', rect: ta, fill: '#e0dbcb' },
      { kind: 'frame', rect: { x: 0.75, y: 0.75, w: page.w - 1.5, h: page.h - 1.5 }, width: 1, color: '#1b1b1e' },
      { kind: 'text', rect: { x: ta.x + 10, y: ta.y + 12, w: ta.w - 20, h: 80 }, style: G.style(8, 4, { font: 'sans' }), color: '#403e38',
        text: 'type area: ' + name + ' of the paper. inner ' + m.inner.toFixed(1) + ', head ' + m.head.toFixed(1) +
          ', outer ' + m.outer.toFixed(1) + ', tail ' + m.tail.toFixed(1) + ' pt, in the ratio 2:3:4:6.' },
    ], background: DPAPER }) };
  };
  const a = pan(0.5, 'half'), b = pan(1 / 3, 'a third');
  const w = 270, h = 381;
  DEMOS.push({ id: 'd9', anchor: '(Demonstration 9)', border: true, aspect: 640 / 430,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: a.svg, x: 24, y: 16, w, h, label: 'a. Type area = half the paper (MB p.51, diagram 1).' },
      { svg: b.svg, x: 346, y: 16, w, h, label: 'b. Type area = a third of the paper: the quiet page.' },
    ], 640, 430)),
    caption: 'Demonstration 9. marginsForAreaFraction solves the margins so the type area takes an exact fraction of the paper, in advisory proportions: inner narrowest, tail deepest, the mass floating high.' });
}

// D10 · the direction, mirrored exactly
{
  const EN = ['The first column is the leftmost, the indent falls on the left, and the ragged edge falls on the right, where the reading eye lets go of the line.',
    'Justification stretches the word spaces between the same elastic limits in either direction, and the last line is never justified.'];
  const AR = ['العمود الأول هو الأيمن، ومسافة أول السطر تقع على اليمين، والحافة المشرشرة تقع على اليسار حيث يترك البصر السطر.',
    'الضبط الكامل يمد المسافات بين الحدود المرنة نفسها في الاتجاهين، والسطر الأخير لا يُضبط أبدًا.'];
  const pan = (dir) => dPage(
    dGrid({ w: 330, h: 260 }, { inner: 18, head: 20, outer: 18, tail: 24 }, 2, 12, 3),
    { body: G.style(9, 3, { font: dir === 'rtl' ? 'ar' : 'sans' }) },
    dir === 'rtl' ? AR : EN,
    { direction: dir, bodyAlign: 'justify', paragraphDevice: 'indent', seed: 'd10' },
    { showGrid: true });
  DEMOS.push({ id: 'd10', anchor: '(Demonstration 10)', border: true, aspect: 760 / 322,
    sizes: [{ cols: 4, rows: 2 }, { cols: 4, rows: 3 }],
    href: duri(panelSVG([
      { svg: pan('ltr'), x: 24, y: 16, w: 330, h: 260, label: 'a. direction: ltr. First column left, indent left, rag right.' },
      { svg: pan('rtl'), x: 406, y: 16, w: 330, h: 260, label: 'b. direction: rtl. First column right, indent right, rag left. Measured shaped.' },
    ], 760, 322)),
    caption: 'Demonstration 10. The same rules read in the other direction. Columns, indents, ragged edges, and justification mirror exactly; nothing else in the library changes.' });
}

// D11 · the paragraph devices
{
  const paras = SAMPLE.split('. ').slice(0, 4).map(function (t) { return t + '.'; });
  const page = { w: 300, h: 400 }, mg = { inner: 18, head: 22, outer: 18, tail: 24 };
  const pan = (device) => dPage(dGrid(page, mg, 1, 12, 3), { body: DBODY() }, paras,
    { paragraphDevice: device, seed: 'd11' }, {});
  DEMOS.push({ id: 'd11', anchor: '(Demonstration 11)', border: true, aspect: 656 / 448,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: pan('line'), x: 24, y: 16, w: 280, h: 373, label: 'a. paragraphDevice: line. A whole line of the register per seam.' },
      { svg: pan('indent'), x: 350, y: 16, w: 280, h: 373, label: 'b. paragraphDevice: indent. Set solid; one em on the first line.' },
    ], 656, 448)),
    caption: 'Demonstration 11. The same paragraphs under the two devices of MB p.34. The seam costs a whole line or an em; the option chooses which, and no option buys a half line.' });
}

// D12 · the title apparatus, present and stripped
{
  const page = { w: 300, h: 400 }, mg = { inner: 18, head: 22, outer: 18, tail: 24 };
  const styles = () => ({ body: DBODY(), chapter: G.style(14, 10, { font: 'sans', weight: 'bold' }) });
  const pan = (dressed) => dPage(dGrid(page, mg, 1, 12, 3), styles(),
    [{ text: '4 THE REST ZONE', role: 'chapter', rule: dressed, spaceAfter: dressed ? 1 : 0, keepWithNext: true }]
      .concat(SAMPLE.split('. ').slice(0, 5).map(function (t) { return t + '.'; })),
    { paragraphDevice: 'indent', seed: 'd12' }, {});
  DEMOS.push({ id: 'd12', anchor: '(Demonstration 12)', border: true, aspect: 656 / 448,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: pan(true), x: 24, y: 16, w: 280, h: 373, label: 'a. The apparatus: whole slots, the hairline, the rest zone after.' },
      { svg: pan(false), x: 350, y: 16, w: 280, h: 373, label: 'b. Stripped: the title crowded by its own text.' },
    ], 656, 448)),
    caption: 'Demonstration 12. One chapter opening, dressed and stripped. The rest zone is specified in whole lines (MB pp.69-70), because every pause on the page is.' });
}

// D13 · the pull quote, fitted and starved
{
  const pan = (fit) => dPage(
    dGrid({ w: 298, h: 421 }, { inner: 14, head: 16, outer: 14, tail: 22 }, 2, 8, 4),
    { body: G.style(6, 2, { font: 'sans' }), display: G.style(11, 5, { font: 'sans', weight: 'bold' }), caption: G.style(5, 3, { font: 'sans' }) },
    SAMPLE2,
    { figures: [{ id: 'q', quote: 'A field is a claim on the reader’s attention.', sizes: [{ cols: 2, rows: 2 }] }],
      seed: 'd13', quoteFit: fit }, { showGrid: true });
  DEMOS.push({ id: 'd13', anchor: '(Demonstration 13)', border: true, aspect: 700 / 474,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: pan(undefined), x: 24, y: 16, w: 300, h: 424, label: 'a. quoteFit at the defaults: the largest face whose lines fill the field.' },
      { svg: pan({ ceiling: 0.8, leading: 0.28 }), x: 376, y: 16, w: 300, h: 424, label: 'b. The ceiling forced low: small words in a dead field.' },
    ], 700, 474)),
    caption: 'Demonstration 13. A pull quote occupies fields as a picture does, and must fill them. The right panel is the naive result the fitting exists to prevent.' });
}

// D14 · the bleed, contained and granted
{
  const pan = (bleed) => dPage(
    dGrid({ w: 298, h: 421 }, { inner: 14, head: 16, outer: 14, tail: 22 }, 2, 8, 4),
    { body: G.style(6, 2, { font: 'sans' }), caption: G.style(5, 3, { font: 'sans' }) },
    SAMPLE2,
    { figures: [{ id: 'b', seed: 'monument', sizes: [{ cols: 2, rows: 2 }], bleed }], seed: 'd14' },
    { showGrid: true });
  DEMOS.push({ id: 'd14', anchor: '(Demonstration 14)', border: true, aspect: 700 / 474,
    sizes: [{ cols: 4, rows: 3 }, { cols: 2, rows: 2 }],
    href: duri(panelSVG([
      { svg: pan(false), x: 24, y: 16, w: 300, h: 424, label: 'a. Contained: the picture ends at the type area.' },
      { svg: pan(true), x: 376, y: 16, w: 300, h: 424, label: 'b. Bleed granted, on the edges the picture already touches.' },
    ], 700, 474)),
    caption: 'Demonstration 14. The one licensed escape from the grid (MB p.39). The license extends an edge already reached; it never moves a picture to one.' });
}

// ── the commissions: programmes printed verbatim, executed on the spot ──
// Each commission is an ordinary function of G. Its source is printed as one
// plate via Function.prototype.toString, and its return value is rendered as
// the next, so the listing and the result cannot disagree: they are the same
// object, read twice.
const escXML = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function codePlate(fn) {
  const raw = fn.toString().split('\n');
  const lines = raw.slice(1, raw.length - 1).map(function (l) { return l.replace(/^  /, ''); });
  const maxLen = Math.max.apply(null, lines.map(function (l) { return l.length; }));
  const lh = 10.5, pad = 16, W = Math.max(340, pad * 2 + Math.ceil(maxLen * 4.62)), H = pad * 2 + lines.length * lh;
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '">';
  s += '<rect width="' + W + '" height="' + H + '" fill="#1e1e21"/>';
  lines.forEach(function (l, i) {
    s += '<text x="' + pad + '" y="' + (pad + 8 + i * lh) + '" font-family="Consolas, Menlo, monospace" font-size="7.6" xml:space="preserve" fill="' +
      (l.trim().startsWith('//') ? '#8b887f' : '#e8e5da') + '">' + escXML(l) + '</text>';
  });
  return { svg: s + '</svg>', aspect: W / H };
}
function addCommission(n, fn, resultAspect, resultCaption) {
  const code = codePlate(fn);
  DEMOS.push({ id: 'com' + n + 'code', anchor: '(Commission ' + n + ')', href: duri(code.svg), aspect: code.aspect,
    sizes: [{ cols: 2, rows: 4 }, { cols: 2, rows: 5 }, { cols: 2, rows: 3 }],
    caption: 'Commission ' + n + ', the programme. Printed from the function object itself; the plate opposite is its return value.' });
  const svg = fn();
  DEMOS.push({ id: 'com' + n + 'out', anchor: '(Commission ' + n + ')', href: duri(panelSVG([
    { svg, x: 14, y: 12, w: 300, h: 424 }], 328, 448)), aspect: 328 / 448, border: true,
    sizes: [{ cols: 2, rows: 4 }, { cols: 2, rows: 3 }],
    caption: 'Commission ' + n + ', the result. ' + resultCaption });
}

addCommission(1, function () {
  // a concert bill: one grid, five items, no composer
  const g = G.grid({ page: { w: 298, h: 421 },
    margins: { inner: 16, head: 18, outer: 16, tail: 26 },
    columns: 3, columnGutter: 8, line: 10, rows: 5, rowGutterLines: 1 });
  return G.renderPage({ grid: g, background: '#f6f4ee', items: [
    { kind: 'block', at: [0, 0, 3, 2], fill: '#c8102e' },
    { kind: 'text', at: [0, 2, 3, 1], text: 'the new music',
      style: G.style(24, 6, { font: 'sans', weight: 'bold' }) },
    { kind: 'rule', at: [0, 3, 2, 1], width: 1.5, color: '#c8102e' },
    { kind: 'text', at: [0, 3, 2, 2], style: G.style(8, 2, { font: 'sans' }),
      text: 'kammerorchester im saal. every distance on this bill is a whole number of ten point lines, including the red field, which is two rows of them.' },
  ] });
}, 328 / 448, 'A poster is a grid with opinions. The red field is two rows; the rule is placement eight; nothing is nudged.');

addCommission(2, function () {
  // an essay page: two columns, one anchored figure, one caption
  const g = G.grid({ page: { w: 298, h: 421 },
    margins: { inner: 16, head: 18, outer: 16, tail: 24 },
    columns: 2, columnGutter: 8, line: 8, rows: 4, rowGutterLines: 1 });
  const body = G.style(6, 2, { font: 'sans' });
  const text = 'The grid divides the type area into fields, and the field is ' +
    'the unit of every placement (Fig. 1). A picture takes one field, or two, ' +
    'or four; a column of text takes a stack of them; and the white between ' +
    'takes whole empty lines. This page was composed by the paragraph you are ' +
    'reading, which is also its manuscript, which is the joke, which is true.';
  return G.renderPage({ grid: g, background: '#f6f4ee',
    items: G.composeDocument({
      grid: () => g, styles: { body, caption: G.style(5, 3, { font: 'sans' }) },
      story: text + ' ' + text + ' ' + text, seed: 'essay',
      figures: [{ id: 'f1', anchor: '(Fig. 1)', seed: 'fig-one', border: true,
        sizes: [{ cols: 1, rows: 2 }], caption: 'Fig. 1. One field wide, two deep.' }],
      folio: false, bodyAlign: 'justify', paragraphDevice: 'indent',
    }).pages[0].items });
}, 328 / 448, 'The composer at work: anchored figure, justified columns, indents, the caption on the picture.');

addCommission(3, function () {
  // a chapter opening: numeral, title over its rule, rest zone, body
  const g = G.grid({ page: { w: 298, h: 421 },
    margins: { inner: 18, head: 20, outer: 18, tail: 26 },
    columns: 2, columnGutter: 8, line: 9, rows: 4, rowGutterLines: 1 });
  const T = G.typeSystem({ module: 9, roles: {
    body: G.style(7, 2, { font: 'sans' }),
    numeral: G.style(21, 6, { font: 'sans', weight: 'bold', color: '#c8102e' }),
    chapter: G.style(12, 6, { font: 'sans', weight: 'bold' }),
  } }).roles;
  const story = [
    { text: '4', role: 'numeral', keepWithNext: true, spaceBefore: false },
    { text: 'THE REST ZONE', role: 'chapter', rule: true, spaceAfter: 2, keepWithNext: true },
    'The module is nine points here, and the numeral, the title, the hairline, ' +
    'and the two empty lines after it all stand on it. Delete the rest zone and ' +
    'the title stops being an event; the manual demonstrated this two chapters ago.',
  ];
  return G.renderPage({ grid: g, background: '#f6f4ee',
    items: G.composeDocument({ grid: () => g, styles: T, story, seed: 'opening',
      folio: false, bodyAlign: 'justify', paragraphDevice: 'indent' }).pages[0].items });
}, 328 / 448, 'The title apparatus of Chapter 5, ordered by a six-line programme.');

addCommission(4, function () {
  // a statistic: bars a whole number of text lines tall
  const g = G.grid({ page: { w: 298, h: 421 },
    margins: { inner: 18, head: 20, outer: 18, tail: 26 },
    columns: 2, columnGutter: 8, line: 9, rows: 4, rowGutterLines: 1 });
  const body = G.style(7, 2, { font: 'sans' });
  const text = 'Rainfall by season, in the only unit this page has (Chart 1). ' +
    'The tallest bar is the type area speaking; the shortest is still a whole ' +
    'number of lines, because a chart that leaves the register is a picture ' +
    'of numbers rather than a statement in them.';
  return G.renderPage({ grid: g, background: '#f6f4ee', showBaselines: true,
    items: G.composeDocument({
      grid: () => g, styles: { body, caption: G.style(6, 3, { font: 'sans' }) },
      story: text + ' ' + text, seed: 'rain',
      figures: [{ id: 'c1', anchor: '(Chart 1)', sizes: [{ cols: 2, rows: 2 }],
        chart: { data: [96, 168, 240, 157] }, caption: 'Chart 1. Four seasons, whole lines.' }],
      folio: false, bodyAlign: 'justify', paragraphDevice: 'indent',
    }).pages[0].items });
}, 328 / 448, 'The chart on the lattice it shares with the prose; the baselines are drawn to be audited.');

addCommission(5, function () {
  // the same machinery, reading right to left
  const g = G.grid({ page: { w: 298, h: 421 },
    margins: { inner: 18, head: 20, outer: 18, tail: 26 },
    columns: 2, columnGutter: 10, line: 12, rows: 4, rowGutterLines: 1 });
  const story = [
    'العمود الأول هو الأيمن، والحافة المشرشرة تقع على اليسار، ومسافة أول السطر تقع على اليمين.',
    'البذرة نفسها تعيد الصفحة نفسها إلى الأبد، وهذه الصفحة برنامج من أحد عشر سطرًا.',
  ];
  return G.renderPage({ grid: g, background: '#f6f4ee',
    items: G.composeDocument({ grid: () => g, styles: { body: G.style(9, 3, { font: 'ar' }) },
      story, seed: 'rtl', folio: false, direction: 'rtl',
      bodyAlign: 'justify', paragraphDevice: 'indent' }).pages[0].items });
}, 328 / 448, 'Direction as an option: the first column is the rightmost, the indent on the right, measured shaped.');

addCommission(6, function () {
  // one dominant picture: the hero disposition, requested
  const g = G.grid({ page: { w: 298, h: 421 },
    margins: { inner: 14, head: 16, outer: 14, tail: 22 },
    columns: 3, columnGutter: 8, line: 8, rows: 4, rowGutterLines: 1 });
  const body = G.style(6, 2, { font: 'sans' });
  const text = 'One picture may dominate the page, and Müller-Brockmann permits ' +
    'it explicitly. The request is a disposition, made once for the page, ' +
    'before any placement: hero, always, with the type floating high beside it.';
  return G.renderPage({ grid: g, background: '#f6f4ee',
    items: G.composeDocument({
      grid: () => g, styles: { body, caption: G.style(5, 3, { font: 'sans' }) },
      story: text + ' ' + text + ' ' + text, seed: 'hero',
      figures: [
        { id: 'big', seed: 'monument', sizes: [{ cols: 2, rows: 3 }], caption: 'the dominant' },
        { id: 'small', seed: 'pebble', sizes: [{ cols: 1, rows: 1 }], caption: 'the dominated' },
      ],
      dispositions: { bands: [0], bandPull: 2, heroChance: 1, heroPull: 2 },
      folio: false, bodyAlign: 'justify', paragraphDevice: 'indent',
    }).pages[0].items });
}, 328 / 448, 'heroChance set to certainty: one picture dominates (MB p.70), and the small one relates to it or pays for not.');

// ── fit the generated plates to the lattice, exactly ──
// Each demonstration was drawn at whatever size its panels wanted. Here it is
// padded (never cropped, never scaled unevenly) to the exact aspect of a grid
// span, and assigned that span - so the plate fits its fields to the point.
// Spans use whole text columns (4 or 8 grid columns), so no sliver of prose
// is ever stranded beside a plate.
{
  const SPANS = [[4, 2], [4, 3], [4, 4], [4, 5], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6]];
  for (const d of DEMOS) {
    const svg = decodeURIComponent(d.href.slice('data:image/svg+xml;utf8,'.length));
    const vb = svg.match(/viewBox="0 0 ([0-9.]+) ([0-9.]+)"/);
    const W = +vb[1], H = +vb[2];
    let best = null;
    for (const [c, r] of SPANS) {
      const a = spanAspect(c, r);
      const W2 = Math.max(W, H * a), H2 = Math.max(H, W / a);
      const grow = (W2 * H2) / (W * H);
      if (!best || grow < best.grow) best = { c, r, a, W2, H2, grow };
    }
    const inner = stripWH(svg).replace('<svg ', '<svg x="' + ((best.W2 - W) / 2).toFixed(2) + '" y="' + ((best.H2 - H) / 2).toFixed(2) + '" width="' + W + '" height="' + H + '" ');
    d.href = duri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + best.W2.toFixed(2) + ' ' + best.H2.toFixed(2) + '">' +
      '<rect width="' + best.W2.toFixed(2) + '" height="' + best.H2.toFixed(2) + '" fill="' + DPAPER + '"/>' + inner + '</svg>');
    d.aspect = best.a;
    d.sizes = [{ cols: best.c, rows: best.r }];
  }
}

// ── compose the chapters ──
const t0 = performance.now();
const res = G.composeDocument({
  grid: makeGrid, styles: R, story: STORY, figures: PLATES.concat(DEMOS),
  seed: 'manual-1', folio: { start: 4, placement: 'outer' }, ink: INK, runningHead: true,
  bodyAlign: 'justify', textSpan: 4, aspectWeight: 0.4,
  paragraphDevice: 'indent', maxPages: 120,
});
const pages = res.pages;
console.log('manual report: fits', res.report.fits, '| unplaced:', res.report.figures.filter((f) => !f.placed).map((f) => f.id).join(',') || 'none', '| unresolved:', (res.report.unresolvedRefs ?? []).join(',') || 'none');



// ── helpers for hand-built leaves ──
const HAIR = 0.6;
function matrixItems(g, tone) {
  const ta = g.typeArea, items = [];
  for (const col of g.columns) for (const x of [col.x, col.x + col.w]) {
    items.push({ kind: 'block', rect: { x: x - HAIR / 2, y: ta.y, w: HAIR, h: ta.h }, fill: tone });
  }
  // every row edge, top AND bottom: the gutters appear as narrow bands and
  // the lattice closes at the foot instead of trailing off
  for (const row of g.rows) for (const y of [row.y, row.y + row.h]) {
    items.push({ kind: 'rule', rect: { x: ta.x, y, w: ta.w, h: 0 }, width: HAIR, color: tone });
  }
  return items;
}
let pageNo = pages.length ? pages[pages.length - 1].number : 3;
const foGrid = (side) => makeGrid({ side });
function leaf(side, items, numbered = true) {
  const g = foGrid(side);
  if (numbered) {
    pageNo++;
    items = [...items, G.folio(g, pageNo, { placement: 'outer', style: R.body, side })];
  }
  const pg = { number: numbered ? pageNo : 0, grid: g, side, items };
  for (const it of pg.items) if (it.kind === 'text' && !it.color) it.color = INK;
  return pg;
}

// ── cover: his construction, our arithmetic: white matrix on red, type hung ──
{
  const g = foGrid('right');
  const items = matrixItems(g, '#e05a5f');
  const hang = (c, r, w, h) => { const f = g.field(c, r, w, h); return { x: f.x, y: f.y + 10, w: f.w, h: f.h - 10 }; };
  // The title, set solid the way MB set his: two tight blocks hung from the
  // first row, lines a leading apart, the pairs a half line apart. The grid
  // rules the page; the title is one object standing on it.
  const TITLE = G.style(30, 6, { font: 'sans', weight: 'bold' });
  const T2 = G.style(30, 6, { font: 'sans' });
  const top = g.field(0, 0, 8, 4);
  ['Grid Programmes', 'in Generative Design'].forEach((t, i) => items.push(
    { kind: 'text', rect: { x: top.x, y: top.y + 10 + i * 36, w: top.w, h: 40 }, text: t, style: TITLE, color: '#fff' }));
  ['Geviert Programme', 'in der visuellen Gestaltung'].forEach((t, i) => items.push(
    { kind: 'text', rect: { x: top.x, y: top.y + 10 + 90 + i * 36, w: top.w, h: 40 }, text: t, style: T2, color: '#fff' }));
  items.push(
    { kind: 'text', rect: hang(0, 5, 6, 2), style: R.body, color: '#fff',
      text: 'A composition manual for programmers, typographers and seeded machines' },
    { kind: 'text', rect: hang(0, 7, 5, 1), style: R.body, color: '#fff', text: 'GEVIERT' },
  );
  pages.unshift({ number: 0, grid: g, side: 'right', items, cover: true });
}

// ── title leaf ──
pages.splice(1, 0, leaf('left', (() => {
  const g = foGrid('left');
  return [
    { kind: 'rule', rect: { x: g.typeArea.x, y: g.field(0, 1, 1, 1).y, w: g.typeArea.w, h: 0 }, width: 2, color: RED },
    { kind: 'text', rect: { ...g.field(0, 1, 8, 2), y: g.field(0, 1, 1, 1).y + 12 }, text: 'THE GEVIERT MANUAL',
      style: G.style(34, 14, { font: 'sans', weight: 'bold' }), color: INK },
    { kind: 'text', rect: g.field(0, 3, 6, 1), style: R.body, color: INK,
      text: 'The complete specification of the geviert composition library. Part One states the rules, with plates from the books the library has set; Part Two demonstrates them, with plates the manual composes about itself as it is composed; then the canon with its page numbers, every option accounted for, the public interface in full, and the test suite by name.' },
    { kind: 'text', rect: g.field(0, 7, 6, 1), style: R.caption, color: QUIET,
      text: 'MIT · ZERO RUNTIME DEPENDENCIES · SEED MANUAL-1' },
  ];
})(), false));

// ── contents leaf: the library's own furniture, from its own report ──
pages.splice(2, 0, leaf('right', (() => {
  const g = foGrid('right');
  const items = G.contentsLeaf(g, res.report.contents, {
    styles: R, roles: ['chapter'], ink: INK, accent: RED, leading: 2,
  });
  items.push({ kind: 'text', rect: g.field(4, 7, 4, 1), style: R.caption, color: QUIET,
    text: 'Set by contentsLeaf() from report.contents, which is how the reader should set theirs. Followed by: the interface; the suite, by name; the colophon.' });
  return items;
})(), false));

// ── the interface, verbatim ──
pages.push(leaf((pageNo + 1) % 2 ? 'right' : 'left', (() => {
  const g = foGrid('right');
  return [
    { kind: 'text', rect: g.field(0, 2, 8, 1), text: 'THE INTERFACE', style: G.style(28, 20, { font: 'sans', weight: 'bold' }), color: RED },
    { kind: 'text', rect: g.field(0, 3, 6, 2), style: R.body, color: INK,
      text: 'The public interface follows, in full, as the TypeScript declarations ship it: ' + API_LINES.length + ' lines. The manual prints the interface because an interface a reader cannot see is an interface the reader must guess, and this volume was written against guessing.' },
  ];
})()));
{
  const mlh = R.mono.lineHeight;
  let i = 0;
  while (i < API_LINES.length) {
    const side = (pageNo + 1) % 2 ? 'right' : 'left';
    const g = foGrid(side);
    const ta = g.typeArea;
    const perPage = Math.floor(ta.h / mlh) - 1;
    const chunk = API_LINES.slice(i, i + perPage);
    i += perPage;
    pages.push(leaf(side, [{
      kind: 'text', rect: { x: ta.x, y: ta.y, w: ta.w, h: chunk.length * mlh },
      lines: chunk.map((l) => l === '' ? ' ' : l), text: '', style: R.mono, color: INK,
    }]));
  }
}

// ── the suite, by name ──
pages.push(leaf((pageNo + 1) % 2 ? 'right' : 'left', (() => {
  const g = foGrid('right');
  return [
    { kind: 'text', rect: g.field(0, 2, 8, 1), text: 'THE SUITE, BY NAME', style: G.style(28, 20, { font: 'sans', weight: 'bold' }), color: RED },
    { kind: 'text', rect: g.field(0, 3, 6, 2), style: R.body, color: INK,
      text: 'The library carries ' + TESTS.length + ' tests, and their names are assertions of the canon. They are printed here in full because a claim of coverage without a list of claims is weather. Each runs on every change, with no network and no browser.' },
  ];
})()));
{
  const clh = R.caption.lineHeight;
  let i = 0;
  while (i < TESTS.length) {
    const side = (pageNo + 1) % 2 ? 'right' : 'left';
    const g = foGrid(side);
    const items = [];
    for (let col = 0; col < 2 && i < TESTS.length; col++) {
      const cell = g.field(col * 4, 0, 4, 8);
      const per = Math.floor(cell.h / clh);
      const chunk = TESTS.slice(i, i + per).map((t, k) => (i + k + 1) + '. ' + t);
      i += per;
      items.push({ kind: 'text', rect: cell, lines: chunk.flatMap((t) => G.breakLines(t, cell.w, R.caption)).slice(0, per), text: '', style: R.caption, color: INK });
    }
    pages.push(leaf(side, items));
  }
}

// ── colophon ──
pages.push(leaf((pageNo + 1) % 2 ? 'right' : 'left', (() => {
  const g = foGrid('left');
  return [{ kind: 'text', rect: g.field(0, 4, 6, 3), style: R.caption, color: QUIET, text:
    'THE GEVIERT MANUAL. Set by the library it specifies: grotesque 9 on 12 on an eight-column lattice of sixty-four fields ' +
    'in the proportion of the paper (the column pitch is the row pitch divided by the square root of two, so every square span ' +
    'of fields is a leaf of the A-series, exactly, gutters included). Four-column text, first lines indented one em, ' +
    'justified with elastic spaces between 0.55 and 4 of the natural space, ' +
    'plates placed by the beam under the published weights, composed from seed “manual-1” in ' + Math.round(performance.now() - t0) + ' milliseconds. ' +
    'The cover reproduces the construction of the cover of Grid Systems in Graphic Design (Niggli, 1981), to which this volume owes its rules and its manners. ' +
    'The demonstrations of Part Two were composed together with this copy, by the machinery they demonstrate. The interface and the test names are printed from the working tree. GEVIERT, das Geviert, the em quad.' }];
})(), false));

// ── UI (identical instrument to the other live books) ──
const stage = document.getElementById('stage');
let cursor = 0, zoomF = 1;
const GAP = 18, MARGIN = 44;
const leaves = () => {
  const avail = Math.max(240, window.innerWidth - MARGIN);
  const n = Math.max(1, Math.min(4, Math.floor((avail + GAP) / (300 * zoomF + GAP))));
  return { n, scale: Math.min((avail - GAP * (n - 1)) / n / A4.w, 1.1) * zoomF };
};
function draw() {
  const { n, scale } = leaves();
  stage.textContent = '';
  stage.style.gap = GAP + 'px';
  stage.style.justifyContent = (scale * A4.w * n + GAP * (n - 1) > window.innerWidth - MARGIN) ? 'flex-start' : 'center';
  for (let i = cursor; i < Math.min(cursor + n, pages.length); i++) {
    const el = document.createElement('div');
    el.className = 'page';
    stage.appendChild(el);
    G.renderDOM(pages[i], el, { scale, background: pages[i].cover ? '#c8102e' : PAPER });
  }
  document.getElementById('folio').textContent = (cursor + 1) + '–' + Math.min(cursor + leaves().n, pages.length) + ' / ' + pages.length;
  document.getElementById('zoom').textContent = Math.round(scale * 100) + '%';
  if (window.parent !== window) {
    requestAnimationFrame(() => parent.postMessage({ geviert: 'h', h: Math.ceil(stage.getBoundingClientRect().bottom) + 6 }, '*'));
  }
}
const step = (d) => {
  const { n } = leaves();
  const lastStart = Math.floor(Math.max(0, pages.length - 1) / n) * n;
  cursor = Math.max(0, Math.min(lastStart, Math.floor(cursor / n) * n + d * n));
  draw();
};
document.getElementById('prev').onclick = () => step(-1);
document.getElementById('next').onclick = () => step(1);
const setZoom = (f) => { zoomF = Math.min(2.5, Math.max(1, f)); draw(); };
document.getElementById('zin').onclick = () => setZoom(zoomF * 1.25);
document.getElementById('zout').onclick = () => setZoom(zoomF / 1.25);
document.getElementById('perf').textContent = pages.length + ' pages · ' + Math.round(performance.now() - t0) + ' ms · seed manual-1';
let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 140); });
draw();

if (__PRINT__) {
  document.querySelector('header').remove();
  stage.remove();
  const holder = document.createElement('div');
  document.body.appendChild(holder);
  holder.innerHTML = pages.map((p) => '<div class="pg">' +
    G.renderPage({ grid: p.grid, items: p.items, background: p.cover ? '#c8102e' : PAPER }) + '</div>').join('');
  const st2 = document.createElement('style');
  st2.textContent = '@page{size:210mm 297mm;margin:0}html,body{margin:0;background:#fff}.pg{width:210mm;height:297mm;page-break-after:always}svg{display:block;width:210mm;height:297mm}';
  document.head.appendChild(st2);
  document.title = 'READY';
}
`;

const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>THE GEVIERT MANUAL · composed in your browser</title>
<style>
  body { margin: 0; background: ${embed ? 'transparent' : '#dedbd2'}; color: #1b1b1e;
         font: 14px/1.5 -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: 100%; }
  header { padding: 14px 16px 6px; }
  .bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; }
  #folio { background: #f6f4ee; border: 1px solid #1b1b1e33; border-radius: 3px; padding: 6px 10px;
           font-variant-numeric: tabular-nums; }
  button { font: inherit; padding: 7px 13px; border-radius: 3px; cursor: pointer;
           border: 1px solid #1b1b1e33; background: #f6f4ee; color: #1b1b1e; }
  button:hover { background: #fff; }
  button:focus-visible { outline: 2px solid #c8102e; outline-offset: 2px; }
  .meta { font-size: 11px; opacity: .55; margin-top: 6px; font-variant-numeric: tabular-nums; }
  #stage { display: flex; justify-content: center; align-items: flex-start; padding: 14px 16px 18px; overflow-x: auto; }
  .page { box-shadow: 0 10px 36px rgba(0,0,0,.35); flex: none; -webkit-user-select: text; user-select: text; }
</style>
<header>
  <div class="bar">
    <button id="prev" aria-label="Previous pages">‹</button><span id="folio">·</span><button id="next" aria-label="Next pages">›</button>
    <button id="zout" aria-label="Zoom out" style="margin-left:10px">−</button><button id="zin" aria-label="Zoom in">+</button>
    <span class="meta" style="margin:0">shown at <span id="zoom">·</span> of print size</span>
  </div>
  <div class="meta"><span id="perf"></span></div>
</header>
<div id="stage"></div>`;

const app = APP
  .replace('__PRINT__', print ? 'true' : 'false')
  .replace('__STORY__', JSON.stringify(story))
  .replace('__PLATES__', JSON.stringify(plates.map(({ file, ...p }) => p)))
  .replace('__API__', JSON.stringify(API_LINES))
  .replace('__TESTS__', JSON.stringify(TESTS))
  .replace('__HREFBASE__', JSON.stringify(print
    ? 'file:///' + process.cwd().replace(/\\/g, '/') + '/site/public/manual-plates/'
    : '/manual-plates/'));

writeFileSync(out, `${HEAD}\n<script>${lib}<\/script>\n<script type="module">${app}<\/script>`);
console.log(`${out}: ${Math.round(Buffer.byteLength(readFileSync(out)) / 1024)} KB, ${story.length} paragraphs, ${plates.length} plates, ${API_LINES.length} api lines, ${TESTS.length} tests`);
