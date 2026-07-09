// Division arithmetic — the two Diophantine hearts of the system.
//
// Vertical (Müller-Brockmann): N lines of text divide into k fields of m lines
// with g whole empty lines between fields:  k·m + (k−1)·g = N   (MB pp.58-67)
//
// Horizontal (Gerstner): N units of width divide into n columns with g units
// of gutter:  n·w + (n−1)·g = N  — and a MOBILE grid demands this holds for
// several n simultaneously (KG p.61: N=58, g=2 works for n = 1..6).

// All ways to divide N lines into k fields of m lines with g empty lines
// between. Returns [{fields, lines}] sorted by field count descending.
// Canon: 59 lines, g=1 → 12×4, 10×5, 6×9, 5×11, 4×14 (and trivially 1×59; 2, 3 don't divide).
export function lineDivisions(N, g = 1) {
  const out = [];
  for (let k = 1; k <= N; k++) {
    const usable = N - (k - 1) * g;
    if (usable < k) break;
    if (usable % k === 0) out.push({ fields: k, lines: usable / k });
  }
  return out.sort((a, b) => b.fields - a.fields);
}

// Column width for an n-column division of N units at gutter g, or null if it
// does not divide without remainder.
export function columnWidth(N, n, g = 2) {
  const usable = N - (n - 1) * g;
  if (usable <= 0 || usable % n !== 0) return null;
  return usable / n;
}

// Per-division column widths for a set of divisions. Throws if any division
// fails — a mobile grid must divide "in every case without a remainder" (KG p.61).
export function mobileWidths(N, divisions, g = 2) {
  const widths = {};
  for (const n of divisions) {
    const w = columnWidth(N, n, g);
    if (w === null) {
      throw new Error(
        `${N} units do not divide into ${n} columns with ${g}-unit gutters; ` +
        `try N = ${gerstnerNumber(divisions, g)} (the minimal valid unit count)`
      );
    }
    widths[n] = w;
  }
  return widths;
}

// The smallest unit count N that divides simultaneously into every requested
// column count at gutter g. Gerstner's Capital grid: gerstnerNumber([1,2,3,4,5,6], 2) = 58.
export function gerstnerNumber(divisions, g = 2, limit = 100000) {
  const ns = [...new Set(divisions)].sort((a, b) => a - b);
  const min = Math.max(...ns.map((n) => n + (n - 1) * g)); // width ≥ 1 unit per column
  for (let N = min; N <= limit; N++) {
    if (ns.every((n) => columnWidth(N, n, g) !== null)) return N;
  }
  throw new Error(`No unit count ≤ ${limit} divides into columns {${ns}} at gutter ${g}`);
}
