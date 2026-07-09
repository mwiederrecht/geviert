// Taste heuristics — ADVISORY, never validity. These rank legal layouts so
// seeded sampling favours the good region of the solution space. Each term
// traces to a rule in the books; weights are honest opinions, documented here,
// overridable via programme({..., scoring}).

export const DEFAULT_WEIGHTS = {
  sharedEdges: 1.0,      // alignment axes calm the page (MB pp.60, 91)
  fewSizes: 2.0,         // fewer distinct sizes = quieter (MB p.11)
  whitespaceTarget: 2.0, // pictures must dominate their whitespace, but a
                         // rest zone matters (MB pp.69-70) — target band, not max
  balance: 1.0,          // type area floats high; mass shouldn't sink (MB p.51)
};

export function scoreLayout(assignments, g, weights = DEFAULT_WEIGHTS) {
  const items = Object.values(assignments);
  if (items.length === 0) return 0;
  const C = g.columns.length, R = g.rows.length;

  // Shared vertical/horizontal edges between distinct items.
  let shared = 0;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (a.c === b.c) shared++;
    if (a.c + a.cSpan === b.c + b.cSpan) shared++;
    if (a.r === b.r) shared++;
    if (a.r + a.rSpan === b.r + b.rSpan) shared++;
  }
  const sharedScore = shared / (items.length * 2); // normalize loosely

  // Distinct sizes: 1 or 2 sizes full marks, decaying after.
  const sizes = new Set(items.map((a) => a.cSpan + 'x' + a.rSpan)).size;
  const fewScore = sizes <= 2 ? 1 : Math.max(0, 1 - (sizes - 2) * 0.34);

  // Whitespace: happiest in the 15-45% band.
  const occupied = new Set();
  for (const a of items) for (let c = a.c; c < a.c + a.cSpan; c++) for (let r = a.r; r < a.r + a.rSpan; r++) occupied.add(c + ':' + r);
  const ws = 1 - occupied.size / (C * R);
  const wsScore = ws < 0.15 ? ws / 0.15 : ws > 0.45 ? Math.max(0, 1 - (ws - 0.45) / 0.35) : 1;

  // Balance: occupied mass's centre should sit slightly high, never low.
  let mass = 0, my = 0;
  for (const key of occupied) { my += (+key.split(':')[1] + 0.5) / R; mass++; }
  const comY = my / mass;
  const balScore = comY <= 0.5 ? 1 - Math.abs(comY - 0.42) : Math.max(0, 1 - (comY - 0.5) * 2.5);

  return (
    weights.sharedEdges * sharedScore +
    weights.fewSizes * fewScore +
    weights.whitespaceTarget * wsScore +
    weights.balance * balScore
  );
}
