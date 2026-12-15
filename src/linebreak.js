// Knuth–Plass optimal line breaking, with two properties no existing JavaScript
// implementation has, because no existing implementation is grid-aware:
//
//   1. THE MEASURE MAY CHANGE LINE BY LINE. `widthFor(i)` gives the width of
//      line i. A dropped initial makes the first three lines narrower; a text
//      column that steps around a picture makes some lines narrower still.
//   2. THE LADDER RULE IS A HARD CONSTRAINT, not a penalty. At most `maxLadder`
//      consecutive lines may end in a hyphen. Hyphenation engines cannot know
//      this: it is a rule about the page, not about the word.
//
// The algorithm itself is Knuth & Plass (1981), as TeX has used it since: break
// the paragraph so as to minimise the total badness of all its lines, rather
// than greedily filling each line in turn. Badness is the cube of how far a
// line's spaces must stretch or shrink from their natural width; penalties are
// added for hyphenating and for ending consecutive lines on a hyphen.
//
// Complexity is O(atoms × lines × ladder) with a feasibility cutoff — a few
// milliseconds for a paragraph, which is all we need.

import { measure } from './type.js';
import { getHyphenator, breakPoints, HYPHEN_RULES } from './hyphenate.js';

const INF = 1e9;

export const KP_DEFAULTS = {
  tolerance: 3.5,        // maximum |adjustment ratio| a line may be set at
  hyphenPenalty: 55,     // the cost of breaking a word
  ladderPenalty: 3000,   // the cost of a second consecutive hyphen
  stretch: 0.6,          // word space may stretch this fraction of itself
  shrink: 0.32,          // …and shrink this fraction
  maxLines: 400,
};

// breakParagraph(text, widthFor, style, opts) → string[] lines
// mode 'justify' (badness of stretched/shrunk spaces) or 'left' (badness of the
// ragged edge). Both benefit: TeX's ragged setting is far more even than greedy.
// TeX does not give up when no feasible breaking exists at its tolerance; it
// runs the paragraph again, looser. So do we: passes at increasing tolerance,
// and only then does the caller fall back to the greedy breaker. A narrow
// justified measure — four words to a line — has very few feasible lines, and
// the first pass often finds no complete path at all.
// A word that may never start a line: an end mark set after the last word
// (with any invisible marks a caller wraps words in, Private Use Area).
export const STICKY = /^[\uE000-\uF8FF]*[■□▪◼][\uE000-\uF8FF]*$/;

export function breakParagraph(text, widthFor, st, opts = {}) {
  const base = { ...KP_DEFAULTS, ...opts };
  for (const factor of [1, 2, 4, 10, 30]) {
    const lines = breakOnce(text, widthFor, st, { ...base, tolerance: base.tolerance * factor });
    if (lines && lines.length) return lines;
  }
  return null;
}

