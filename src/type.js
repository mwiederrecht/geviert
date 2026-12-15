// Typography: styles, the cross-size module, measurement, and line breaking.
//
// MB's law (pp.59, 66, 87): every type style on the page shares a common
// vertical module — n lines of one style must equal m lines of another.
// Canon: 24pt = 3×(7+1) = 2×(10+2) = 1×(20+4). typeSystem() enforces it.
//
// Measurement uses the classic AFM width tables (per-1000-em units) for the
// two great families the book works in: the grotesque (Helvetica) and the
// roman (Times). Close enough for line breaking and honest greeking; a real
// text engine can be plugged in later via measure().

const HELVETICA = {
  ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
  '8': 556, '9': 556, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556, '@': 1015,
  A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500,
  K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611,
  U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  '[': 278, '\\': 278, ']': 278, '^': 469, '_': 556, '`': 333,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222,
  k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278,
  u: 556, v: 500, w: 722, x: 500, y: 500, z: 500, '{': 334, '|': 260, '}': 334, '~': 584,
};

const TIMES = {
  ' ': 250, '!': 333, '"': 408, '#': 500, '$': 500, '%': 833, '&': 778, "'": 180,
  '(': 333, ')': 333, '*': 500, '+': 564, ',': 250, '-': 333, '.': 250, '/': 278,
  '0': 500, '1': 500, '2': 500, '3': 500, '4': 500, '5': 500, '6': 500, '7': 500,
  '8': 500, '9': 500, ':': 278, ';': 278, '<': 564, '=': 564, '>': 564, '?': 444, '@': 921,
  A: 722, B: 667, C: 667, D: 722, E: 611, F: 556, G: 722, H: 722, I: 333, J: 389,
  K: 722, L: 611, M: 889, N: 722, O: 722, P: 556, Q: 722, R: 667, S: 556, T: 611,
  U: 722, V: 722, W: 944, X: 722, Y: 722, Z: 611,
  '[': 333, '\\': 278, ']': 333, '^': 469, '_': 500, '`': 333,
  a: 444, b: 500, c: 444, d: 500, e: 444, f: 333, g: 500, h: 500, i: 278, j: 278,
  k: 500, l: 278, m: 778, n: 500, o: 500, p: 500, q: 500, r: 333, s: 389, t: 278,
  u: 500, v: 500, w: 722, x: 500, y: 500, z: 444, '{': 480, '|': 200, '}': 480, '~': 541,
};

const METRICS = {
  helvetica: { widths: HELVETICA, fallbackWidth: 556, capHeight: 0.717, xHeight: 0.523, descent: 0.207, family: 'Helvetica, Arial, sans-serif' },
  times: { widths: TIMES, fallbackWidth: 500, capHeight: 0.662, xHeight: 0.450, descent: 0.217, family: '"Times New Roman", Times, serif' },
};

import { getHyphenator, breakPoints, HYPHEN_RULES } from './hyphenate.js';
import { breakParagraph as breakParagraphOptimal, STICKY } from './linebreak.js';

const BOLD_FACTOR = 1.06; // bold cuts run a touch wider

const FONT_FACES = [];

// Register a real font: exact widths (per-1000-em map), vertical metrics, and
// optionally the font file itself as a data URI so SVGs embed it and render
// pixel-true everywhere. Extract all of this from a TTF/OTF with
// tools/font-metrics.mjs.
export function registerFont(name, {
  family, widths, fallbackWidth = 500, capHeight, xHeight, descent, boxAscent, boxDescent, dataUri, format = 'woff2', weight = 'normal', fontStyle = 'normal',
} = {}) {
  if (!family || !widths || !capHeight || !descent) {
    throw new Error('registerFont needs family, widths, capHeight, descent');
  }
  METRICS[name] = { widths, fallbackWidth, capHeight, xHeight: xHeight ?? 0.5, descent, boxAscent, boxDescent, family };
  if (dataUri) {
    FONT_FACES.push(
      `@font-face{font-family:${JSON.stringify(family.split(',')[0].trim())};` +
      `src:url(${dataUri}) format("${format}");font-weight:${weight};font-style:${fontStyle};}`
    );
  }
  return METRICS[name];
}

