// Justified rows: several pictures set as one block, every row exactly as wide
// as the measure, the pictures of a row sharing one height, one gutter between
// them all. Widths are proportional, so nothing is cropped or stretched; the
// only freedom is where the rows break, and that is chosen the way a paragraph
// is broken into lines: by the least total badness over the whole block
// (Knuth and Plass, applied to pictures). Order is kept: a gallery reads left
// to right, top to bottom.
//
// justifiedRows(aspects, width, { gutter, target, maxRowHeight, captions, maxPerRow })
//   aspects       width / height of each picture, in reading order
//   width         the measure, pt
//   gutter        the space between pictures, across and down
//   target        the row height to aim for; default: two pictures of the
//                 median aspect to a row
//   maxRowHeight  rows taller than this are heavily penalised (one tall
//                 picture alone on a wide measure); default 1.6 x target
//   captions      optional (i, w) => height of picture i's caption band at
//                 width w; the band sits under the row and takes its tallest
//   maxPerRow     the most pictures in one row (default 4)
//   raggedLast    the last row may stop short of the measure: it keeps the
//                 height of the row above (or the target) and starts at the
//                 left, like the last line of a paragraph; so three squares
//                 are two and one, all one size, not two and a giant
//   (one exception to 'every row fills the measure', and only by request)
// => { rows: [{ y, h, band, items: [{ i, x, y, w, h }] }], height, cost }
export function justifiedRows(aspects, width, opts = {}) {
  const n = aspects.length;
  if (!n) return { rows: [], height: 0, cost: 0 };
  const gutter = opts.gutter ?? 0;
  const maxPerRow = opts.maxPerRow ?? 4;
  const sorted = [...aspects].sort((a, b) => a - b);
  const median = sorted[Math.floor(n / 2)];
  const target = opts.target ?? Math.max(1, (width - gutter) / (2 * median));
  const maxRowHeight = opts.maxRowHeight ?? target * 1.6;
  const captions = opts.captions ?? null;
  const ragged = !!opts.raggedLast;
  const rowHeight = (i, j) => {
    let s = 0;
    for (let k = i; k < j; k++) s += aspects[k];
    return (width - gutter * (j - i - 1)) / s;
  };
  const badness = (h) => {
    const d = Math.log(h / target);
    return d * d + (h > maxRowHeight ? 50 * (h / maxRowHeight - 1) + 5 : 0);
  };
  const best = new Array(n + 1).fill(Infinity);
  const from = new Array(n + 1).fill(-1);
  best[0] = 0;
  for (let j = 1; j <= n; j++) {
    for (let i = Math.max(0, j - maxPerRow); i < j; i++) {
      if (best[i] === Infinity) continue;
      let h = rowHeight(i, j);
      if (!(h > 0)) continue;
      if (ragged && j === n && h > target) h = target; // a short last row is set at the target
      const c = best[i] + badness(h);
      if (c < best[j]) { best[j] = c; from[j] = i; }
    }
  }
  const cuts = [];
  for (let j = n; j > 0; j = from[j]) cuts.unshift([from[j], j]);
  const rows = [];
  let y = 0;
  for (const [i, j] of cuts) {
    let h = rowHeight(i, j);
    const short = ragged && j === n && rows.length && h > rows[rows.length - 1].h + 1e-9;
    if (short) h = rows[rows.length - 1].h;
    else if (ragged && j === n && !rows.length && h > target) h = target;
    let x = 0, band = 0;
    const items = [];
    for (let k = i; k < j; k++) {
      // the last picture takes what rounding left, so the row ends on the measure
      const w = k === j - 1 && h === rowHeight(i, j) ? width - x : h * aspects[k];
      items.push({ i: k, x, y, w, h });
      if (captions) band = Math.max(band, captions(k, w) ?? 0);
      x += w + gutter;
    }
    rows.push({ y, h, band, items });
    y += h + band + gutter;
  }
  return { rows, height: y - gutter, cost: best[n] };
}
