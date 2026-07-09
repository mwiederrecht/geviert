// Hyphenation. The core of this library takes no dependencies: it accepts a
// hyphenator — any function (word) => [syllable, ...] — and knows nothing about
// how the syllables were found.
//
// Liang's algorithm (the one TeX has used since 1983) is solved, twice, in
// permissive JavaScript. Do not reimplement it:
//
//   npm i hyphen                       # ISC, zero deps, TeX pattern files
//   import { hyphenate } from 'hyphen/en';
//   setHyphenator(await hyphenatorFrom(hyphenate));
//
// or use `hypher` (BSD-3), or hand it any splitter you like. The typographic
// RULES about where hyphens are permitted — minimum stub lengths, how many may
// stack in a ladder — belong here, not in the pattern engine.

let hyphenator = null;

export const HYPHEN_RULES = {
  minWordLength: 5,   // shorter words are never broken
  minPrefix: 2,       // at least this many characters before the hyphen
  minSuffix: 3,       // and after it
  maxLadder: 2,       // at most this many consecutive lines may end in a hyphen
};

// setHyphenator((word) => ['ty', 'pog', 'ra', 'phy']) — or null to disable.
export function setHyphenator(fn) { hyphenator = fn; }
export function getHyphenator() { return hyphenator; }

// Adapt a hyphen/hypher-style function that returns a string with soft hyphens
// (or an explicit separator) into the syllable-array form this library wants.
export function syllablesFrom(fn, separator = '­') {
  return (word) => {
    const marked = fn(word);
    const s = typeof marked === 'string' ? marked : String(marked);
    return s.split(separator).filter(Boolean);
  };
}

// All legal break points in a word, as [head-with-hyphen, tail] pairs, longest
// head first — so a breaker can try to fill its line as far as it may.
export function breakPoints(word, rules = HYPHEN_RULES) {
  if (!hyphenator) return [];

  // Real prose words wear punctuation: quotes, commas, full stops, parentheses.
  // Strip it, hyphenate the letters, then give the punctuation back — otherwise
  // hyphenation almost never fires, because almost no word is bare.
  const m = /^([^\p{L}]*)(\p{L}+)([^\p{L}]*)$/u.exec(word);
  if (!m) return [];
  const [, lead, core, trail] = m;
  if (core.length < rules.minWordLength) return [];
  if (core.includes('-')) return [];   // already compounded; leave it alone

  let parts;
  try { parts = hyphenator(core); } catch { return []; }
  if (!parts || parts.length < 2) return [];

  const points = [];
  let head = '';
  for (let i = 0; i < parts.length - 1; i++) {
    head += parts[i];
    const tail = core.slice(head.length);
    if (head.length >= rules.minPrefix && tail.length >= rules.minSuffix) {
      points.push([lead + head + '-', tail + trail]);
    }
  }
  return points.reverse(); // longest head first
}
