// Typographic units. The library's native unit is the Didot point — the unit
// Müller-Brockmann's grids are measured in (MB pp.17-18). Everything geometric
// is a plain number of points; these helpers convert in and out.

export const DIDOT_PT_MM = 0.376;        // 1 Didot point = 0.376 mm (MB p.18)
export const CICERO_PT = 12;             // 1 cicero = 12 Didot points
export const ANGLO_PER_DIDOT = 1.07;     // 1 Didot pt = 1.07 Anglo-American pt

export const pt = (x) => x;
export const cicero = (c, p = 0) => c * CICERO_PT + p;
export const mm = (x) => x / DIDOT_PT_MM;
export const cm = (x) => mm(x * 10);
export const inch = (x) => mm(x * 25.4);

export const toMM = (points) => points * DIDOT_PT_MM;
export const toCicero = (points) => ({ c: Math.floor(points / CICERO_PT), p: points % CICERO_PT });

// ISO 216 A-series, exact mm, as tabulated by MB p.16.
export const PAPER_MM = {
  A0: [841, 1189], A1: [594, 841], A2: [420, 594], A3: [297, 420],
  A4: [210, 297], A5: [148, 210], A6: [105, 148], A7: [74, 105],
  A8: [52, 74], A9: [37, 52], A10: [26, 37],
  B0: [1000, 1414], C0: [917, 1297],
  LETTER: [215.9, 279.4],
};

// paper('A4') → {w, h} in Didot points, portrait. paper('A4', 'landscape') swaps.
export function paper(name, orientation = 'portrait') {
  const size = PAPER_MM[String(name).toUpperCase()];
  if (!size) throw new Error(`Unknown paper size: ${name}`);
  const [wmm, hmm] = size;
  return orientation === 'landscape' ? { w: mm(hmm), h: mm(wmm) } : { w: mm(wmm), h: mm(hmm) };
}
