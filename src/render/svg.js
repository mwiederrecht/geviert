// SVG renderer. Self-contained strings, workable in node and browser.
// Styling follows the book's own drawing conventions: the grid overlay in red
// hairlines (MB draws every grid in red), content blocks as grey panels with
// the red proportional diagonal (pp.75, 79, 90-92), baselines as light ticks.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const STYLE = {
  page: 'fill:white;stroke:#222;stroke-width:0.75',
  typeArea: 'fill:none;stroke:#c8102e;stroke-width:0.5;stroke-dasharray:4 3',
  fieldStroke: 'fill:none;stroke:#c8102e;stroke-width:0.5',
  baseline: 'stroke:#c8102e;stroke-width:0.25;opacity:0.35',
  block: 'fill:#9a9a9a;fill-opacity:0.85',
  diagonal: 'stroke:#c8102e;stroke-width:0.6',
  label: 'font-family:Helvetica,Arial,sans-serif;fill:white',
  unitLine: 'stroke:#c8102e;stroke-width:0.2;opacity:0.3',
};

// renderSVG(grid | layout | mobileGrid, opts)
export function renderSVG(subject, opts = {}) {
  if (subject && subject.byDivision) return renderMobile(subject, opts);
  if (subject && subject.rects && subject.grid) return renderLayout(subject, opts);
  if (subject && subject.fields) return renderGrid(subject, opts);
  throw new Error('renderSVG: pass a grid geometry, a layout, or a mobile grid');
}

function open(w, h, scale) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" width="${f(w * scale)}" height="${f(h * scale)}">`;
}
const f = (x) => +x.toFixed(2);

function gridLayers(g, { showGrid = true, showBaselines = false, showTypeArea = true } = {}) {
  let s = '';
  if (showTypeArea) {
    const ta = g.typeArea;
    s += `<rect x="${f(ta.x)}" y="${f(ta.y)}" width="${f(ta.w)}" height="${f(ta.h)}" style="${STYLE.typeArea}"/>`;
  }
  if (showBaselines && g.line) {
    for (const y of g.baselines()) {
      s += `<line x1="${f(g.typeArea.x)}" y1="${f(y)}" x2="${f(g.typeArea.x + g.typeArea.w)}" y2="${f(y)}" style="${STYLE.baseline}"/>`;
    }
  }
  if (showGrid) {
    for (const fld of g.fields) {
      s += `<rect x="${f(fld.x)}" y="${f(fld.y)}" width="${f(fld.w)}" height="${f(fld.h)}" style="${STYLE.fieldStroke}"/>`;
    }
  }
  return s;
}

function renderGrid(g, opts = {}) {
  const scale = opts.scale ?? 1;
  let s = open(g.page.w, g.page.h, scale);
  s += `<rect x="0" y="0" width="${f(g.page.w)}" height="${f(g.page.h)}" style="${STYLE.page}"/>`;
  s += gridLayers(g, opts);
  return s + '</svg>';
}

function renderLayout(layout, opts = {}) {
  const g = layout.grid;
  const scale = opts.scale ?? 1;
  const labelSize = opts.labelSize ?? Math.max(6, (g.line || 12) * 0.75);
  let s = open(g.page.w, g.page.h, scale);
  s += `<rect x="0" y="0" width="${f(g.page.w)}" height="${f(g.page.h)}" style="${STYLE.page}"/>`;
  s += gridLayers(g, opts);
  for (const [name, r] of Object.entries(layout.rects)) {
    s += `<rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" style="${STYLE.block}"/>`;
    if (opts.showDiagonals !== false) {
      s += `<line x1="${f(r.x)}" y1="${f(r.y + r.h)}" x2="${f(r.x + r.w)}" y2="${f(r.y)}" style="${STYLE.diagonal}"/>`;
    }
    if (opts.showLabels !== false) {
      s += `<text x="${f(r.x + 3)}" y="${f(r.y + labelSize + 2)}" font-size="${f(labelSize)}" style="${STYLE.label}">${esc(name)}</text>`;
    }
  }
  return s + '</svg>';
}

function renderMobile(mg, opts = {}) {
  const scale = opts.scale ?? 1;
  const pad = opts.pad ?? mg.unit * 2;
  const W = mg.size.w + pad * 2, H = mg.size.h + pad * 2;
  let s = open(W, H, scale);
  s += `<rect x="0" y="0" width="${f(W)}" height="${f(H)}" style="${STYLE.page}"/>`;
  s += `<g transform="translate(${f(pad - mg.origin.x)},${f(pad - mg.origin.y)})">`;
  if (opts.showUnits) {
    const { vertical, horizontal } = mg.unitLines();
    for (const x of vertical) s += `<line x1="${f(x)}" y1="${f(mg.origin.y)}" x2="${f(x)}" y2="${f(mg.origin.y + mg.size.h)}" style="${STYLE.unitLine}"/>`;
    for (const y of horizontal) s += `<line x1="${f(mg.origin.x)}" y1="${f(y)}" x2="${f(mg.origin.x + mg.size.w)}" y2="${f(y)}" style="${STYLE.unitLine}"/>`;
  }
  const shown = opts.divisions ?? mg.divisions;
  for (const n of shown) {
    const d = mg.byDivision[n];
    if (!d) continue;
    for (const col of d.columns) for (const row of d.rows) {
      s += `<rect x="${f(col.x)}" y="${f(row.y)}" width="${f(col.w)}" height="${f(row.h)}" style="${STYLE.fieldStroke}"/>`;
    }
  }
  return s + '</g></svg>';
}
