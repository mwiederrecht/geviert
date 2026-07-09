// Type area (Satzspiegel) construction: margins first, grid second (MB pp.49-56).
// Margins are named per the book (p.52): inner (back/spine), head, outer (fore
// edge), tail. MB's law: never equal on all four sides; tail > head so the type
// area floats high (pp.41, 51).

// The two canons the book states numerically, expressed as ratios.
export const MARGIN_CANONS = {
  // "Well-proportioned margins", MB p.41 example 4 — inner:head:outer:tail
  mb: { inner: 1, head: 1.5, outer: 2, tail: 3 },
  // Classic Golden-Section spread construction, MB p.51 diagram 3
  golden: { inner: 3, head: 5, outer: 5, tail: 8 },
};

// Concrete margins from a ratio canon and a scale (points per ratio unit).
export function marginsFromRatio(ratio, scale) {
  const r = typeof ratio === 'string' ? MARGIN_CANONS[ratio] : ratio;
  if (!r) throw new Error(`Unknown margin canon: ${ratio}`);
  return { inner: r.inner * scale, head: r.head * scale, outer: r.outer * scale, tail: r.tail * scale };
}

// Scale a margin ratio so the type area occupies exactly `fraction` of the page
// area (MB p.51 diagrams 1-2: type area in a 1:2 relation to the paper area).
// Solves (W − (i+o)s)(H − (h+t)s) = fraction·W·H for s (smaller root).
export function marginsForAreaFraction(page, ratio, fraction = 0.5) {
  const r = typeof ratio === 'string' ? MARGIN_CANONS[ratio] : ratio;
  const X = r.inner + r.outer, Y = r.head + r.tail;
  const { w: W, h: H } = page;
  // XY·s² − (WY + HX)·s + (1−fraction)·WH = 0
  const a = X * Y, b = -(W * Y + H * X), c = (1 - fraction) * W * H;
  const disc = b * b - 4 * a * c;
  if (disc < 0) throw new Error('No margin scale achieves that area fraction');
  const s = (-b - Math.sqrt(disc)) / (2 * a);
  return marginsFromRatio(r, s);
}

// Type-area rectangle from page + margins. `side` matters for bound work:
// a left-hand (verso) page has its inner margin on the RIGHT (MB p.41).
export function typeArea(page, margins, side = 'right') {
  const left = side === 'left' ? margins.outer : margins.inner;
  const right = side === 'left' ? margins.inner : margins.outer;
  const w = page.w - left - right;
  const h = page.h - margins.head - margins.tail;
  if (w <= 0 || h <= 0) throw new Error('Margins consume the whole page');
  return { x: left, y: margins.head, w, h };
}

// Craft advisories (MB pp.39-41): returns a list of warnings, never throws.
export function marginAdvisories(margins, trimAllowance = mmTrim()) {
  const out = [];
  const vals = [margins.inner, margins.head, margins.outer, margins.tail];
  if (new Set(vals.map((v) => v.toFixed(3))).size === 1) {
    out.push('Margins equal on all four sides: "an impression of indecision and dullness" (MB p.41)');
  }
  if (margins.tail <= margins.head) {
    out.push('Tail not deeper than head: the type area should float high, or it "looks as though it is going to fall out of the page" (MB p.51)');
  }
  const min = Math.min(...vals);
  if (min < trimAllowance) {
    out.push(`Smallest margin ${min.toFixed(1)}pt is inside the trim allowance (up to 5 mm can be lost in cutting, MB p.39)`);
  }
  return out;
}

function mmTrim() { return 5 / 0.376; } // 5 mm in Didot points