function breakOnce(text, widthFor, st, opts = {}) {
  const o = { ...KP_DEFAULTS, ...opts };
  const mode = o.mode ?? 'justify';
  const rules = o.rules ?? HYPHEN_RULES;
  const useHyphens = o.hyphenate !== false && !!getHyphenator();

  const words = String(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const spaceW = measure(' ', st);
  const stretchW = spaceW * o.stretch;
  const shrinkW = spaceW * o.shrink;

  // Break candidates. Each is: after word `w`, optionally inside it at a hyphen
  // point `p` (whose head must be added to the line and which costs a penalty).
  // A candidate is described by (wordIndex, headText|null, tailText|null).
  const cands = [];   // cands[i] = list of break options ending at word i
  const wordW = words.map((w) => measure(w, st));
  const hyphens = words.map((w) => (useHyphens ? breakPoints(w, rules) : []));

  // Cumulative natural widths for O(1) line measurement.
  const cum = [0];
  for (let i = 0; i < words.length; i++) cum.push(cum[i] + wordW[i]);
  const naturalInk = (i, j) => cum[j] - cum[i];          // words i..j-1, no spaces
  const gaps = (i, j) => Math.max(0, j - i - 1);

  // A break "position" is an index into a flat list of breakpoints:
  //   { word: j, head: string|null }   — the line ends after word j-1 (+head)
  const points = [{ word: 0, head: null, hyphen: false }];
  for (let j = 1; j <= words.length; j++) {
    // an end mark (a lone ■) never starts a line: no break before it
    if (j < words.length && STICKY.test(words[j])) continue;
    points.push({ word: j, head: null, hyphen: false });         // break at the space
    if (useHyphens && j < words.length) {
      for (const [head] of hyphens[j - 1] ?? []) {
        // break inside word j-1: the line ends with `head`
        points.push({ word: j - 1, head, hyphen: true });
      }
    }
  }

  // Line width from break `a` to break `b`.
  function lineFor(a, b) {
    const A = points[a], B = points[b];
    const startWord = A.head ? A.word + 1 : A.word;   // if we broke inside a word, its tail starts the line
    const tail = A.head ? tailOf(A) : null;
    const endWord = B.head ? B.word : B.word;         // words before the break
    if (endWord < startWord) return null;
    let ink = naturalInk(startWord, endWord);
    let n = endWord - startWord;                       // words fully on this line
    if (tail) { ink += measure(tail, st); n += 1; }
    if (B.head) { ink += measure(B.head, st); n += 1; }
    if (n <= 0) return null;
    return { ink, gaps: n - 1 };
  }
  function tailOf(P) {
    const w = words[P.word];
    const hp = (hyphens[P.word] ?? []).find(([h]) => h === P.head);
    return hp ? hp[1] : w;
  }
  function textFor(a, b) {
    const A = points[a], B = points[b];
    const startWord = A.head ? A.word + 1 : A.word;
    const parts = [];
    if (A.head) parts.push(tailOf(A));
    for (let k = startWord; k < B.word; k++) parts.push(words[k]);
    if (B.head) parts.push(B.head);
    return parts.join(' ');
  }

  // Dynamic programme over (breakpoint, lineNumber, ladderRun).
  // best[b][line][run] = { cost, from }
  const best = new Map();
  const key = (b, line, run) => b * 100000 + line * 10 + run;
  best.set(key(0, 0, 0), { cost: 0, from: -1 });

  const order = points.map((_, i) => i).sort((x, y) => points[x].word - points[y].word);
  const finals = [];

  for (const a of order) {
    for (let line = 0; line < o.maxLines; line++) {
      for (let run = 0; run <= rules.maxLadder; run++) {
        const cur = best.get(key(a, line, run));
        if (!cur || cur.cost >= INF) continue;
        const width = widthFor(line);

        for (const b of order) {
          if (points[b].word < points[a].word) continue;
          if (b === a) continue;
          const L = lineFor(a, b);
          if (!L) continue;
          const isHyphen = points[b].hyphen;
          if (isHyphen && run + 1 > rules.maxLadder) continue;   // HARD ladder rule

          const natural = L.ink + L.gaps * spaceW;
          const isLast = points[b].word === words.length && !points[b].head;

          if (natural - L.gaps * shrinkW > width) continue;      // cannot fit, even shrunk
          // the last line is set with natural spaces (never justified), and a
          // ragged line too: it must fit as it is, not only when shrunk
          if ((isLast || mode !== 'justify') && natural > width + 0.01) continue;
          if (!isLast && natural + L.gaps * stretchW < width * 0.35) continue; // absurdly short

          let cost;
          if (isLast) {
            cost = 0;                                            // the last line is free
          } else if (mode === 'justify') {
            const slack = width - natural;
            const r = slack >= 0
              ? (L.gaps ? slack / (L.gaps * stretchW) : INF)
              : (L.gaps ? slack / (L.gaps * shrinkW) : -INF);
            if (!isFinite(r) || Math.abs(r) > o.tolerance) continue;
            cost = 100 * Math.abs(r) ** 3;
          } else {
            const slack = width - natural;
            if (slack < 0) continue;
            cost = (slack / width) ** 2 * 100;                   // ragged: even edge
          }
          if (isHyphen) cost += o.hyphenPenalty;
          if (isHyphen && run >= 1) cost += o.ladderPenalty;

          const nrun = isHyphen ? run + 1 : 0;
          const k = key(b, line + 1, nrun);
          const total = cur.cost + cost;
          const prev = best.get(k);
          if (!prev || total < prev.cost) best.set(k, { cost: total, from: a, line, run });
          if (isLast) finals.push({ k, cost: total });
        }
      }
    }
  }

  if (!finals.length) return null;   // no feasible breaking; caller falls back
  finals.sort((x, y) => x.cost - y.cost);

  // Walk the backpointers.
  const lines = [];
  let k = finals[0].k;
  while (true) {
    const node = best.get(k);
    const b = Math.floor(k / 100000);
    if (node.from < 0) break;
    lines.unshift(textFor(node.from, b));
    k = key(node.from, node.line, node.run);
  }
  return lines;
}