export function fontFaceCSS() { return FONT_FACES.join('\n'); }

export function fontMetrics(font = 'helvetica') {
  const m = METRICS[font];
  if (!m) throw new Error(`Unknown font '${font}' (have: ${Object.keys(METRICS).join(', ')})`);
  return m;
}

// A style: { size, leading, font, weight, italic }. lineHeight = size + leading.
export function style(size, leading, opts = {}) {
  const s = { size, leading, lineHeight: size + leading, font: opts.font ?? 'helvetica', weight: opts.weight ?? 'normal', italic: !!opts.italic };
  fontMetrics(s.font);
  return s;
}

// Text width in points.
//
// The whole library asks exactly one question of the outside world: HOW WIDE IS
// THIS STRING IN THIS STYLE? Everything else — line breaking, justification,
// grids, pagination — is arithmetic on the answer. So measurement is a seam.
// In node we answer from width tables; in a browser, hand us a measurer backed
// by canvas `measureText` and we become exact for any web font.
//
//   setMeasurer((text, style) => widthInPoints)
//
let measurer = null;
export function setMeasurer(fn) { measurer = fn; }
export function getMeasurer() { return measurer; }

// Vertical metrics for an EXACT style (size, weight, italic) — the browser can
// answer this per variant; the tables cannot. Used by the DOM renderer to put
// baselines where CSS will actually put them.
let boxMetrics = null;
export function setBoxMetrics(fn) { boxMetrics = fn; }
export function getBoxMetrics() { return boxMetrics; }

export function measure(text, st) {
  if (measurer) return measurer(text, st);
  return measureFromTables(text, st);
}

// Scripts whose letters JOIN cannot be measured from per-codepoint tables:
// the width of a word is the width of its contextual forms, which only a
// shaping engine knows. Arabic, Syriac, N'Ko, Mongolian. Refuse loudly at the
// first measurement rather than compose a page of quietly wrong widths.
const JOINING_SCRIPTS = /[؀-ۿݐ-ݿࢠ-ࣿ܀-ݏ߀-߿᠀-᢯ﭐ-﷿ﹰ-ﻼ]/;

export function measureFromTables(text, st) {
  if (JOINING_SCRIPTS.test(text)) {
    throw new Error(
      'This text contains a joining script (Arabic, Syriac, ...), and joining scripts must be measured SHAPED: ' +
      'the width of a word is a property of its connected, contextual forms, which no per-codepoint width table can know. ' +
      'Compose in a browser (or headless Chrome) after useBrowserFonts(), where measure() asks canvas about the very ' +
      'glyph run it will draw — see the Arabic book’s builder in the geviert repository for the working pattern.');
  }
  const m = fontMetrics(st.font);
  let units = 0;
  for (const ch of text) units += m.widths[ch] ?? m.fallbackWidth;
  let w = (units / 1000) * st.size;
  if (st.weight === 'bold' || st.weight === 'semibold') w *= BOLD_FACTOR;
  return w;
}

// Greedy line breaking (the book's demos run ragged, MB p.64), with optional
// hyphenation. When a word will not fit, we ask the hyphenator for the longest
// legal piece that will, and leave the rest for the next line — subject to the
// ladder rule: no more than `maxLadder` consecutive lines may end in a hyphen,
// which no pattern engine enforces because it is a page rule, not a word rule.
// An optional fast path for greedy breaking at a fixed measure. A backend (the
// pretext adapter) may register a breaker; it must produce exactly the lines
// the built-in breaker would, only faster — tools/pretext-eval.mjs checks that
// agreement with real numbers. Returning null falls through. Knuth–Plass is
// never delegated: the grid-aware badness arithmetic is the point.
let greedyBreaker = null;
export function setGreedyBreaker(fn) { greedyBreaker = fn; }

export function breakLines(text, width, st, opts = {}) {
  if (greedyBreaker && opts.optimal === false) {
    const fast = greedyBreaker(text, width, st);
    if (fast) return fast;
  }
  return breakVariable(text, () => width, st, opts);
}

// The same breaker where the measure may change line by line — which is what a
// dropped initial requires. `widthFor(i)` gives the width of line i.
//
// By default this is TeX's algorithm (Knuth–Plass): the whole paragraph is
// broken at once, minimising total badness, rather than line by line. Pass
// `optimal: false` for the greedy breaker, which is what the Swiss demos used
// and what every browser still does.
export function breakVariable(text, widthFor, st, opts = {}) {
  const { optimal = true, mode = 'left' } = opts;
  if (optimal) {
    const lines = breakParagraphOptimal(text, widthFor, st, { ...opts, mode });
    if (lines && lines.length) return lines;
    // no feasible optimal breaking (a word wider than the measure, say):
    // fall back to the greedy breaker, which always produces something.
  }
  return breakGreedy(text, widthFor, st, opts);
}

function breakGreedy(text, widthFor, st, { hyphenate = true, rules = HYPHEN_RULES } = {}) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  let ladder = 0;

  const flush = () => { if (line) { lines.push(line); line = ''; } };

  for (let wi = 0; wi < words.length; wi++) {
    const w = words[wi];
    const width = widthFor(lines.length);
    const candidate = line ? line + ' ' + w : w;
    if (!line || measure(candidate, st) <= width) { line = candidate; continue; }
    // an end mark never starts a line: the last word goes down with it
    if (STICKY.test(w) && line.includes(' ')) {
      const cut = line.lastIndexOf(' ');
      lines.push(line.slice(0, cut));
      line = line.slice(cut + 1) + ' ' + w;
      ladder = 0;
      continue;
    }

    // The word does not fit. Try to hyphenate it into the room that remains.
    let placed = false;
    if (hyphenate && getHyphenator() && ladder < rules.maxLadder) {
      const room = width - measure(line + ' ', st);
      for (const [head, tail] of breakPoints(w, rules)) {
        if (measure(head, st) <= room) {
          lines.push(line + ' ' + head);
          line = '';
          ladder++;
          words[wi] = tail;   // the remainder starts the next line
          wi--;               // reconsider it against the new measure
          placed = true;
          break;
        }
      }
    }
    if (placed) continue;

    flush();
    ladder = 0;
    // The word may still exceed a whole (narrow) line on its own; hyphenate it
    // across the line rather than letting it stick out of the measure.
    let rest = w;
    while (hyphenate && getHyphenator() && measure(rest, st) > widthFor(lines.length)) {
      const lw = widthFor(lines.length);
      const pt = breakPoints(rest, rules).find(([head]) => measure(head, st) <= lw);
      if (!pt) break;
      lines.push(pt[0]);
      rest = pt[1];
    }
    line = rest;
  }
  flush();
  return lines;
}

// The words-per-line advisory (MB pp.30-31: 7 empirical, 7-10 target, 10 norm).
export function wordsPerLine(width, st, averageWordChars = 5.5) {
  const avgWord = measure('n'.repeat(Math.round(averageWordChars)), st) + measure(' ', st);
  return width / avgWord;
}

// A dropped initial, derived rather than guessed (MB p.36). Two rules:
//   1. the letter's CAP HEIGHT spans from the CAP LINE of the first line to the
//      BASELINE of the `lines`-th line. That distance is NOT `lines` line
//      heights: it is (lines − 1) line heights plus the body's own cap height.
//      (Setting it to lines × lineHeight makes the initial overshoot, which
//      reads instantly as "too tall beside its lines".)
//   2. the well beside it is the letter's own ink width plus ONE sidebearing —
//      a word space by default — and nothing more.
// Returns { letter, style, width, lines, offsetY } for composeDocument.
//  rounds the derived size to a whole unit. Browsers quantise fractional
// font sizes somewhere in the layout pipeline, so a 47.26px initial does not
// land where its metrics promise. Snapping costs a fraction of a point of cap
// height and buys exactness. Recommended whenever the renderer is a browser.
export function dropCap(letter, { bodyStyle, lines = 3, font, weight = 'bold', italic = false, color, sidebearing, snap = false } = {}) {
  if (!bodyStyle) throw new Error('dropCap needs the bodyStyle it must register with');
  const f = font ?? bodyStyle.font;
  const m = fontMetrics(f);
  const bodyCap = fontMetrics(bodyStyle.font).capHeight * bodyStyle.size;
  const target = (lines - 1) * bodyStyle.lineHeight + bodyCap;
  const size = snap ? Math.round(target / m.capHeight) : target / m.capHeight;
  const st = style(size, lines * bodyStyle.lineHeight - size, { font: f, weight, italic });
  const ink = measure(letter, st);
  const side = sidebearing ?? measure(' ', bodyStyle);
  // Its baseline must land on the body's, not on its own deeper descender:
  // the renderer draws at rect.y + lineHeight − descent, so shift by the
  // difference of the two descenders.
  const bodyDescent = fontMetrics(bodyStyle.font).descent * bodyStyle.size;
  const offsetY = m.descent * size - bodyDescent;
  return { letter, style: st, width: ink + side, lines, offsetY, color };
}

// The size of the type is a CONSEQUENCE of the measure, not a constant.
//
//   "The width of the columns influences the size of the typeface. As a rule
//    the narrower the column, the smaller the typeface. If the column is too
//    narrow and the face too large, too few words can be placed on a line and
//    the rapid change from one line to the next fatigues the eye." (MB p.57)
//
// Given a column width, return the largest size that still fits `words` words
// on a line, bounded by legibility: MB p.18 gives 8 to 12 point for the text of
// books, brochures and catalogues, and that is the only hard floor. If even the
// smallest legible face cannot hold `words`, we return the smallest and report
// what it actually achieves — the caller decides whether to accept it.
//
// Returns { size, leading, lineHeight, wordsPerLine, meets }.
export function sizeForMeasure(width, {
  words = 8, font = 'helvetica', min = 8, max = 12, leadingRatio = 0.2, weight = 'normal',
} = {}) {
  let smallest = null;
  for (let size = max; size >= min; size--) {
    const leading = Math.max(1, Math.round(size * leadingRatio));
    const st = style(size, leading, { font, weight });
    const wpl = wordsPerLine(width, st);
    const result = { size, leading, lineHeight: st.lineHeight, wordsPerLine: wpl, meets: wpl >= words };
    if (result.meets) return result;
    smallest = result;
  }
  return smallest;
}

// typeSystem({ module, roles: { body: style(9,3), caption: style(7,1), ... } })
// Validates MB's register law: every role's lineHeight must divide the module
// or be a whole multiple of it, so all baselines meet every `module` points.
export function typeSystem({ module, roles }) {
  const problems = [];
  for (const [name, st] of Object.entries(roles)) {
    const lh = st.lineHeight;
    const divides = module % lh === 0 || lh % module === 0;
    if (!divides) {
      // Refusing is the product; refusing UNHELPFULLY is a bug. Say which
      // nearby settings would hold the register, so the error teaches the
      // rule instead of merely enforcing it.
      const legal = [];
      for (let cand = Math.max(2, lh - 6); cand <= lh + 12 && legal.length < 4; cand++) {
        if (module % cand === 0 || cand % module === 0) {
          legal.push(`${st.size}/${cand - st.size} (line ${cand})`);
        }
      }
      problems.push(`${name}: line height ${lh}pt (${st.size}pt + ${st.leading}pt) does not register with the ${module}pt module. ` +
        `Every distance on the page is a multiple of one module, so line heights must divide it or be divided by it (MB pp.59, 66). ` +
        `Nearest legal settings for ${st.size}pt: ${legal.join(', ') || 'none nearby; consider a different module'}.`);
    }
  }
  if (problems.length) throw new Error('Type system breaks baseline register:\n  ' + problems.join('\n  '));
  return { module, roles };
}
