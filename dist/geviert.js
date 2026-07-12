var Geviert = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.js
  var index_exports = {};
  __export(index_exports, {
    ANGLO_PER_DIDOT: () => ANGLO_PER_DIDOT,
    CICERO_PT: () => CICERO_PT,
    DEFAULT_WEIGHTS: () => DEFAULT_WEIGHTS,
    DIDOT_PT_MM: () => DIDOT_PT_MM,
    GERSTNER_TYPOGRAM: () => GERSTNER_TYPOGRAM,
    HYPHEN_RULES: () => HYPHEN_RULES,
    KP_DEFAULTS: () => KP_DEFAULTS,
    MARGIN_CANONS: () => MARGIN_CANONS,
    PAPER_MM: () => PAPER_MM,
    Rand: () => Rand,
    above: () => above,
    align: () => align,
    below: () => below,
    breakIndented: () => breakIndented,
    breakLines: () => breakLines,
    breakParagraph: () => breakParagraph,
    breakPoints: () => breakPoints,
    breakVariable: () => breakVariable,
    cabove: () => cabove,
    calign: () => calign,
    captionBelow: () => captionBelow,
    captionFit: () => captionFit,
    cbelow: () => cbelow,
    cfield: () => cfield,
    cicero: () => cicero,
    cm: () => cm,
    columnWidth: () => columnWidth,
    composeDocument: () => composeDocument,
    compoundProgramme: () => compoundProgramme,
    contentsLeaf: () => contentsLeaf,
    cwhitespace: () => cwhitespace,
    distinctSizes: () => distinctSizes,
    dropCap: () => dropCap,
    field: () => field,
    figure: () => figure,
    flowParagraphs: () => flowParagraphs,
    flowText: () => flowText,
    folio: () => folio,
    fontFaceCSS: () => fontFaceCSS,
    fontMetrics: () => fontMetrics,
    gerstnerNumber: () => gerstnerNumber,
    getBoxMetrics: () => getBoxMetrics,
    getHyphenator: () => getHyphenator,
    getMeasurer: () => getMeasurer,
    grid: () => grid,
    gutterCaption: () => gutterCaption,
    inch: () => inch,
    initialIndents: () => initialIndents,
    lineDivisions: () => lineDivisions,
    mabove: () => mabove,
    malign: () => malign,
    marginAdvisories: () => marginAdvisories,
    marginsForAreaFraction: () => marginsForAreaFraction,
    marginsFromRatio: () => marginsFromRatio,
    mbelow: () => mbelow,
    measure: () => measure,
    measureFromTables: () => measureFromTables,
    mfield: () => mfield,
    mm: () => mm,
    mobileGrid: () => mobileGrid,
    mobileProgramme: () => mobileProgramme,
    mobileWidths: () => mobileWidths,
    morphologicalBox: () => morphologicalBox,
    mwhitespace: () => mwhitespace,
    pageFromElement: () => pageFromElement,
    paper: () => paper,
    presets: () => presets,
    programme: () => programme,
    programmes: () => programmes,
    pt: () => pt,
    registerFont: () => registerFont,
    renderDOM: () => renderDOM,
    renderPage: () => renderPage,
    renderSVG: () => renderSVG,
    scoreLayout: () => scoreLayout,
    setBoxMetrics: () => setBoxMetrics,
    setGreedyBreaker: () => setGreedyBreaker,
    setHyphenator: () => setHyphenator,
    setMeasurer: () => setMeasurer,
    sfc32: () => sfc32,
    sizeForMeasure: () => sizeForMeasure,
    story: () => story,
    style: () => style,
    subtitleSlot: () => subtitleSlot,
    syllablesFrom: () => syllablesFrom,
    toCicero: () => toCicero,
    toMM: () => toMM,
    typeArea: () => typeArea,
    typeSystem: () => typeSystem,
    useBrowserFonts: () => useBrowserFonts,
    whitespace: () => whitespace,
    wordsPerLine: () => wordsPerLine,
    xmur3: () => xmur3
  });

  // src/units.js
  var DIDOT_PT_MM = 0.376;
  var CICERO_PT = 12;
  var ANGLO_PER_DIDOT = 1.07;
  var pt = (x) => x;
  var cicero = (c, p = 0) => c * CICERO_PT + p;
  var mm = (x) => x / DIDOT_PT_MM;
  var cm = (x) => mm(x * 10);
  var inch = (x) => mm(x * 25.4);
  var toMM = (points) => points * DIDOT_PT_MM;
  var toCicero = (points) => ({ c: Math.floor(points / CICERO_PT), p: points % CICERO_PT });
  var PAPER_MM = {
    A0: [841, 1189],
    A1: [594, 841],
    A2: [420, 594],
    A3: [297, 420],
    A4: [210, 297],
    A5: [148, 210],
    A6: [105, 148],
    A7: [74, 105],
    A8: [52, 74],
    A9: [37, 52],
    A10: [26, 37],
    B0: [1e3, 1414],
    C0: [917, 1297],
    LETTER: [215.9, 279.4]
  };
  function paper(name, orientation = "portrait") {
    const size = PAPER_MM[String(name).toUpperCase()];
    if (!size) throw new Error(`Unknown paper size: ${name}`);
    const [wmm, hmm] = size;
    return orientation === "landscape" ? { w: mm(hmm), h: mm(wmm) } : { w: mm(wmm), h: mm(hmm) };
  }

  // src/divisions.js
  function lineDivisions(N, g = 1) {
    const out = [];
    for (let k = 1; k <= N; k++) {
      const usable = N - (k - 1) * g;
      if (usable < k) break;
      if (usable % k === 0) out.push({ fields: k, lines: usable / k });
    }
    return out.sort((a, b) => b.fields - a.fields);
  }
  function columnWidth(N, n, g = 2) {
    const usable = N - (n - 1) * g;
    if (usable <= 0 || usable % n !== 0) return null;
    return usable / n;
  }
  function mobileWidths(N, divisions, g = 2) {
    const widths = {};
    for (const n of divisions) {
      const w = columnWidth(N, n, g);
      if (w === null) {
        throw new Error(
          `${N} units do not divide into ${n} columns with ${g}-unit gutters; try N = ${gerstnerNumber(divisions, g)} (the minimal valid unit count)`
        );
      }
      widths[n] = w;
    }
    return widths;
  }
  function gerstnerNumber(divisions, g = 2, limit = 1e5) {
    const ns = [...new Set(divisions)].sort((a, b) => a - b);
    const min = Math.max(...ns.map((n) => n + (n - 1) * g));
    for (let N = min; N <= limit; N++) {
      if (ns.every((n) => columnWidth(N, n, g) !== null)) return N;
    }
    throw new Error(`No unit count \u2264 ${limit} divides into columns {${ns}} at gutter ${g}`);
  }

  // src/typearea.js
  var MARGIN_CANONS = {
    // "Well-proportioned margins", MB p.41 example 4 — inner:head:outer:tail
    mb: { inner: 1, head: 1.5, outer: 2, tail: 3 },
    // Classic Golden-Section spread construction, MB p.51 diagram 3
    golden: { inner: 3, head: 5, outer: 5, tail: 8 }
  };
  function marginsFromRatio(ratio, scale) {
    const r = typeof ratio === "string" ? MARGIN_CANONS[ratio] : ratio;
    if (!r) throw new Error(`Unknown margin canon: ${ratio}`);
    return { inner: r.inner * scale, head: r.head * scale, outer: r.outer * scale, tail: r.tail * scale };
  }
  function marginsForAreaFraction(page, ratio, fraction = 0.5) {
    const r = typeof ratio === "string" ? MARGIN_CANONS[ratio] : ratio;
    const X = r.inner + r.outer, Y = r.head + r.tail;
    const { w: W, h: H } = page;
    const a = X * Y, b = -(W * Y + H * X), c = (1 - fraction) * W * H;
    const disc = b * b - 4 * a * c;
    if (disc < 0) throw new Error("No margin scale achieves that area fraction");
    const s = (-b - Math.sqrt(disc)) / (2 * a);
    return marginsFromRatio(r, s);
  }
  function typeArea(page, margins, side = "right") {
    const left = side === "left" ? margins.outer : margins.inner;
    const right = side === "left" ? margins.inner : margins.outer;
    const w = page.w - left - right;
    const h = page.h - margins.head - margins.tail;
    if (w <= 0 || h <= 0) throw new Error("Margins consume the whole page");
    return { x: left, y: margins.head, w, h };
  }
  function marginAdvisories(margins, trimAllowance = mmTrim()) {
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
  function mmTrim() {
    return 5 / 0.376;
  }

  // src/grid.js
  function grid(spec) {
    const page = resolvePage(spec.page);
    if (spec.fieldWidth != null && spec.fieldHeight != null) return plateGrid(page, spec);
    return canonGrid(page, spec);
  }
  function resolvePage(p) {
    if (p == null) return paper("A4");
    if (typeof p === "string") return paper(p);
    if (Array.isArray(p)) return paper(p[0], p[1]);
    if (p.w > 0 && p.h > 0) return { w: p.w, h: p.h };
    throw new Error("page must be a paper name or {w, h} in points");
  }
  function resolveMargins(page, m) {
    if (m == null) throw new Error("canon mode requires margins");
    if (typeof m === "string" || m.ratio) {
      const name = typeof m === "string" ? m : m.ratio;
      const scale = m.scale ?? page.w / 20;
      return marginsFromRatio(name, scale);
    }
    return m;
  }
  function canonGrid(page, spec) {
    const {
      columns = 2,
      columnGutter = 12,
      line,
      rows = 4,
      rowGutterLines = 1,
      side = "right"
    } = spec;
    if (!(line > 0)) throw new Error("canon mode requires line (type size + leading, in points)");
    const margins = resolveMargins(page, spec.margins);
    const draft = typeArea(page, margins, side);
    const g = rowGutterLines;
    let N = Math.floor(draft.h / line);
    let m = Math.floor((N - (rows - 1) * g) / rows);
    if (m < 1) throw new Error(`Type area too shallow for ${rows} field rows at ${line}pt lines`);
    N = rows * m + (rows - 1) * g;
    const depth = N * line;
    const columnWidth2 = (draft.w - (columns - 1) * columnGutter) / columns;
    if (columnWidth2 <= 0) throw new Error("Column gutters consume the type area");
    return buildGeometry({
      page,
      spec,
      typeArea: { x: draft.x, y: draft.y, w: draft.w, h: depth },
      columns,
      columnWidth: columnWidth2,
      columnGutter,
      rows,
      fieldHeight: m * line,
      rowGutter: g * line,
      line,
      linesPerField: m,
      rowGutterLines: g,
      totalLines: N,
      adjusted: { draftDepth: draft.h, draftLines: Math.floor(draft.h / line) }
    });
  }
  function plateGrid(page, spec) {
    const {
      fieldWidth,
      fieldHeight,
      columns,
      rows,
      columnGutter,
      rowGutter,
      line = null
    } = spec;
    for (const [k, v] of Object.entries({ fieldWidth, fieldHeight, columns, rows, columnGutter, rowGutter })) {
      if (!(v > 0)) throw new Error(`plate mode requires ${k}`);
    }
    const w = columns * fieldWidth + (columns - 1) * columnGutter;
    const h = rows * fieldHeight + (rows - 1) * rowGutter;
    if (w > page.w || h > page.h) throw new Error("Grid exceeds the page");
    let x, y;
    if (spec.position && spec.position !== "float") {
      ({ x, y } = spec.position);
    } else {
      x = (page.w - w) / 3;
      y = (page.h - h) / 3;
    }
    if (spec.side === "left") x = page.w - w - x;
    return buildGeometry({
      page,
      spec,
      typeArea: { x, y, w, h },
      columns,
      columnWidth: fieldWidth,
      columnGutter,
      rows,
      fieldHeight,
      rowGutter,
      line,
      linesPerField: line ? Math.round(fieldHeight / line) : null,
      rowGutterLines: line ? Math.round(rowGutter / line) : null,
      totalLines: line ? Math.round(h / line) : null,
      adjusted: null
    });
  }
  function buildGeometry(g) {
    const { typeArea: ta, columns, columnWidth: columnWidth2, columnGutter, rows, fieldHeight, rowGutter } = g;
    const cols = [];
    for (let c = 0; c < columns; c++) cols.push({ x: ta.x + c * (columnWidth2 + columnGutter), w: columnWidth2 });
    const rowList = [];
    for (let r = 0; r < rows; r++) rowList.push({ y: ta.y + r * (fieldHeight + rowGutter), h: fieldHeight });
    const fields = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
      fields.push({ c, r, x: cols[c].x, y: rowList[r].y, w: columnWidth2, h: fieldHeight });
    }
    const baselines = [];
    if (g.line) {
      for (let i = 1; i <= g.totalLines; i++) baselines.push(ta.y + i * g.line);
    }
    const geometry = {
      page: g.page,
      typeArea: ta,
      columns: cols,
      rows: rowList,
      fields,
      line: g.line,
      linesPerField: g.linesPerField,
      rowGutterLines: g.rowGutterLines,
      totalLines: g.totalLines,
      columnGutter,
      rowGutter,
      adjusted: g.adjusted,
      // Merged block of fields: c..c+cSpan-1 × r..r+rSpan-1, including the
      // gutters interior to the span (fields merge, p.60).
      field(c, r, cSpan = 1, rSpan = 1) {
        if (c < 0 || r < 0 || c + cSpan > columns || r + rSpan > rows) {
          throw new Error(`field(${c},${r},${cSpan},${rSpan}) outside ${columns}\xD7${rows} grid`);
        }
        return {
          x: cols[c].x,
          y: rowList[r].y,
          w: cSpan * columnWidth2 + (cSpan - 1) * columnGutter,
          h: rSpan * fieldHeight + (rSpan - 1) * rowGutter
        };
      },
      // The permitted picture-format vocabulary: every w×h field span
      // (MB p.75: 8 formats; p.79: 20; pp.90-92: 32 — always columns × rows).
      formats() {
        const out = [];
        for (let w = 1; w <= columns; w++) for (let h = 1; h <= rows; h++) {
          out.push({ cSpan: w, rSpan: h, ...sizeOf(w, h) });
        }
        return out;
      },
      baselines() {
        return baselines.slice();
      }
    };
    function sizeOf(cSpan, rSpan) {
      return {
        w: cSpan * columnWidth2 + (cSpan - 1) * columnGutter,
        h: rSpan * fieldHeight + (rSpan - 1) * rowGutter
      };
    }
    return geometry;
  }
  var presets = {
    // 8 fields = 2×4; field 19c × 12c9; gutters 12pt / 15pt (p.73)
    mb8: (opts = {}) => grid({
      page: "A4",
      columns: 2,
      rows: 4,
      fieldWidth: cicero(19),
      fieldHeight: cicero(12, 9),
      columnGutter: 12,
      rowGutter: 15,
      line: opts.line ?? 12,
      ...opts
    }),
    // 20 fields = 4×5; field 8c10 × 9c10; gutters 16pt / 14pt (p.77)
    mb20: (opts = {}) => grid({
      page: "A4",
      columns: 4,
      rows: 5,
      fieldWidth: cicero(8, 10),
      fieldHeight: cicero(9, 10),
      columnGutter: 16,
      rowGutter: 14,
      line: opts.line ?? 12,
      ...opts
    }),
    // 32 fields = 4×8; field 9c × 5c9; gutters 12pt / 15pt (p.88) — the book's own grid
    mb32: (opts = {}) => grid({
      page: "A4",
      columns: 4,
      rows: 8,
      fieldWidth: cicero(9),
      fieldHeight: cicero(5, 9),
      columnGutter: 12,
      rowGutter: 15,
      line: opts.line ?? 12,
      ...opts
    })
  };

  // src/mobile.js
  function mobileGrid({
    unit = 10,
    // points per unit (one line incl. lead)
    units = 58,
    // units across (and down — the area is square in units)
    unitsDown = null,
    // override for non-square areas
    gutter = 2,
    // units between columns/rows
    divisions = [1, 2, 3, 4, 5, 6],
    origin = { x: 0, y: 0 }
  } = {}) {
    const N = units;
    const M = unitsDown ?? units;
    const widths = mobileWidths(N, divisions, gutter);
    const heights = mobileWidths(M, divisions, gutter);
    const size = { w: N * unit, h: M * unit };
    function tracks(count, span, sizes) {
      const w = sizes[count];
      const out = [];
      for (let i = 0; i < count; i++) out.push({ start: i * (w + gutter), size: w });
      return out;
    }
    const byDivision = {};
    for (const n of divisions) {
      byDivision[n] = {
        n,
        columnUnits: widths[n],
        rowUnits: heights[n],
        columns: tracks(n, N, widths).map((t) => ({ x: origin.x + t.start * unit, w: t.size * unit })),
        rows: tracks(n, M, heights).map((t) => ({ y: origin.y + t.start * unit, h: t.size * unit }))
      };
    }
    return {
      unit,
      units: N,
      unitsDown: M,
      gutter,
      divisions: divisions.slice(),
      origin,
      size,
      byDivision,
      // Field on division n: columns c..c+cSpan-1 × rows r..r+rSpan-1, gutters
      // interior to the span included.
      field(n, c, r, cSpan = 1, rSpan = 1) {
        const d = byDivision[n];
        if (!d) throw new Error(`Division ${n} not in this grid`);
        if (c < 0 || r < 0 || c + cSpan > n || r + rSpan > n) {
          throw new Error(`field(${n}: ${c},${r},${cSpan},${rSpan}) outside ${n}\xD7${n} division`);
        }
        const cu = d.columnUnits, ru = d.rowUnits;
        return {
          x: origin.x + c * (cu + gutter) * unit,
          y: origin.y + r * (ru + gutter) * unit,
          w: (cSpan * cu + (cSpan - 1) * gutter) * unit,
          h: (rSpan * ru + (rSpan - 1) * gutter) * unit
        };
      },
      // Compound field: column division and row division chosen INDEPENDENTLY —
      // a block can be 2-division wide and 6-division deep. This is the real
      // freedom of the mobile grid: all divisions coexist on both axes.
      fieldCR({ colDiv, rowDiv, c, r, cSpan = 1, rSpan = 1 }) {
        const dc = byDivision[colDiv], dr = byDivision[rowDiv];
        if (!dc || !dr) throw new Error(`Divisions ${colDiv}/${rowDiv} not in this grid`);
        if (c < 0 || r < 0 || c + cSpan > colDiv || r + rSpan > rowDiv) {
          throw new Error(`fieldCR outside ${colDiv}\xD7${rowDiv} division`);
        }
        const cu = dc.columnUnits, ru = dr.rowUnits;
        return {
          x: origin.x + c * (cu + gutter) * unit,
          y: origin.y + r * (ru + gutter) * unit,
          w: (cSpan * cu + (cSpan - 1) * gutter) * unit,
          h: (rSpan * ru + (rSpan - 1) * gutter) * unit
        };
      },
      // Every unit boundary (the fine mesh the divisions all live on).
      unitLines() {
        const v = [], h = [];
        for (let i = 0; i <= N; i++) v.push(origin.x + i * unit);
        for (let j = 0; j <= M; j++) h.push(origin.y + j * unit);
        return { vertical: v, horizontal: h };
      }
    };
  }

  // src/constraints.js
  var FieldConstraint = class {
    constructor(name) {
      this.kind = "unary";
      this.name = name;
      this.tests = [];
    }
    _add(fn) {
      this.tests.push(fn);
      return this;
    }
    test(a, g) {
      return this.tests.every((t) => t(a, g));
    }
    cols(n) {
      return this._add((a) => a.cSpan === n);
    }
    minCols(n) {
      return this._add((a) => a.cSpan >= n);
    }
    maxCols(n) {
      return this._add((a) => a.cSpan <= n);
    }
    rows(n) {
      return this._add((a) => a.rSpan === n);
    }
    minRows(n) {
      return this._add((a) => a.rSpan >= n);
    }
    maxRows(n) {
      return this._add((a) => a.rSpan <= n);
    }
    at(c, r) {
      return this._add((a) => a.c === c && a.r === r);
    }
    inColumns(list) {
      return this._add((a) => {
        for (let i = a.c; i < a.c + a.cSpan; i++) if (!list.includes(i)) return false;
        return true;
      });
    }
    fullWidth() {
      return this._add((a, g) => a.cSpan === g.columns.length);
    }
    // Item lies fully inside the top/middle/bottom band covering `frac` of the rows.
    inBand(where, frac = 1 / 3) {
      return this._add((a, g) => {
        const R = g.rows.length;
        const depth = Math.max(1, Math.round(R * frac));
        if (where === "top") return a.r + a.rSpan <= depth;
        if (where === "bottom") return a.r >= R - depth;
        if (where === "middle") {
          const lo = Math.floor((R - depth) / 2);
          return a.r >= lo && a.r + a.rSpan <= lo + depth;
        }
        throw new Error(`inBand: unknown band '${where}'`);
      });
    }
    touchesTop() {
      return this._add((a) => a.r === 0);
    }
    touchesBottom() {
      return this._add((a, g) => a.r + a.rSpan === g.rows.length);
    }
  };
  var AlignConstraint = class {
    constructor(a, b) {
      this.kind = "binary";
      this.a = a;
      this.b = b;
      this.tests = [];
    }
    _add(fn) {
      this.tests.push(fn);
      return this;
    }
    test(pa, pb) {
      return this.tests.every((t) => t(pa, pb));
    }
    leftEdge() {
      return this._add((pa, pb) => pa.c === pb.c);
    }
    rightEdge() {
      return this._add((pa, pb) => pa.c + pa.cSpan === pb.c + pb.cSpan);
    }
    topEdge() {
      return this._add((pa, pb) => pa.r === pb.r);
    }
    bottomEdge() {
      return this._add((pa, pb) => pa.r + pa.rSpan === pb.r + pb.rSpan);
    }
    sameColumns() {
      return this.leftEdge().rightEdge();
    }
    sameRows() {
      return this.topEdge().bottomEdge();
    }
  };
  var OrderConstraint = class {
    // a entirely below b (or above), optionally with a minimum row gap.
    constructor(a, b, dir) {
      this.kind = "binary";
      this.a = a;
      this.b = b;
      this.dir = dir;
      this.gap = 0;
    }
    byAtLeast(rows) {
      this.gap = rows;
      return this;
    }
    test(pa, pb) {
      if (this.dir === "below") return pa.r >= pb.r + pb.rSpan + this.gap;
      return pa.r + pa.rSpan + this.gap <= pb.r;
    }
  };
  var WhitespaceConstraint = class {
    constructor() {
      this.kind = "global";
      this.min = 0;
    }
    atLeast(frac) {
      this.min = frac;
      return this;
    }
    test(assignments, g) {
      const total = g.columns.length * g.rows.length;
      let occupied = 0;
      const seen = /* @__PURE__ */ new Set();
      for (const a of Object.values(assignments)) {
        for (let c = a.c; c < a.c + a.cSpan; c++) for (let r = a.r; r < a.r + a.rSpan; r++) {
          const key = c + ":" + r;
          if (!seen.has(key)) {
            seen.add(key);
            occupied++;
          }
        }
      }
      return 1 - occupied / total >= this.min;
    }
  };
  var DistinctSizesConstraint = class {
    // "The fewer the differences in the size of the illustrations, the quieter
    // the impression created by the design." (MB p.11)
    constructor() {
      this.kind = "global";
      this.max = Infinity;
    }
    atMost(n) {
      this.max = n;
      return this;
    }
    test(assignments) {
      const sizes = new Set(Object.values(assignments).map((a) => a.cSpan + "x" + a.rSpan));
      return sizes.size <= this.max;
    }
  };
  var field = (name) => new FieldConstraint(name);
  var align = (a, b) => new AlignConstraint(a, b);
  var below = (a, b) => new OrderConstraint(a, b, "below");
  var above = (a, b) => new OrderConstraint(a, b, "above");
  var whitespace = () => new WhitespaceConstraint();
  var distinctSizes = () => new DistinctSizesConstraint();

  // src/random.js
  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = h << 13 | h >>> 19;
    }
    return function() {
      h = Math.imul(h ^ h >>> 16, 2246822507);
      h = Math.imul(h ^ h >>> 13, 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }
  function sfc32(a, b, c, d) {
    return function() {
      a >>>= 0;
      b >>>= 0;
      c >>>= 0;
      d >>>= 0;
      let t = a + b | 0;
      a = b ^ b >>> 9;
      b = c + (c << 3) | 0;
      c = c << 21 | c >>> 11;
      d = d + 1 | 0;
      t = t + d | 0;
      c = c + t | 0;
      return (t >>> 0) / 4294967296;
    };
  }
  var Rand = class {
    constructor(seed) {
      const s = String(seed);
      const h = xmur3(s);
      this.r = sfc32(h(), h(), h(), h());
    }
    // float in [0, 1)
    dec() {
      return this.r();
    }
    // float in [a, b)
    num(a, b) {
      return a + (b - a) * this.r();
    }
    // integer in [a, b] inclusive
    int(a, b) {
      return Math.floor(this.num(a, b + 1));
    }
    // pick one element
    choice(arr) {
      return arr[this.int(0, arr.length - 1)];
    }
    // true with probability p
    bool(p = 0.5) {
      return this.r() < p;
    }
    // Fisher-Yates shuffle (returns a new array)
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = this.int(0, i);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
  };

  // src/score.js
  var DEFAULT_WEIGHTS = {
    sharedEdges: 1,
    // alignment axes calm the page (MB pp.60, 91)
    fewSizes: 2,
    // fewer distinct sizes = quieter (MB p.11)
    whitespaceTarget: 2,
    // pictures must dominate their whitespace, but a
    // rest zone matters (MB pp.69-70) — target band, not max
    balance: 1
    // type area floats high; mass shouldn't sink (MB p.51)
  };
  function scoreLayout(assignments, g, weights = DEFAULT_WEIGHTS) {
    const items = Object.values(assignments);
    if (items.length === 0) return 0;
    const C = g.columns.length, R = g.rows.length;
    let shared = 0;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.c === b.c) shared++;
      if (a.c + a.cSpan === b.c + b.cSpan) shared++;
      if (a.r === b.r) shared++;
      if (a.r + a.rSpan === b.r + b.rSpan) shared++;
    }
    const sharedScore = shared / (items.length * 2);
    const sizes = new Set(items.map((a) => a.cSpan + "x" + a.rSpan)).size;
    const fewScore = sizes <= 2 ? 1 : Math.max(0, 1 - (sizes - 2) * 0.34);
    const occupied = /* @__PURE__ */ new Set();
    for (const a of items) for (let c = a.c; c < a.c + a.cSpan; c++) for (let r = a.r; r < a.r + a.rSpan; r++) occupied.add(c + ":" + r);
    const ws = 1 - occupied.size / (C * R);
    const wsScore = ws < 0.15 ? ws / 0.15 : ws > 0.45 ? Math.max(0, 1 - (ws - 0.45) / 0.35) : 1;
    let mass = 0, my = 0;
    for (const key of occupied) {
      my += (+key.split(":")[1] + 0.5) / R;
      mass++;
    }
    const comY = my / mass;
    const balScore = comY <= 0.5 ? 1 - Math.abs(comY - 0.42) : Math.max(0, 1 - (comY - 0.5) * 2.5);
    return weights.sharedEdges * sharedScore + weights.fewSizes * fewScore + weights.whitespaceTarget * wsScore + weights.balance * balScore;
  }

  // src/programme.js
  function programme({ grid: g, content, constraints = [], scoring } = {}) {
    if (!g || !g.fields) throw new Error("programme requires a grid geometry");
    if (!content || Object.keys(content).length === 0) throw new Error("programme requires content items");
    const C = g.columns.length, R = g.rows.length;
    const names = Object.keys(content);
    const weights = { ...DEFAULT_WEIGHTS, ...scoring || {} };
    const unary = /* @__PURE__ */ new Map();
    const binary = [];
    const globals = [];
    for (const con of constraints) {
      if (con.kind === "unary") {
        if (!names.includes(con.name)) throw new Error(`Constraint on unknown item '${con.name}'`);
        if (!unary.has(con.name)) unary.set(con.name, []);
        unary.get(con.name).push(con);
      } else if (con.kind === "binary") {
        for (const n of [con.a, con.b]) if (!names.includes(n)) throw new Error(`Constraint on unknown item '${n}'`);
        binary.push(con);
      } else if (con.kind === "global") {
        globals.push(con);
      } else throw new Error("Unknown constraint kind");
    }
    function spanRange(v, max) {
      if (v == null) return [1, max];
      if (typeof v === "number") return [v, v];
      return [v[0], v[1]];
    }
    function candidatesFor(name) {
      const spec = content[name] || {};
      const [minC, maxC] = spanRange(spec.cols, C);
      const [minR, maxR] = spanRange(spec.rows, R);
      const tests = unary.get(name) || [];
      const out = [];
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        for (let rSpan = minR; rSpan <= Math.min(maxR, R - r); rSpan++) {
          for (let cSpan = minC; cSpan <= Math.min(maxC, C - c); cSpan++) {
            const a = { c, r, cSpan, rSpan };
            if (tests.every((t) => t.test(a, g))) out.push(a);
          }
        }
      }
      return out;
    }
    const overlaps = (a, b) => a.c < b.c + b.cSpan && b.c < a.c + a.cSpan && a.r < b.r + b.rSpan && b.r < a.r + a.rSpan;
    function* enumerate(locks = {}, rand = null) {
      const cand = names.map((n) => {
        if (locks[n]) return [locks[n]];
        const c = candidatesFor(n);
        return rand ? rand.shuffle(c) : c;
      });
      const placed = {};
      function* place(i) {
        if (i === names.length) {
          if (globals.every((con) => con.test(placed, g))) yield { ...placed };
          return;
        }
        const name = names[i];
        outer: for (const a of cand[i]) {
          for (let j = 0; j < i; j++) if (overlaps(a, placed[names[j]])) continue outer;
          for (const con of binary) {
            const pa = con.a === name ? a : placed[con.a];
            const pb = con.b === name ? a : placed[con.b];
            if (pa && pb && (con.a === name || con.b === name)) {
              if (!con.test(pa, pb)) continue outer;
            }
          }
          placed[name] = a;
          yield* place(i + 1);
          delete placed[name];
        }
      }
      yield* place(0);
    }
    function toLayout(assignments, meta = {}) {
      const rects = {};
      for (const [n, a] of Object.entries(assignments)) rects[n] = g.field(a.c, a.r, a.cSpan, a.rSpan);
      return {
        assignments,
        rects,
        grid: g,
        score: scoreLayout(assignments, g, weights),
        ...meta
      };
    }
    const api = {
      grid: g,
      // Every valid layout (deterministic order), up to `limit`.
      solutions({ limit = 1e4, locks = {} } = {}) {
        const out = [];
        for (const a of enumerate(locks)) {
          out.push(toLayout(a, { index: out.length }));
          if (out.length >= limit) break;
        }
        return out;
      },
      count({ limit = 1e6, locks = {} } = {}) {
        let n = 0;
        for (const _ of enumerate(locks)) if (++n >= limit) break;
        return n;
      },
      // A DIVERSE sample of the space, by randomised restarts: each restart
      // shuffles every item's candidate list with its own seed and takes the
      // first solution it finds. Unlike a truncated enumeration, each sample is
      // drawn from a different region — the space is explored, not skimmed.
      // Samples may repeat; that is what sampling means.
      sample(seed, n = 400, { locks = {} } = {}) {
        const out = [];
        for (let k = 0; k < n; k++) {
          const rand = new Rand(`sample:${seed}:${k}`);
          for (const a of enumerate(locks, rand)) {
            out.push(toLayout(a, { index: k }));
            break;
          }
        }
        return out;
      },
      // Seed → one layout. Deterministic: same seed, same layout.
      //
      // If the whole space is small, we enumerate it and choose from the best
      // `elite` fraction. If it is large, enumerating a prefix would confine us
      // to one corner of it (see enumerate), so instead we draw `samples`
      // independent randomised solutions from across the space, score those, and
      // choose from their elite. Either way the seed picks; only the pool it
      // picks from differs, and the large-space pool is a real sample.
      layout(seed, { pool = 2e4, elite = 0.2, locks = {}, samples = 500 } = {}) {
        const small = this.count({ limit: pool + 1, locks }) <= pool;
        const sols = small ? this.solutions({ limit: pool, locks }) : this.sample(seed, samples, { locks });
        if (sols.length === 0) throw new Error("Programme has no valid layouts under these constraints");
        const ranked = sols.slice().sort((a, b) => b.score - a.score || a.index - b.index);
        const take = Math.max(1, Math.floor(ranked.length * elite));
        const pick = ranked[new Rand("layout:" + seed).int(0, take - 1)];
        return { ...pick, seed, sampled: !small };
      },
      // Keep some placements from a previous layout, re-solve the rest.
      reroll(seed, { lock = [], from, ...opts } = {}) {
        if (!from) throw new Error("reroll needs { from: previousLayout }");
        const locks = {};
        for (const n of lock) {
          if (!from.assignments[n]) throw new Error(`Cannot lock unknown item '${n}'`);
          locks[n] = from.assignments[n];
        }
        return this.layout(seed, { ...opts, locks });
      }
    };
    return api;
  }

  // src/render/svg.js
  var esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  var STYLE = {
    page: "fill:white;stroke:#222;stroke-width:0.75",
    typeArea: "fill:none;stroke:#c8102e;stroke-width:0.5;stroke-dasharray:4 3",
    fieldStroke: "fill:none;stroke:#c8102e;stroke-width:0.5",
    baseline: "stroke:#c8102e;stroke-width:0.25;opacity:0.35",
    block: "fill:#9a9a9a;fill-opacity:0.85",
    diagonal: "stroke:#c8102e;stroke-width:0.6",
    label: "font-family:Helvetica,Arial,sans-serif;fill:white",
    unitLine: "stroke:#c8102e;stroke-width:0.2;opacity:0.3"
  };
  function renderSVG(subject, opts = {}) {
    if (subject && subject.byDivision) return renderMobile(subject, opts);
    if (subject && subject.rects && subject.grid) return renderLayout(subject, opts);
    if (subject && subject.fields) return renderGrid(subject, opts);
    throw new Error("renderSVG: pass a grid geometry, a layout, or a mobile grid");
  }
  function open(w, h, scale) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" width="${f(w * scale)}" height="${f(h * scale)}">`;
  }
  var f = (x) => +x.toFixed(2);
  function gridLayers(g, { showGrid = true, showBaselines = false, showTypeArea = true } = {}) {
    let s = "";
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
    return s + "</svg>";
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
    return s + "</svg>";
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
    return s + "</g></svg>";
  }

  // src/hyphenate.js
  var hyphenator = null;
  var HYPHEN_RULES = {
    minWordLength: 5,
    // shorter words are never broken
    minPrefix: 2,
    // at least this many characters before the hyphen
    minSuffix: 3,
    // and after it
    maxLadder: 2
    // at most this many consecutive lines may end in a hyphen
  };
  function setHyphenator(fn) {
    hyphenator = fn;
  }
  function getHyphenator() {
    return hyphenator;
  }
  function syllablesFrom(fn, separator = "\xAD") {
    return (word) => {
      const marked = fn(word);
      const s = typeof marked === "string" ? marked : String(marked);
      return s.split(separator).filter(Boolean);
    };
  }
  function breakPoints(word, rules = HYPHEN_RULES) {
    if (!hyphenator) return [];
    const m = /^([^\p{L}]*)(\p{L}+)([^\p{L}]*)$/u.exec(word);
    if (!m) return [];
    const [, lead, core, trail] = m;
    if (core.length < rules.minWordLength) return [];
    if (core.includes("-")) return [];
    let parts;
    try {
      parts = hyphenator(core);
    } catch {
      return [];
    }
    if (!parts || parts.length < 2) return [];
    const points = [];
    let head = "";
    for (let i = 0; i < parts.length - 1; i++) {
      head += parts[i];
      const tail = core.slice(head.length);
      if (head.length >= rules.minPrefix && tail.length >= rules.minSuffix) {
        points.push([lead + head + "-", tail + trail]);
      }
    }
    return points.reverse();
  }

  // src/linebreak.js
  var INF = 1e9;
  var KP_DEFAULTS = {
    tolerance: 3.5,
    // maximum |adjustment ratio| a line may be set at
    hyphenPenalty: 55,
    // the cost of breaking a word
    ladderPenalty: 3e3,
    // the cost of a second consecutive hyphen
    stretch: 0.6,
    // word space may stretch this fraction of itself
    shrink: 0.32,
    // …and shrink this fraction
    maxLines: 400
  };
  function breakParagraph(text, widthFor, st, opts = {}) {
    const base = { ...KP_DEFAULTS, ...opts };
    for (const factor of [1, 2, 4, 10, 30]) {
      const lines = breakOnce(text, widthFor, st, { ...base, tolerance: base.tolerance * factor });
      if (lines && lines.length) return lines;
    }
    return null;
  }
  function breakOnce(text, widthFor, st, opts = {}) {
    const o = { ...KP_DEFAULTS, ...opts };
    const mode = o.mode ?? "justify";
    const rules = o.rules ?? HYPHEN_RULES;
    const useHyphens = o.hyphenate !== false && !!getHyphenator();
    const words = String(text).split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const spaceW = measure(" ", st);
    const stretchW = spaceW * o.stretch;
    const shrinkW = spaceW * o.shrink;
    const cands = [];
    const wordW = words.map((w) => measure(w, st));
    const hyphens = words.map((w) => useHyphens ? breakPoints(w, rules) : []);
    const cum = [0];
    for (let i = 0; i < words.length; i++) cum.push(cum[i] + wordW[i]);
    const naturalInk = (i, j) => cum[j] - cum[i];
    const gaps = (i, j) => Math.max(0, j - i - 1);
    const points = [{ word: 0, head: null, hyphen: false }];
    for (let j = 1; j <= words.length; j++) {
      points.push({ word: j, head: null, hyphen: false });
      if (useHyphens && j < words.length) {
        for (const [head] of hyphens[j - 1] ?? []) {
          points.push({ word: j - 1, head, hyphen: true });
        }
      }
    }
    function lineFor(a, b) {
      const A = points[a], B = points[b];
      const startWord = A.head ? A.word + 1 : A.word;
      const tail = A.head ? tailOf(A) : null;
      const endWord = B.head ? B.word : B.word;
      if (endWord < startWord) return null;
      let ink = naturalInk(startWord, endWord);
      let n = endWord - startWord;
      if (tail) {
        ink += measure(tail, st);
        n += 1;
      }
      if (B.head) {
        ink += measure(B.head, st);
        n += 1;
      }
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
      for (let k2 = startWord; k2 < B.word; k2++) parts.push(words[k2]);
      if (B.head) parts.push(B.head);
      return parts.join(" ");
    }
    const best = /* @__PURE__ */ new Map();
    const key = (b, line, run) => b * 1e5 + line * 10 + run;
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
            if (isHyphen && run + 1 > rules.maxLadder) continue;
            const natural = L.ink + L.gaps * spaceW;
            const isLast = points[b].word === words.length && !points[b].head;
            if (natural - L.gaps * shrinkW > width) continue;
            if (!isLast && natural + L.gaps * stretchW < width * 0.35) continue;
            let cost;
            if (isLast) {
              cost = 0;
            } else if (mode === "justify") {
              const slack = width - natural;
              const r = slack >= 0 ? L.gaps ? slack / (L.gaps * stretchW) : INF : L.gaps ? slack / (L.gaps * shrinkW) : -INF;
              if (!isFinite(r) || Math.abs(r) > o.tolerance) continue;
              cost = 100 * Math.abs(r) ** 3;
            } else {
              const slack = width - natural;
              if (slack < 0) continue;
              cost = (slack / width) ** 2 * 100;
            }
            if (isHyphen) cost += o.hyphenPenalty;
            if (isHyphen && run >= 1) cost += o.ladderPenalty;
            const nrun = isHyphen ? run + 1 : 0;
            const k2 = key(b, line + 1, nrun);
            const total = cur.cost + cost;
            const prev = best.get(k2);
            if (!prev || total < prev.cost) best.set(k2, { cost: total, from: a, line, run });
            if (isLast) finals.push({ k: k2, cost: total });
          }
        }
      }
    }
    if (!finals.length) return null;
    finals.sort((x, y) => x.cost - y.cost);
    const lines = [];
    let k = finals[0].k;
    while (true) {
      const node = best.get(k);
      const b = Math.floor(k / 1e5);
      if (node.from < 0) break;
      lines.unshift(textFor(node.from, b));
      k = key(node.from, node.line, node.run);
    }
    return lines;
  }

  // src/type.js
  var HELVETICA = {
    " ": 278,
    "!": 278,
    '"': 355,
    "#": 556,
    "$": 556,
    "%": 889,
    "&": 667,
    "'": 191,
    "(": 333,
    ")": 333,
    "*": 389,
    "+": 584,
    ",": 278,
    "-": 333,
    ".": 278,
    "/": 278,
    "0": 556,
    "1": 556,
    "2": 556,
    "3": 556,
    "4": 556,
    "5": 556,
    "6": 556,
    "7": 556,
    "8": 556,
    "9": 556,
    ":": 278,
    ";": 278,
    "<": 584,
    "=": 584,
    ">": 584,
    "?": 556,
    "@": 1015,
    A: 667,
    B: 667,
    C: 722,
    D: 722,
    E: 667,
    F: 611,
    G: 778,
    H: 722,
    I: 278,
    J: 500,
    K: 667,
    L: 556,
    M: 833,
    N: 722,
    O: 778,
    P: 667,
    Q: 778,
    R: 722,
    S: 667,
    T: 611,
    U: 722,
    V: 667,
    W: 944,
    X: 667,
    Y: 667,
    Z: 611,
    "[": 278,
    "\\": 278,
    "]": 278,
    "^": 469,
    "_": 556,
    "`": 333,
    a: 556,
    b: 556,
    c: 500,
    d: 556,
    e: 556,
    f: 278,
    g: 556,
    h: 556,
    i: 222,
    j: 222,
    k: 500,
    l: 222,
    m: 833,
    n: 556,
    o: 556,
    p: 556,
    q: 556,
    r: 333,
    s: 500,
    t: 278,
    u: 556,
    v: 500,
    w: 722,
    x: 500,
    y: 500,
    z: 500,
    "{": 334,
    "|": 260,
    "}": 334,
    "~": 584
  };
  var TIMES = {
    " ": 250,
    "!": 333,
    '"': 408,
    "#": 500,
    "$": 500,
    "%": 833,
    "&": 778,
    "'": 180,
    "(": 333,
    ")": 333,
    "*": 500,
    "+": 564,
    ",": 250,
    "-": 333,
    ".": 250,
    "/": 278,
    "0": 500,
    "1": 500,
    "2": 500,
    "3": 500,
    "4": 500,
    "5": 500,
    "6": 500,
    "7": 500,
    "8": 500,
    "9": 500,
    ":": 278,
    ";": 278,
    "<": 564,
    "=": 564,
    ">": 564,
    "?": 444,
    "@": 921,
    A: 722,
    B: 667,
    C: 667,
    D: 722,
    E: 611,
    F: 556,
    G: 722,
    H: 722,
    I: 333,
    J: 389,
    K: 722,
    L: 611,
    M: 889,
    N: 722,
    O: 722,
    P: 556,
    Q: 722,
    R: 667,
    S: 556,
    T: 611,
    U: 722,
    V: 722,
    W: 944,
    X: 722,
    Y: 722,
    Z: 611,
    "[": 333,
    "\\": 278,
    "]": 333,
    "^": 469,
    "_": 500,
    "`": 333,
    a: 444,
    b: 500,
    c: 444,
    d: 500,
    e: 444,
    f: 333,
    g: 500,
    h: 500,
    i: 278,
    j: 278,
    k: 500,
    l: 278,
    m: 778,
    n: 500,
    o: 500,
    p: 500,
    q: 500,
    r: 333,
    s: 389,
    t: 278,
    u: 500,
    v: 500,
    w: 722,
    x: 500,
    y: 500,
    z: 444,
    "{": 480,
    "|": 200,
    "}": 480,
    "~": 541
  };
  var METRICS = {
    helvetica: { widths: HELVETICA, fallbackWidth: 556, capHeight: 0.717, xHeight: 0.523, descent: 0.207, family: "Helvetica, Arial, sans-serif" },
    times: { widths: TIMES, fallbackWidth: 500, capHeight: 0.662, xHeight: 0.45, descent: 0.217, family: '"Times New Roman", Times, serif' }
  };
  var BOLD_FACTOR = 1.06;
  var FONT_FACES = [];
  function registerFont(name, {
    family,
    widths,
    fallbackWidth = 500,
    capHeight,
    xHeight,
    descent,
    boxAscent,
    boxDescent,
    dataUri,
    format = "woff2",
    weight = "normal",
    fontStyle = "normal"
  } = {}) {
    if (!family || !widths || !capHeight || !descent) {
      throw new Error("registerFont needs family, widths, capHeight, descent");
    }
    METRICS[name] = { widths, fallbackWidth, capHeight, xHeight: xHeight ?? 0.5, descent, boxAscent, boxDescent, family };
    if (dataUri) {
      FONT_FACES.push(
        `@font-face{font-family:${JSON.stringify(family.split(",")[0].trim())};src:url(${dataUri}) format("${format}");font-weight:${weight};font-style:${fontStyle};}`
      );
    }
    return METRICS[name];
  }
  function fontFaceCSS() {
    return FONT_FACES.join("\n");
  }
  function fontMetrics(font = "helvetica") {
    const m = METRICS[font];
    if (!m) throw new Error(`Unknown font '${font}' (have: ${Object.keys(METRICS).join(", ")})`);
    return m;
  }
  function style(size, leading, opts = {}) {
    const s = { size, leading, lineHeight: size + leading, font: opts.font ?? "helvetica", weight: opts.weight ?? "normal", italic: !!opts.italic };
    fontMetrics(s.font);
    return s;
  }
  var measurer = null;
  function setMeasurer(fn) {
    measurer = fn;
  }
  function getMeasurer() {
    return measurer;
  }
  var boxMetrics = null;
  function setBoxMetrics(fn) {
    boxMetrics = fn;
  }
  function getBoxMetrics() {
    return boxMetrics;
  }
  function measure(text, st) {
    if (measurer) return measurer(text, st);
    return measureFromTables(text, st);
  }
  var JOINING_SCRIPTS = /[؀-ۿݐ-ݿࢠ-ࣿ܀-ݏ߀-߿᠀-᢯ﭐ-﷿ﹰ-ﻼ]/;
  function measureFromTables(text, st) {
    if (JOINING_SCRIPTS.test(text)) {
      throw new Error(
        "This text contains a joining script (Arabic, Syriac, ...), and joining scripts must be measured SHAPED: the width of a word is a property of its connected, contextual forms, which no per-codepoint width table can know. Compose in a browser (or headless Chrome) after useBrowserFonts(), where measure() asks canvas about the very glyph run it will draw \u2014 see the Arabic book\u2019s builder in the geviert repository for the working pattern."
      );
    }
    const m = fontMetrics(st.font);
    let units = 0;
    for (const ch of text) units += m.widths[ch] ?? m.fallbackWidth;
    let w = units / 1e3 * st.size;
    if (st.weight === "bold" || st.weight === "semibold") w *= BOLD_FACTOR;
    return w;
  }
  var greedyBreaker = null;
  function setGreedyBreaker(fn) {
    greedyBreaker = fn;
  }
  function breakLines(text, width, st, opts = {}) {
    if (greedyBreaker && opts.optimal === false) {
      const fast = greedyBreaker(text, width, st);
      if (fast) return fast;
    }
    return breakVariable(text, () => width, st, opts);
  }
  function breakVariable(text, widthFor, st, opts = {}) {
    const { optimal = true, mode = "left" } = opts;
    if (optimal) {
      const lines = breakParagraph(text, widthFor, st, { ...opts, mode });
      if (lines && lines.length) return lines;
    }
    return breakGreedy(text, widthFor, st, opts);
  }
  function breakGreedy(text, widthFor, st, { hyphenate = true, rules = HYPHEN_RULES } = {}) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    let ladder = 0;
    const flush = () => {
      if (line) {
        lines.push(line);
        line = "";
      }
    };
    for (let wi = 0; wi < words.length; wi++) {
      const w = words[wi];
      const width = widthFor(lines.length);
      const candidate = line ? line + " " + w : w;
      if (!line || measure(candidate, st) <= width) {
        line = candidate;
        continue;
      }
      let placed = false;
      if (hyphenate && getHyphenator() && ladder < rules.maxLadder) {
        const room = width - measure(line + " ", st);
        for (const [head, tail] of breakPoints(w, rules)) {
          if (measure(head, st) <= room) {
            lines.push(line + " " + head);
            line = "";
            ladder++;
            words[wi] = tail;
            wi--;
            placed = true;
            break;
          }
        }
      }
      if (placed) continue;
      flush();
      ladder = 0;
      let rest = w;
      while (hyphenate && getHyphenator() && measure(rest, st) > widthFor(lines.length)) {
        const lw = widthFor(lines.length);
        const pt2 = breakPoints(rest, rules).find(([head]) => measure(head, st) <= lw);
        if (!pt2) break;
        lines.push(pt2[0]);
        rest = pt2[1];
      }
      line = rest;
    }
    flush();
    return lines;
  }
  function wordsPerLine(width, st, averageWordChars = 5.5) {
    const avgWord = measure("n".repeat(Math.round(averageWordChars)), st) + measure(" ", st);
    return width / avgWord;
  }
  function dropCap(letter, { bodyStyle, lines = 3, font, weight = "bold", italic = false, color, sidebearing, snap = false } = {}) {
    if (!bodyStyle) throw new Error("dropCap needs the bodyStyle it must register with");
    const f3 = font ?? bodyStyle.font;
    const m = fontMetrics(f3);
    const bodyCap = fontMetrics(bodyStyle.font).capHeight * bodyStyle.size;
    const target = (lines - 1) * bodyStyle.lineHeight + bodyCap;
    const size = snap ? Math.round(target / m.capHeight) : target / m.capHeight;
    const st = style(size, lines * bodyStyle.lineHeight - size, { font: f3, weight, italic });
    const ink = measure(letter, st);
    const side = sidebearing ?? measure(" ", bodyStyle);
    const bodyDescent = fontMetrics(bodyStyle.font).descent * bodyStyle.size;
    const offsetY = m.descent * size - bodyDescent;
    return { letter, style: st, width: ink + side, lines, offsetY, color };
  }
  function sizeForMeasure(width, {
    words = 8,
    font = "helvetica",
    min = 8,
    max = 12,
    leadingRatio = 0.2,
    weight = "normal"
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
  function typeSystem({ module, roles }) {
    const problems = [];
    for (const [name, st] of Object.entries(roles)) {
      const lh = st.lineHeight;
      const divides = module % lh === 0 || lh % module === 0;
      if (!divides) {
        const legal = [];
        for (let cand = Math.max(2, lh - 6); cand <= lh + 12 && legal.length < 4; cand++) {
          if (module % cand === 0 || cand % module === 0) {
            legal.push(`${st.size}/${cand - st.size} (line ${cand})`);
          }
        }
        problems.push(`${name}: line height ${lh}pt (${st.size}pt + ${st.leading}pt) does not register with the ${module}pt module. Every distance on the page is a multiple of one module, so line heights must divide it or be divided by it (MB pp.59, 66). Nearest legal settings for ${st.size}pt: ${legal.join(", ") || "none nearby; consider a different module"}.`);
      }
    }
    if (problems.length) throw new Error("Type system breaks baseline register:\n  " + problems.join("\n  "));
    return { module, roles };
  }

  // src/render/page.js
  var f2 = (x) => +x.toFixed(2);
  var esc2 = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function renderPage({ grid: g, page, items = [], showGrid = false, showBaselines = false, background = "white", scale = 1 } = {}) {
    const pg = page ?? g?.page;
    if (!pg) throw new Error("renderPage requires a grid geometry or an explicit page {w, h}");
    let defs = "";
    let body = "";
    renderPage._serial = (renderPage._serial ?? 0) + 1;
    let clipId = 0;
    const clipName = () => `clip-p${renderPage._serial}-${clipId++}`;
    body += `<rect x="0" y="0" width="${f2(pg.w)}" height="${f2(pg.h)}" fill="${background}" stroke="#222" stroke-width="0.75"/>`;
    if (g && showBaselines && g.line) {
      for (const y of g.baselines()) {
        body += `<line x1="${f2(g.typeArea.x)}" y1="${f2(y)}" x2="${f2(g.typeArea.x + g.typeArea.w)}" y2="${f2(y)}" stroke="#c8102e" stroke-width="0.25" opacity="0.3"/>`;
      }
    }
    if (g && showGrid) {
      for (const fld of g.fields) {
        body += `<rect x="${f2(fld.x)}" y="${f2(fld.y)}" width="${f2(fld.w)}" height="${f2(fld.h)}" fill="none" stroke="#c8102e" stroke-width="0.4" opacity="0.6"/>`;
      }
    }
    for (const item of items) {
      const rect = item.rect ?? g.field(...item.at);
      if (!rect) throw new Error("item needs rect or at");
      if (item.kind === "text") body += textItem(rect, item);
      else if (item.kind === "image") {
        const r = imageItem(rect, item, clipName());
        defs += r.defs;
        body += r.body;
      } else if (item.kind === "block") body += `<rect x="${f2(rect.x)}" y="${f2(rect.y)}" width="${f2(rect.w)}" height="${f2(rect.h)}" fill="${item.fill ?? "#9a9a9a"}"${item.blend ? ` style="mix-blend-mode:${item.blend}"` : ""}/>`;
      else if (item.kind === "rule") body += `<line x1="${f2(rect.x)}" y1="${f2(rect.y)}" x2="${f2(rect.x + rect.w)}" y2="${f2(rect.y)}" stroke="${item.color ?? "#111"}" stroke-width="${item.width ?? 1}"/>`;
      else if (item.kind === "frame") body += `<rect x="${f2(rect.x)}" y="${f2(rect.y)}" width="${f2(rect.w)}" height="${f2(rect.h)}" fill="none" stroke="${item.color ?? "#111"}" stroke-width="${item.width ?? 1}"/>`;
      else if (item.kind === "chart") body += chartItem(rect, item);
      else throw new Error(`Unknown item kind '${item.kind}'`);
    }
    const faces = fontFaceCSS();
    if (faces) defs += `<style>${faces}</style>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(pg.w)} ${f2(pg.h)}" width="${f2(pg.w * scale)}" height="${f2(pg.h * scale)}">` + (defs ? `<defs>${defs}</defs>` : "") + body + "</svg>";
  }
  function chartItem(rect, item) {
    const data = item.data ?? [];
    if (!data.length) return "";
    const lh = item.line ?? item.labelStyle?.lineHeight ?? 12;
    const ls = item.labelStyle;
    const labelBand = ls ? lh : 0;
    const plotH = rect.h - labelBand;
    const usable = Math.floor(plotH / lh) - 1;
    const max = item.max ?? Math.max(...data.map((d) => d.value));
    const gap = item.gap ?? Math.max(4, rect.w * 0.02);
    const barW = (rect.w - gap * (data.length - 1)) / data.length;
    const axisY = rect.y + plotH;
    let s = "";
    data.forEach((d, i) => {
      const linesTall = Math.max(d.value > 0 ? 1 : 0, Math.round(d.value / max * usable));
      const h = linesTall * lh;
      const x = rect.x + i * (barW + gap);
      s += `<rect x="${f2(x)}" y="${f2(axisY - h)}" width="${f2(barW)}" height="${f2(h)}" fill="${item.barColor ?? "#c8102e"}"/>`;
      if (item.valueStyle ?? ls) {
        const vs = item.valueStyle ?? ls;
        const vm = fontMetrics(vs.font);
        s += `<text x="${f2(x)}" y="${f2(axisY - h - vm.descent * vs.size - (lh - vs.size) / 2)}" font-family='${vm.family.replace(/'/g, "")}' font-size="${f2(vs.size)}" fill="${item.color ?? "#111"}">${esc2(item.format ? item.format(d.value) : d.value)}</text>`;
      }
      if (ls) {
        const lm = fontMetrics(ls.font);
        s += `<text x="${f2(x)}" y="${f2(axisY + lh - lm.descent * ls.size)}" font-family='${lm.family.replace(/'/g, "")}' font-size="${f2(ls.size)}" fill="${item.color ?? "#111"}">${esc2(d.label ?? "")}</text>`;
      }
    });
    s += `<line x1="${f2(rect.x)}" y1="${f2(axisY)}" x2="${f2(rect.x + rect.w)}" y2="${f2(axisY)}" stroke="${item.color ?? "#111"}" stroke-width="${item.axisWidth ?? 0.75}"/>`;
    return s;
  }
  function justifyLineRTL(line, leftX, baseline, width, st, limits, rightX) {
    const words = line.split(" ");
    const inkW = words.reduce((n, w) => n + measure(w, st), 0);
    const gaps = words.length - 1;
    const space = gaps > 0 ? (width - inkW) / gaps : 0;
    const natural = measure(" ", st);
    const MIN = natural * (limits?.shrink ?? 0.55), MAX = natural * (limits?.stretch ?? 4);
    if (space > MAX || space < MIN) {
      return `<text x="${f2(rightX)}" y="${f2(baseline)}">${esc2(line)}</text>`;
    }
    let cx = rightX, out = "";
    for (const w of words) {
      out += `<text x="${f2(cx)}" y="${f2(baseline)}">${esc2(w)}</text>`;
      cx -= measure(w, st) + space;
    }
    return out;
  }
  function textItem(rect, item) {
    const st = item.style;
    if (!st || !st.lineHeight) throw new Error(`text item needs a style() (got: ${JSON.stringify(st)})`);
    const m = fontMetrics(st.font);
    const lh = st.lineHeight;
    let tintSvg = "";
    let textRect = rect;
    if (item.tint) {
      const pad = item.tint.pad ?? Math.max(3, st.size * 0.5);
      const fill2 = item.tint.fill ?? "#c8102e";
      if ((item.tint.mode ?? "inset") === "inset") {
        tintSvg = `<rect x="${f2(rect.x)}" y="${f2(rect.y)}" width="${f2(rect.w)}" height="${f2(rect.h)}" fill="${fill2}"/>`;
        textRect = { x: rect.x + pad, y: rect.y, w: rect.w - 2 * pad, h: rect.h };
      } else {
        tintSvg = `<rect x="${f2(rect.x - pad)}" y="${f2(rect.y)}" width="${f2(rect.w + 2 * pad)}" height="${f2(rect.h)}" fill="${fill2}"/>`;
      }
    }
    rect = textRect;
    const maxLines = Math.max(0, Math.floor(rect.h / lh + 1e-6));
    const lines = (item.lines ?? breakLines(item.text, rect.w, st)).slice(0, maxLines);
    if (lines.length === 0) return tintSvg;
    const descent = m.descent * st.size;
    const startSlot = item.anchor === "bottom" ? maxLines - lines.length : 0;
    const fontAttrs = `font-family='${m.family.replace(/'/g, "")}' font-size="${f2(st.size)}"` + (st.weight && st.weight !== "normal" ? ` font-weight="${st.weight === "semibold" ? 600 : st.weight}"` : "") + (st.italic ? ' font-style="italic"' : "");
    const fill = item.color ?? "#111";
    const rtl = item.dir === "rtl";
    const anchor = item.align === "center" ? ` text-anchor="middle"` : "";
    const tx = item.align === "center" ? rect.x + rect.w / 2 : rtl ? rect.x + rect.w : rect.x;
    let s = tintSvg + `<g ${fontAttrs} fill="${fill}"${anchor}${rtl ? ' direction="rtl"' : ""}>`;
    lines.forEach((line, i) => {
      const baseline = rect.y + (startSlot + i + 1) * lh - descent;
      const lineX = item.indents?.[i] != null ? rtl ? tx - item.indents[i] : tx + item.indents[i] : tx;
      const lineW = item.indents?.[i] != null ? rect.w - item.indents[i] : rect.w;
      const isLast = i === lines.length - 1 || item.flush?.[i] === true;
      if (item.align === "justify" && !isLast && line.includes(" ")) {
        s += rtl ? justifyLineRTL(line, rect.x, baseline, lineW, st, item.justify, lineX) : justifyLine(line, lineX, baseline, lineW, st, item.justify);
      } else {
        s += `<text x="${f2(lineX)}" y="${f2(baseline)}">${esc2(line)}</text>`;
      }
    });
    s += "</g>";
    if (item.rotate) {
      const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
      const [rx, ry] = item.rotateAbout === "start" ? [rect.x, rect.y] : [cx, cy];
      s = `<g transform="rotate(${f2(item.rotate)} ${f2(rx)} ${f2(ry)})">${s}</g>`;
    }
    return s;
  }
  function duotoneFilter(id2, shadow, highlight) {
    const c = (hex) => {
      const h = hex.replace("#", "");
      const n = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
      return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
    };
    const s = c(shadow), l = c(highlight);
    const tableR = `${s[0]} ${l[0]}`, tableG = `${s[1]} ${l[1]}`, tableB = `${s[2]} ${l[2]}`;
    return `<filter id="${id2}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="${tableR}"/><feFuncG type="table" tableValues="${tableG}"/><feFuncB type="table" tableValues="${tableB}"/></feComponentTransfer></filter>`;
  }
  function justifyLine(line, x, baseline, width, st, limits) {
    const words = line.split(" ");
    const inkW = words.reduce((n, w) => n + measure(w, st), 0);
    const gaps = words.length - 1;
    const space = gaps > 0 ? (width - inkW) / gaps : 0;
    const natural = measure(" ", st);
    const MIN = natural * (limits?.shrink ?? 0.55), MAX = natural * (limits?.stretch ?? 4);
    if (space > MAX || space < MIN) {
      return `<text x="${f2(x)}" y="${f2(baseline)}">${esc2(line)}</text>`;
    }
    let cx = x, out = "";
    for (const w of words) {
      out += `<text x="${f2(cx)}" y="${f2(baseline)}">${esc2(w)}</text>`;
      cx += measure(w, st) + space;
    }
    return out;
  }
  function imageItem(rect, item, clip) {
    let defs = `<clipPath id="${clip}"><rect x="${f2(rect.x)}" y="${f2(rect.y)}" width="${f2(rect.w)}" height="${f2(rect.h)}"/></clipPath>`;
    let filterAttr = "";
    if (item.duotone) {
      const fid = clip + "-duo";
      defs += duotoneFilter(fid, item.duotone.shadow ?? "#111", item.duotone.highlight ?? "#fff");
      filterAttr = ` filter="url(#${fid})"`;
    }
    if (item.href) {
      const body2 = `<image href="${esc2(item.href)}" x="${f2(rect.x)}" y="${f2(rect.y)}" width="${f2(rect.w)}" height="${f2(rect.h)}" preserveAspectRatio="${item.fit === "meet" ? "xMidYMid meet" : "xMidYMid slice"}" clip-path="url(#${clip})"${filterAttr}/>`;
      return { defs, body: body2 };
    }
    const rand = new Rand("img:" + (item.seed ?? id));
    const tones = item.tone === "warm" ? ["#2b2b2b", "#494540", "#6e675e", "#8f867a", "#b3a898"] : ["#20242a", "#3a4149", "#565f6a", "#79838f", "#9aa4b0"];
    let body = `<g clip-path="url(#${clip})">`;
    body += `<rect x="${f2(rect.x)}" y="${f2(rect.y)}" width="${f2(rect.w)}" height="${f2(rect.h)}" fill="${tones[0]}"/>`;
    const n = 7 + rand.int(0, 5);
    for (let i = 0; i < n; i++) {
      const cx = rect.x + rand.dec() * rect.w;
      const cy = rect.y + rand.dec() * rect.h;
      const r = (0.12 + rand.dec() * 0.45) * Math.min(rect.w, rect.h);
      body += `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}" fill="${rand.choice(tones.slice(1))}" opacity="${f2(0.5 + rand.dec() * 0.5)}"/>`;
    }
    body += "</g>";
    return { defs, body };
  }

  // src/render/dom.js
  var px = (v, s) => `${(v * s).toFixed(2)}px`;
  var baselineCache = /* @__PURE__ */ new Map();
  function baselineOffset(doc, cssFont2, lineHeightPx) {
    const key = `${cssFont2}|${lineHeightPx}`;
    if (baselineCache.has(key)) return baselineCache.get(key);
    const probe = doc.createElement("div");
    probe.style.cssText = `position:absolute;visibility:hidden;left:-9999px;top:0;white-space:pre;font:${cssFont2};line-height:${lineHeightPx}px`;
    probe.textContent = "Hxpq";
    const mark = doc.createElement("span");
    mark.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    probe.appendChild(mark);
    doc.body.appendChild(probe);
    const offset = mark.getBoundingClientRect().top - probe.getBoundingClientRect().top;
    probe.remove();
    baselineCache.set(key, offset);
    return offset;
  }
  function renderDOM(page, container, { scale = 1, background, showGrid = false, showBaselines = false } = {}) {
    const g = page.grid;
    const pg = g?.page ?? page.page;
    const doc = container.ownerDocument;
    container.textContent = "";
    Object.assign(container.style, {
      position: "relative",
      width: px(pg.w, scale),
      height: px(pg.h, scale),
      overflow: "hidden",
      background: background ?? "transparent"
    });
    const add = (el, styles) => {
      Object.assign(el.style, styles);
      container.appendChild(el);
      return el;
    };
    if (g && showBaselines && g.line) {
      for (const y of g.baselines()) {
        add(doc.createElement("div"), {
          position: "absolute",
          left: px(g.typeArea.x, scale),
          top: px(y, scale),
          width: px(g.typeArea.w, scale),
          height: "0",
          borderTop: "0.5px solid rgba(200,16,46,.28)"
        });
      }
    }
    if (g && showGrid) {
      for (const f3 of g.fields) {
        add(doc.createElement("div"), {
          position: "absolute",
          left: px(f3.x, scale),
          top: px(f3.y, scale),
          width: px(f3.w, scale),
          height: px(f3.h, scale),
          outline: "0.5px solid rgba(200,16,46,.45)"
        });
      }
    }
    for (const item of page.items) {
      const rect = item.rect;
      if (!rect) continue;
      if (item.kind === "image") {
        const img = doc.createElement("img");
        img.src = item.href ?? "";
        img.alt = item.alt ?? "";
        add(img, {
          position: "absolute",
          left: px(rect.x, scale),
          top: px(rect.y, scale),
          width: px(rect.w, scale),
          height: px(rect.h, scale),
          objectFit: item.fit === "meet" ? "contain" : "cover",
          filter: item.duotone ? "grayscale(1)" : ""
        });
        continue;
      }
      if (item.kind === "block") {
        add(doc.createElement("div"), {
          position: "absolute",
          left: px(rect.x, scale),
          top: px(rect.y, scale),
          width: px(rect.w, scale),
          height: px(rect.h, scale),
          background: item.fill ?? "#999",
          mixBlendMode: item.blend ?? ""
        });
        continue;
      }
      if (item.kind === "frame") {
        add(doc.createElement("div"), {
          position: "absolute",
          left: px(rect.x, scale),
          top: px(rect.y, scale),
          width: px(rect.w, scale),
          height: px(rect.h, scale),
          boxSizing: "border-box",
          border: `${(item.width ?? 1) * scale}px solid ${item.color ?? "#111"}`
        });
        continue;
      }
      if (item.kind === "chart") {
        const data = item.data ?? [];
        const lh = item.line ?? item.labelStyle?.lineHeight ?? 12;
        const labelBand = item.labelStyle ? lh : 0;
        const plotH = rect.h - labelBand;
        const usable = Math.floor(plotH / lh) - 1;
        const max = item.max ?? Math.max(...data.map((d) => d.value), 1);
        const gap = item.gap ?? Math.max(4, rect.w * 0.02);
        const barW = (rect.w - gap * (data.length - 1)) / Math.max(1, data.length);
        data.forEach((d, i) => {
          const h = Math.max(d.value > 0 ? 1 : 0, Math.round(d.value / max * usable)) * lh;
          add(doc.createElement("div"), {
            position: "absolute",
            left: px(rect.x + i * (barW + gap), scale),
            top: px(rect.y + plotH - h, scale),
            width: px(barW, scale),
            height: px(h, scale),
            background: item.barColor ?? "#c8102e"
          });
          if (item.labelStyle) {
            const el = doc.createElement("div");
            el.textContent = d.label ?? "";
            add(el, {
              position: "absolute",
              left: px(rect.x + i * (barW + gap), scale),
              top: px(rect.y + plotH, scale),
              width: px(barW, scale),
              font: `${item.labelStyle.size * scale}px/${lh * scale}px ${fontMetrics(item.labelStyle.font).family}`,
              color: item.color ?? "#111",
              whiteSpace: "nowrap"
            });
          }
        });
        add(doc.createElement("div"), {
          position: "absolute",
          left: px(rect.x, scale),
          top: px(rect.y + plotH, scale),
          width: px(rect.w, scale),
          height: "0",
          borderTop: `${(item.axisWidth ?? 0.75) * scale}px solid ${item.color ?? "#111"}`
        });
        continue;
      }
      if (item.kind === "rule") {
        add(doc.createElement("div"), {
          position: "absolute",
          left: px(rect.x, scale),
          top: px(rect.y, scale),
          width: px(rect.w, scale),
          height: "0",
          borderTop: `${(item.width ?? 1) * scale}px solid ${item.color ?? "#111"}`
        });
        continue;
      }
      if (item.kind !== "text") continue;
      const st = item.style;
      const m = fontMetrics(st.font);
      const lines = item.lines ?? breakForDOM(item, rect, st);
      const descent = m.descent * st.size;
      const maxLines = Math.max(0, Math.floor(rect.h / st.lineHeight + 1e-6));
      const start = item.anchor === "bottom" ? maxLines - lines.length : 0;
      const cssFont2 = `${st.italic ? "italic " : ""}${st.weight === "semibold" ? 600 : st.weight} ${st.size * scale}px/${st.lineHeight * scale}px ${m.family}`;
      const block = doc.createElement("div");
      block.setAttribute("role", item.role ?? "paragraph");
      Object.assign(block.style, { position: "absolute", left: "0", top: "0" });
      lines.forEach((line, i) => {
        if (line === "") return;
        const baseline = rect.y + (start + i + 1) * st.lineHeight - descent;
        const indent = item.indents?.[i] ?? 0;
        const el = doc.createElement("div");
        const isLast = i === lines.length - 1 || item.flush?.[i] === true;
        const boxTop = baseline - baselineOffset(doc, cssFont2, st.lineHeight * scale) / scale;
        el.dataset.baseline = String(baseline);
        el.dataset.geviertLine = String(i);
        Object.assign(el.style, {
          position: "absolute",
          left: px(rect.x + indent, scale),
          top: px(boxTop, scale),
          width: px(rect.w - indent, scale),
          height: px(st.lineHeight, scale),
          font: cssFont2,
          color: item.color ?? "#111",
          whiteSpace: "pre",
          margin: "0",
          direction: item.dir === "rtl" ? "rtl" : "",
          textAlign: item.align === "center" ? "center" : item.dir === "rtl" ? "right" : ""
        });
        el.textContent = line + (isLast ? "" : " ");
        if (item.align === "justify" && !isLast && line.includes(" ")) {
          const gaps = line.split(" ").length - 1;
          const extra = (rect.w - indent - measure(line, st)) / gaps;
          const natural = measure(" ", st);
          const space = natural + extra;
          if (space <= natural * (item.justify?.stretch ?? 4) && space >= natural * (item.justify?.shrink ?? 0.55)) {
            el.style.wordSpacing = px(extra, scale);
            el.style.whiteSpace = "nowrap";
          }
        }
        block.appendChild(el);
      });
      container.appendChild(block);
    }
    return container;
  }
  function breakForDOM(item, rect, st) {
    return breakLines(item.text ?? "", rect.w, st, { mode: item.align === "justify" ? "justify" : "left" }).slice(0, Math.floor(rect.h / st.lineHeight + 1e-6));
  }

  // src/box.js
  function morphologicalBox(spec) {
    const params = [];
    for (const [k, v] of Object.entries(spec)) {
      if (Array.isArray(v)) params.push({ key: k, components: v });
      else for (const [p, comps] of Object.entries(v)) params.push({ key: `${k}.${p}`, components: comps });
    }
    if (!params.length) throw new Error("morphologicalBox needs at least one parameter");
    for (const p of params) if (!p.components.length) throw new Error(`Parameter ${p.key} has no components`);
    const count = params.reduce((n, p) => n * p.components.length, 1);
    return {
      params,
      count,
      // The i-th chain in mixed-radix order (deterministic).
      at(i) {
        if (i < 0 || i >= count) throw new Error(`Chain index ${i} outside 0..${count - 1}`);
        const sel = {};
        let rest = i;
        for (let k = params.length - 1; k >= 0; k--) {
          const p = params[k];
          sel[p.key] = p.components[rest % p.components.length];
          rest = Math.floor(rest / p.components.length);
        }
        return sel;
      },
      // Seed → chain. Same seed, same selection, forever.
      pick(seed) {
        const r = new Rand("box:" + seed);
        const sel = {};
        for (const p of params) sel[p.key] = p.components[r.int(0, p.components.length - 1)];
        return sel;
      },
      // Enumerate chains (capped — boxes hold "thousands of solutions").
      enumerate(limit = 1e3) {
        const out = [];
        for (let i = 0; i < Math.min(count, limit); i++) out.push(this.at(i));
        return out;
      },
      // Validate a hand-built chain against the box.
      chain(selection) {
        for (const p of params) {
          if (!(p.key in selection)) throw new Error(`Chain missing parameter ${p.key}`);
          if (!p.components.includes(selection[p.key])) {
            throw new Error(`Chain has '${selection[p.key]}' for ${p.key}; box offers: ${p.components.join(", ")}`);
          }
        }
        return { ...selection };
      }
    };
  }
  var GERSTNER_TYPOGRAM = {
    basis: {
      components: ["word", "abbreviation", "word group", "combined"],
      typeface: ["sans-serif", "roman", "german", "some other", "combined"],
      technique: ["written", "drawn", "composed", "some other", "combined"]
    },
    colour: {
      shade: ["light", "medium", "dark", "combined"],
      value: ["chromatic", "achromatic", "mixed", "combined"]
    },
    appearance: {
      size: ["small", "medium", "large", "combined"],
      proportion: ["narrow", "usual", "broad", "combined"],
      boldness: ["lean", "normal", "fat", "combined"],
      inclination: ["upright", "oblique", "combined"]
    },
    expression: {
      readingDirection: ["from left to right", "from top to bottom", "from bottom to top", "otherwise", "combined"],
      spacing: ["narrow", "normal", "wide", "combined"],
      form: ["unmodified", "mutilated", "projected", "something else", "combined"],
      design: ["unmodified", "something omitted", "something replaced", "something added", "combined"]
    }
  };

  // src/compound.js
  var CField = class {
    constructor(name) {
      this.kind = "unary";
      this.name = name;
      this.tests = [];
    }
    _add(fn) {
      this.tests.push(fn);
      return this;
    }
    test(a, ctx) {
      return this.tests.every((t) => t(a, ctx));
    }
    onGrid(i) {
      return this._add((a) => a.g === i);
    }
    cols(n) {
      return this._add((a) => a.cSpan === n);
    }
    minCols(n) {
      return this._add((a) => a.cSpan >= n);
    }
    maxCols(n) {
      return this._add((a) => a.cSpan <= n);
    }
    rows(n) {
      return this._add((a) => a.rSpan === n);
    }
    minRows(n) {
      return this._add((a) => a.rSpan >= n);
    }
    maxRows(n) {
      return this._add((a) => a.rSpan <= n);
    }
    fullWidth() {
      return this._add((a, ctx) => a.cSpan === ctx.grids[a.g].columns.length);
    }
    // band as a fraction of the union type-area height, in point space
    inBand(where, frac = 1 / 3) {
      return this._add((a, ctx) => {
        const { y0, y1 } = ctx.bounds;
        const depth = (y1 - y0) * frac;
        if (where === "top") return a.y + a.h <= y0 + depth + 0.5;
        if (where === "bottom") return a.y >= y1 - depth - 0.5;
        if (where === "middle") return a.y >= y0 + (y1 - y0 - depth) / 2 - 0.5 && a.y + a.h <= y0 + (y1 - y0 + depth) / 2 + 0.5;
        throw new Error(`inBand: unknown band '${where}'`);
      });
    }
  };
  var CAlign = class {
    constructor(a, b) {
      this.kind = "binary";
      this.a = a;
      this.b = b;
      this.tests = [];
      this.tol = 0.5;
    }
    _add(fn) {
      this.tests.push(fn);
      return this;
    }
    test(pa, pb) {
      return this.tests.every((t) => t(pa, pb));
    }
    left() {
      return this._add((pa, pb) => Math.abs(pa.x - pb.x) < this.tol);
    }
    right() {
      return this._add((pa, pb) => Math.abs(pa.x + pa.w - (pb.x + pb.w)) < this.tol);
    }
    top() {
      return this._add((pa, pb) => Math.abs(pa.y - pb.y) < this.tol);
    }
    bottom() {
      return this._add((pa, pb) => Math.abs(pa.y + pa.h - (pb.y + pb.h)) < this.tol);
    }
  };
  var CBelow = class {
    constructor(a, b, dir) {
      this.kind = "binary";
      this.a = a;
      this.b = b;
      this.dir = dir;
      this.gapPt = 0;
    }
    byAtLeast(pt2) {
      this.gapPt = pt2;
      return this;
    }
    test(pa, pb) {
      if (this.dir === "below") return pa.y >= pb.y + pb.h + this.gapPt - 0.5;
      return pa.y + pa.h + this.gapPt <= pb.y + 0.5;
    }
  };
  var CWhitespace = class {
    constructor() {
      this.kind = "global";
      this.min = 0;
    }
    atLeast(frac) {
      this.min = frac;
      return this;
    }
    test(assignments, ctx) {
      const { x0, y0, x1, y1 } = ctx.bounds;
      const total = (x1 - x0) * (y1 - y0);
      let filled = 0;
      for (const a of Object.values(assignments)) filled += a.w * a.h;
      return 1 - filled / total >= this.min;
    }
  };
  var cfield = (name) => new CField(name);
  var calign = (a, b) => new CAlign(a, b);
  var cbelow = (a, b) => new CBelow(a, b, "below");
  var cabove = (a, b) => new CBelow(a, b, "above");
  var cwhitespace = () => new CWhitespace();
  var intersects = (a, b) => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;
  function score(assignments, ctx) {
    const items = Object.values(assignments);
    if (!items.length) return 0;
    const { x0, y0, x1, y1 } = ctx.bounds;
    let shared = 0;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (Math.abs(a.x - b.x) < 0.5) shared++;
      if (Math.abs(a.x + a.w - (b.x + b.w)) < 0.5) shared++;
      if (Math.abs(a.y - b.y) < 0.5) shared++;
      if (Math.abs(a.y + a.h - (b.y + b.h)) < 0.5) shared++;
    }
    const sizes = new Set(items.map((a) => `${a.w.toFixed(0)}x${a.h.toFixed(0)}`)).size;
    const fewScore = sizes <= 2 ? 1 : Math.max(0, 1 - (sizes - 2) * 0.34);
    let filled = 0, my = 0;
    for (const a of items) {
      filled += a.w * a.h;
      my += (a.y + a.h / 2 - y0) * a.w * a.h;
    }
    const ws = 1 - filled / ((x1 - x0) * (y1 - y0));
    const wsScore = ws < 0.15 ? ws / 0.15 : ws > 0.5 ? Math.max(0, 1 - (ws - 0.5) / 0.35) : 1;
    const comY = filled ? my / filled / (y1 - y0) : 0.5;
    const balScore = comY <= 0.5 ? 1 - Math.abs(comY - 0.42) : Math.max(0, 1 - (comY - 0.5) * 2.5);
    return shared / (items.length * 2) + 2 * fewScore + 2 * wsScore + balScore;
  }
  function compoundProgramme({ grids, content, constraints = [] } = {}) {
    if (!grids?.length) throw new Error("compoundProgramme requires grids: [geometry, ...]");
    if (!content || !Object.keys(content).length) throw new Error("compoundProgramme requires content");
    const bounds = {
      x0: Math.min(...grids.map((g) => g.typeArea.x)),
      y0: Math.min(...grids.map((g) => g.typeArea.y)),
      x1: Math.max(...grids.map((g) => g.typeArea.x + g.typeArea.w)),
      y1: Math.max(...grids.map((g) => g.typeArea.y + g.typeArea.h))
    };
    const ctx = { grids, bounds };
    const names = Object.keys(content);
    const unary = /* @__PURE__ */ new Map(), binary = [], globals = [];
    for (const con of constraints) {
      if (con.kind === "unary") {
        if (!unary.has(con.name)) unary.set(con.name, []);
        unary.get(con.name).push(con);
      } else if (con.kind === "binary") binary.push(con);
      else globals.push(con);
    }
    const range = (v, max) => v == null ? [1, max] : typeof v === "number" ? [v, v] : v;
    function candidatesFor(name) {
      const spec = content[name] || {};
      const gi = spec.grid ?? 0;
      const g = grids[gi];
      if (!g) throw new Error(`Item '${name}' assigned to missing grid ${gi}`);
      const C = g.columns.length, R = g.rows.length;
      const [minC, maxC] = range(spec.cols, C);
      const [minR, maxR] = range(spec.rows, R);
      const tests = unary.get(name) || [];
      const out = [];
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        for (let rSpan = minR; rSpan <= Math.min(maxR, R - r); rSpan++) {
          for (let cSpan = minC; cSpan <= Math.min(maxC, C - c); cSpan++) {
            const rect = g.field(c, r, cSpan, rSpan);
            const a = { g: gi, c, r, cSpan, rSpan, ...rect };
            if (tests.every((t) => t.test(a, ctx))) out.push(a);
          }
        }
      }
      return out;
    }
    function* enumerate(locks = {}, rand = null) {
      const cand = names.map((nm) => {
        if (locks[nm]) return [locks[nm]];
        const list = candidatesFor(nm);
        return rand ? rand.shuffle(list) : list;
      });
      const placed = {};
      function* place(i) {
        if (i === names.length) {
          if (globals.every((con) => con.test(placed, ctx))) yield { ...placed };
          return;
        }
        const name = names[i];
        outer: for (const a of cand[i]) {
          for (let j = 0; j < i; j++) if (intersects(a, placed[names[j]])) continue outer;
          for (const con of binary) {
            const pa = con.a === name ? a : placed[con.a];
            const pb = con.b === name ? a : placed[con.b];
            if (pa && pb && (con.a === name || con.b === name) && !con.test(pa, pb)) continue outer;
          }
          placed[name] = a;
          yield* place(i + 1);
          delete placed[name];
        }
      }
      yield* place(0);
    }
    function toLayout(assignments, meta = {}) {
      const rects = {};
      for (const [nm, a] of Object.entries(assignments)) rects[nm] = { x: a.x, y: a.y, w: a.w, h: a.h };
      return { assignments, rects, grids, score: score(assignments, ctx), ...meta };
    }
    return {
      grids,
      bounds,
      solutions({ limit = 1e4, locks = {} } = {}) {
        const out = [];
        for (const a of enumerate(locks)) {
          out.push(toLayout(a, { index: out.length }));
          if (out.length >= limit) break;
        }
        return out;
      },
      count({ limit = 1e6, locks = {} } = {}) {
        let n = 0;
        for (const _ of enumerate(locks)) if (++n >= limit) break;
        return n;
      },
      sample(seed, n = 400, { locks = {} } = {}) {
        const out = [];
        for (let k = 0; k < n; k++) {
          const rand = new Rand(`sample:${seed}:${k}`);
          for (const a of enumerate(locks, rand)) {
            out.push(toLayout(a, { index: k }));
            break;
          }
        }
        return out;
      },
      layout(seed, { pool = 2e4, elite = 0.2, locks = {}, samples = 500 } = {}) {
        const small = this.count({ limit: pool + 1, locks }) <= pool;
        const sols = small ? this.solutions({ limit: pool, locks }) : this.sample(seed, samples, { locks });
        if (!sols.length) throw new Error("No valid layouts under these constraints \u2014 loosen spans, bands, or whitespace");
        const ranked = sols.slice().sort((a, b) => b.score - a.score || a.index - b.index);
        const take = Math.max(1, Math.floor(ranked.length * elite));
        return { ...ranked[new Rand("compound:" + seed).int(0, take - 1)], seed };
      },
      reroll(seed, { lock = [], from, ...opts } = {}) {
        if (!from) throw new Error("reroll needs { from: previousLayout }");
        const locks = {};
        for (const nm of lock) locks[nm] = from.assignments[nm];
        return this.layout(seed, { ...opts, locks });
      }
    };
  }

  // src/flow.js
  function flowText(text, rects, st) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lh = st.lineHeight;
    let i = 0;
    const boxes = [];
    let spareLines = 0;
    for (const rect of rects) {
      const maxLines = Math.max(0, Math.floor(rect.h / lh + 1e-6));
      const lines = [];
      while (lines.length < maxLines && i < words.length) {
        let line = words[i++];
        while (i < words.length && measure(line + " " + words[i], st) <= rect.w + 1e-6) {
          line += " " + words[i++];
        }
        lines.push(line);
      }
      spareLines = maxLines - lines.length;
      boxes.push({ rect, lines });
    }
    const overflowWords = words.length - i;
    return {
      boxes,
      overflow: overflowWords > 0 ? words.slice(i).join(" ") : null,
      overflowWords,
      spareLines: overflowWords > 0 ? 0 : spareLines
    };
  }
  function flowParagraphs(paragraphs, rects, st, { keep = 2, widowControl = true, minLines = 2, mode = "left", optimal = true, styles = null, device = "line", indentWidth = null } = {}) {
    const paras = paragraphs.map((p) => typeof p === "string" ? { text: p } : p);
    const lh = st.lineHeight;
    const boxes = rects.map((rect) => ({ rect, lines: [], indents: [], flush: [], roles: [], slots: [], ruleAfter: [], used: 0, capacity: Math.max(0, Math.floor(rect.h / lh + 1e-6)) }));
    const initials = [];
    let bi = 0;
    let carry = null;
    const pushLine = (b, line, role, k, isFlush) => {
      if (isFlush) b.flush[b.lines.length] = true;
      b.lines.push(line);
      b.roles.push(role);
      b.slots.push(k);
      b.used += k;
    };
    const pushBlank = () => {
      const b = boxes[bi];
      if (b && b.used > 0 && b.used < b.capacity) pushLine(b, "", void 0, 1, false);
    };
    for (let pi = 0; pi < paras.length; pi++) {
      const para = paras[pi];
      if (bi >= boxes.length) return finish(boxes, paras.slice(pi));
      if (!carry) {
        const defaultGap = device === "indent" ? 0 : 1;
        const n = para.spaceBefore === false ? 0 : typeof para.spaceBefore === "number" ? para.spaceBefore : defaultGap;
        for (let q = 0; q < n; q++) pushBlank();
      }
      const wantIndent = device === "indent" && !carry && !para.initial && !para.role && !para.continued && pi > 0 && !paras[pi - 1].role && para.spaceBefore === void 0;
      const em = indentWidth ?? st.size;
      if (para.role) {
        const rst = styles?.[para.role];
        if (!rst) throw new Error(`paragraph role "${para.role}" has no style (pass styles to flowParagraphs)`);
        const k = rst.lineHeight / lh;
        if (!Number.isInteger(k) || k < 1) {
          const below2 = Math.floor(rst.lineHeight / lh) * lh;
          const above2 = Math.ceil(Math.max(1, rst.lineHeight / lh)) * lh;
          throw new Error(`role "${para.role}": line height ${rst.lineHeight}pt is not a whole multiple of the body line ${lh}pt, so its lines would drift off the lattice \u2014 titles must hold the register (MB pp.59, 66, 70). For a ${rst.size}pt face, use leading ${Math.max(0, below2 - rst.size)} (line ${below2}) or ${above2 - rst.size} (line ${above2}).`);
        }
        let placed = false;
        while (bi < boxes.length) {
          const b = boxes[bi];
          const hl = breakLines(para.text, b.rect.w, rst, { mode: "left", optimal });
          const next = paras[pi + 1];
          const needBelow = para.keepWithNext ? 1 + Math.max(keep, next?.initial?.lines ?? 0) : 0;
          if (b.capacity - b.used >= hl.length * k + needBelow) {
            for (const line of hl) pushLine(b, line, para.role, k, true);
            if (para.rule) b.ruleAfter[b.lines.length - 1] = true;
            placed = true;
            break;
          }
          bi++;
        }
        if (!placed) return finish(boxes, paras.slice(pi));
        const after = typeof para.spaceAfter === "number" ? para.spaceAfter : 0;
        for (let q = 0; q < after; q++) pushBlank();
        continue;
      }
      const init = para.initial;
      let lines = init ? breakIndented(para.text, boxes[bi].rect.w, st, init.lines, init.width, { mode, optimal }) : wantIndent ? breakIndented(para.text, boxes[bi].rect.w, st, 1, em, { mode, optimal }) : breakLines(para.text, boxes[bi].rect.w, st, { mode, optimal });
      let at = 0;
      let initialRecorded = false;
      let brokenAt = boxes[bi].rect.w;
      while (at < lines.length) {
        if (bi >= boxes.length) return finish(boxes, [carryOver(para, lines.slice(at), initialRecorded, at), ...paras.slice(pi + 1)]);
        const b = boxes[bi];
        let room = b.capacity - b.used;
        if (para.keepWithNext && at === 0) {
          const next = paras[pi + 1];
          const needBelow = Math.max(keep, next?.initial?.lines ?? 0);
          const need = lines.length + 1 + needBelow;
          if (room < need) {
            bi++;
            continue;
          }
        }
        if (widowControl && at === 0 && lines.length > 1 && room === 1) {
          bi++;
          continue;
        }
        if (init && at === 0 && room < Math.min(init.lines, lines.length)) {
          bi++;
          continue;
        }
        if (room <= 0) {
          bi++;
          continue;
        }
        const remaining = lines.length - at;
        if (widowControl && room < minLines && remaining > room) {
          bi++;
          continue;
        }
        if (widowControl && remaining >= minLines && room < minLines) {
          bi++;
          continue;
        }
        if (at === 0 && b.rect.w !== brokenAt) {
          lines = init ? breakIndented(para.text, b.rect.w, st, init.lines, init.width, { mode, optimal }) : wantIndent ? breakIndented(para.text, b.rect.w, st, 1, em, { mode, optimal }) : breakLines(para.text, b.rect.w, st, { mode, optimal });
          brokenAt = b.rect.w;
        }
        let take = Math.min(room, lines.length - at);
        if (widowControl && lines.length - at - take === 1 && take > 1) take -= 1;
        if (wantIndent && at === 0) b.indents[b.lines.length] = em;
        if (init && at === 0 && !initialRecorded) {
          initialRecorded = true;
          initials.push({ box: bi, line: b.lines.length, slot: b.used, letter: init.letter, initial: init });
          for (let k = 0; k < init.lines; k++) b.indents[b.lines.length + k] = init.width;
        }
        for (const line of lines.slice(at, at + take)) pushLine(b, line, void 0, 1, false);
        at += take;
        if (at >= lines.length && take > 0) b.flush[b.lines.length - 1] = true;
        if (at < lines.length) {
          bi++;
          if (bi < boxes.length && boxes[bi].rect.w !== b.rect.w) {
            lines = lines.slice(0, at).concat(breakLines(lines.slice(at).join(" "), boxes[bi].rect.w, st, { mode, optimal }));
          }
        }
      }
    }
    return finish(boxes, []);
    function carryOver(para, remainingLines, initialDrawn, linesPlaced) {
      const text = remainingLines.join(" ");
      if (linesPlaced === 0 && !initialDrawn) return { ...para, text };
      const { initial, keepWithNext, ...rest } = para;
      return { ...rest, text, spaceBefore: false, continued: true };
    }
    function finish(boxes2, leftover) {
      const last = boxes2[Math.min(bi, boxes2.length - 1)];
      const spare = leftover.length ? 0 : Math.max(0, (last?.capacity ?? 0) - (last?.used ?? 0));
      const overflowText = leftover.map((p) => p.text).join(" ");
      return {
        // trailing blanks only — leading ones never occur, and trimming them
        // would invalidate the recorded initial line indices
        boxes: boxes2.map((b) => {
          const lines = trimTrailing(b.lines);
          return {
            rect: b.rect,
            lines,
            indents: b.indents,
            flush: b.flush,
            roles: b.roles.slice(0, lines.length),
            slots: b.slots.slice(0, lines.length),
            ruleAfter: b.ruleAfter
          };
        }),
        initials,
        overflow: overflowText || null,
        overflowWords: overflowText ? overflowText.split(/\s+/).filter(Boolean).length : 0,
        overflowParagraphs: leftover,
        spareLines: spare
      };
    }
    function trimTrailing(lines) {
      const a = lines.slice();
      while (a.length && a[a.length - 1] === "") a.pop();
      return a;
    }
  }
  function breakIndented(text, width, st, n, indent, opts = {}) {
    return breakVariable(text, (i) => i < n ? width - indent : width, st, opts);
  }
  var initialIndents = (n, indent) => Array.from({ length: n }, () => indent);
  function story(text, rects, st, { color, marker = true, markerFill = "#c8102e" } = {}) {
    const flow = flowText(text, rects, st);
    const items = flow.boxes.filter((b) => b.lines.length > 0).map((b) => ({ kind: "text", rect: b.rect, lines: b.lines, text: "", style: st, color }));
    if (flow.overflow && marker && rects.length) {
      const last = rects[rects.length - 1];
      const s = Math.max(5, st.size * 0.7);
      items.push({ kind: "block", fill: markerFill, rect: { x: last.x + last.w - s, y: last.y + last.h - s, w: s, h: s } });
    }
    return { items, overflow: flow.overflow, overflowWords: flow.overflowWords, spareLines: flow.spareLines };
  }

  // src/helpers.js
  function folio(g, pageNumber, { placement = "second-column", lines = 2, style: st, side = "right" } = {}) {
    if (!st) throw new Error("folio needs the body style (folio size = body size, MB p.44)");
    const ta = g.typeArea;
    const y = ta.y + ta.h + (lines - 1) * (g.line ?? st.lineHeight);
    const numW = measure(String(pageNumber), st);
    const rect = { y, w: numW, h: st.lineHeight };
    if (placement === "second-column") rect.x = g.columns[Math.min(1, g.columns.length - 1)].x;
    else if (placement === "left") rect.x = ta.x;
    else if (placement === "outer") {
      rect.x = side === "left" ? ta.x : ta.x + ta.w - numW;
    } else if (placement === "center") rect.x = ta.x + ta.w / 2 - numW / 2;
    else throw new Error(`folio: unknown placement '${placement}'`);
    return { kind: "text", role: "folio", rect, text: String(pageNumber), lines: [String(pageNumber)], style: st };
  }
  function captionBelow(imageRect, text, st, { lines = 2, gapLines = 1 } = {}) {
    const lh = st.lineHeight;
    return {
      kind: "text",
      rect: {
        x: imageRect.x,
        y: imageRect.y + imageRect.h + gapLines * lh,
        w: imageRect.w,
        h: lines * lh
      },
      text,
      style: st,
      anchor: "top"
    };
  }
  function captionFit(g, st, airPt = 4) {
    if (!g.rowGutter) return 0;
    return Math.max(0, Math.floor((g.rowGutter - airPt) / st.lineHeight));
  }
  function gutterCaption(g, imageRect, text, st) {
    const bottom = imageRect.y + imageRect.h;
    if (bottom >= g.typeArea.y + g.typeArea.h - 1e-6) {
      throw new Error("No row gutter below the last field row \u2014 place the picture clear of the bottom row or caption it elsewhere");
    }
    const lines = captionFit(g, st);
    if (lines < 1) {
      throw new Error(
        `Row gutter (${g.rowGutter}pt) has no room for a ${st.lineHeight}pt caption line \u2014 construct the grid with caption lines in the gutter (MB p.63)`
      );
    }
    const used = lines * st.lineHeight;
    return {
      kind: "text",
      rect: {
        x: imageRect.x,
        y: imageRect.y + imageRect.h + (g.rowGutter - used) / 2,
        w: imageRect.w,
        h: used
      },
      text,
      style: st,
      anchor: "top"
    };
  }
  function figure(imageRect, caption, st, {
    captionLines = 2,
    gapLines = 1,
    bodyLine = null,
    clearLines = 1,
    image = {}
  } = {}) {
    const capItem = captionBelow(imageRect, caption, st, { lines: captionLines, gapLines });
    const rawH = capItem.rect.y + capItem.rect.h - imageRect.y;
    const line = bodyLine ?? st.lineHeight;
    const snappedH = Math.ceil(rawH / line) * line;
    return {
      items: [
        { rect: imageRect, kind: "image", ...image },
        capItem
      ],
      // The extent everything below must clear (includes the empty-line gap).
      rect: { x: imageRect.x, y: imageRect.y, w: imageRect.w, h: snappedH + clearLines * line }
    };
  }
  function subtitleSlot(g, column, lineIndex, { lines = 1 } = {}) {
    const lh = g.line;
    if (!lh) throw new Error("subtitleSlot needs a grid with a line");
    const col = g.columns[column];
    return { x: col.x, y: g.typeArea.y + lineIndex * lh, w: col.w, h: lines * lh };
  }
  function contentsLeaf(g, entries, {
    styles,
    title = "CONTENTS",
    roles = ["chapter", "head"],
    ink = "#111",
    accent = "#c8102e",
    leading = 2,
    span = null
  } = {}) {
    if (!styles?.body) throw new Error("contentsLeaf needs styles (body, and display/chapter for the title)");
    const st = styles.body, lh = g.line ?? st.lineHeight;
    const titleStyle = styles.display ?? styles.chapter ?? st;
    const ta = g.typeArea;
    const cols = span ?? Math.max(1, Math.round(g.columns.length / 2));
    const colW = g.field(0, 0, cols, 1).w;
    const items = [
      { kind: "text", rect: { x: ta.x, y: ta.y, w: ta.w, h: titleStyle.lineHeight }, text: title, style: titleStyle, color: ink }
    ];
    const listTop = g.rows[1]?.y ?? ta.y + 2 * lh;
    const capacity = Math.floor((ta.y + ta.h - listTop) / (leading * lh));
    const list = entries.filter((e) => roles.includes(e.role));
    let col = 0;
    list.forEach((e, i) => {
      const k = i % capacity;
      if (i > 0 && k === 0) col += cols;
      const x0 = g.field(Math.min(col, g.columns.length - cols), 0, cols, 1).x;
      const y = listTop + k * leading * lh;
      const indent = e.role === "head" ? st.size : 0;
      const num = String(e.page);
      const numW = measure(num, st);
      items.push(
        {
          kind: "text",
          rect: { x: x0 + indent, y, w: colW - indent - numW - 8, h: lh },
          lines: [e.title],
          text: "",
          style: st,
          color: ink
        },
        {
          kind: "text",
          rect: { x: x0 + colW - numW, y, w: numW, h: lh },
          lines: [num],
          text: "",
          style: st,
          color: accent
        }
      );
    });
    return items;
  }

  // src/document.js
  function composeDocument(opts = {}) {
    const {
      grid: grid2,
      styles,
      story: story2,
      title = null,
      titleRows = 2,
      figures = [],
      seed = "doc",
      folio: folio2 = { start: 1 },
      maxPages = 50,
      ink = null,
      // Text may run in columns WIDER than one grid column — the book's own page
      // sets 2 text columns across a 4-column grid (MB p.87). textSpan is how
      // many grid columns one text column occupies.
      textSpan = 1,
      // Figures snap to whole text columns (default when text spans >1 grid
      // column) so a picture never leaves a sliver of prose beside it.
      textSnap = null,
      // The page's relational rules, in cost units. Raise `newSize` for quieter
      // pages, raise `sameBand` for stronger rows-of-equals, lower everything for
      // looser, more surprising pages. This object IS the taste dial.
      harmony = { newSize: 1.2, sameBand: 1, sharedEdge: 0.35, stacked: 0.25, adrift: 0.8 },
      // How hard a picture is pulled toward the column its reference falls in.
      // A picture belongs near its reference, but the reference is on the PAGE —
      // the column is a weak preference, not a law. Held too high, this one number
      // pins every picture to one column (its anchor's), and with it the picture's
      // SIZE: a wide plate can only start in column 0, so it is always further from
      // the anchor than the narrow one, and never wins. Whole pages collapse into
      // a left-hand ladder. Normalised to the type area, so a grid of six columns
      // does not pull six times as hard as a grid of one.
      anchorPull = 0.45,
      // Where the variety lives: each page seededly chooses a band to sit its
      // pictures on, and whether to let one picture dominate. Coherence comes from
      // `harmony`; surprise comes from here.
      dispositions = { bands: [0, 1, 2], bandPull: 1.5, heroChance: 0.3, heroPull: 1 },
      // 'left' (ragged, the book's own demos) or 'justify' (flush both sides, MB p.80)
      bodyAlign = "left",
      // 'ltr' or 'rtl'. In RTL the reading order of text columns runs right to
      // left across the page, ragged setting falls on the LEFT, first-line
      // indents fall on the right, and justification stretches identically.
      direction = "ltr",
      // A text strip shallower than this many lines is left empty, never filled.
      // Two lines alone in a column still read as a fragment; three is the least
      // that reads as a column of prose.
      minSegmentLines = 3,
      // Set captions in the margin column when the page has one. Pass false to keep
      // them under their pictures even then.
      marginCaptions = true,
      // How a new paragraph announces itself: 'line' (an empty line) or 'indent'
      // (first line indented one em, paragraphs set solid) — MB p.34 names both.
      paragraphDevice = "line",
      // The em of the indent, when the device is 'indent'. Default: the body size.
      indentWidth = null,
      // Elastic limits for justified word spaces, in multiples of the natural
      // space: a line needing spaces outside them is left ragged. These are taste,
      // not canon — the canon only says lines may be set flush both sides (p.80).
      justify = { shrink: 0.55, stretch: 4 },
      // Breathing room around an under-caption, in points, before the band below
      // a captioned picture grows by another whole line (MB p.64).
      captionAir = 6,
      // The hairline under a titled line (placement example 8, p.47): how far into
      // the following empty line it sits (fraction of a body line), and its weight.
      titleRule = { offset: 0.35, width: 0.75 },
      // How a pull quote is sized to its field: the ceiling as a multiple of the
      // display size, and its leading as a fraction of its face.
      quoteFit = { ceiling: 2.2, leading: 0.28 },
      // Softmax temperature for the page composer's search. 0 = strict top-k, which
      // is a tunnel: the same corner of the space wins for every seed. Higher lets
      // a seed reach further out, at some cost in average page quality.
      explore = 0.35,
      // A running head on every page except chapter openings and the first:
      // true (the current chapter's title), a fixed string, or a function of
      // ({ pageNo, side, chapter }). Set at the outer edge of the head margin,
      // in styles.runningHead, else the caption role.
      runningHead = null
    } = opts;
    const paraMode = Array.isArray(story2);
    if (!grid2 || !styles?.body || !paraMode && typeof story2 !== "string") {
      throw new Error("composeDocument needs grid, styles.body, and a story (string or paragraph array)");
    }
    if (!opts._refsPass) {
      const REF = /\{page:([A-Za-z0-9_-]+)\}/;
      const texts = paraMode ? story2.map((p) => typeof p === "string" ? p : p.text ?? "") : [story2];
      if (texts.some((t) => REF.test(t))) {
        const rep = (t, map2) => t.replace(/\{page:([A-Za-z0-9_-]+)\}/g, (_, id2) => map2[id2] != null ? String(map2[id2]) : "00");
        const sub = (map2) => paraMode ? story2.map((p) => typeof p === "string" ? rep(p, map2) : { ...p, text: rep(p.text ?? "", map2) }) : rep(story2, map2);
        const mapOf = (res2) => Object.fromEntries(res2.report.figures.filter((f3) => f3.placed).map((f3) => [f3.id, f3.page]));
        let map = {}, res = null;
        for (let pass = 0; pass < 3; pass++) {
          res = composeDocument({ ...opts, story: sub(map), _refsPass: true });
          const next = mapOf(res);
          const stable = pass > 0 && Object.keys(next).length === Object.keys(map).length && Object.entries(next).every(([k, v]) => map[k] === v);
          map = next;
          if (stable) break;
        }
        const known = new Set(Object.keys(map));
        const unresolved = /* @__PURE__ */ new Set();
        for (const t of texts) for (const m of t.matchAll(/\{page:([A-Za-z0-9_-]+)\}/g)) if (!known.has(m[1])) unresolved.add(m[1]);
        res.report.unresolvedRefs = [...unresolved];
        return res;
      }
    }
    const makeGrid = typeof grid2 === "function" ? (pageNo, side) => grid2({ pageNo, side }) : () => grid2;
    const paras = paraMode ? story2.map((p) => {
      const q = typeof p === "string" ? { text: p } : { ...p };
      if (q.initial) {
        const t = q.text.trimStart();
        q.initial = { ...q.initial, letter: t[0] };
        q.text = t.slice(1).trimStart();
      }
      return q;
    }) : null;
    const SUPS = "\u2070\xB9\xB2\xB3\u2074\u2075\u2076\u2077\u2078\u2079";
    const toSup = (n) => String(n).split("").map((d) => SUPS[+d]).join("");
    let noteCount = 0;
    if (paraMode) for (const q of paras) {
      if (q.note && !q.notes) q.notes = [q.note];
      if (q.notes?.length) {
        q._noteStart = noteCount + 1;
        q.text = (q.text ?? "") + q.notes.map((_, i) => toSup(noteCount + 1 + i)).join("");
        noteCount += q.notes.length;
      }
    }
    const hasNotes = noteCount > 0;
    const plainStory = paraMode ? paras.map((p) => p.text ?? "").join(" ") : story2;
    const words = plainStory.split(/\s+/).filter(Boolean);
    const sections = [];
    if (paraMode) {
      let cur = [];
      for (const q of paras) {
        if (q.pageBreak && cur.length) {
          sections.push(cur);
          cur = [];
        }
        const { pageBreak, ...rest } = q;
        cur.push(rest);
      }
      if (cur.length) sections.push(cur);
    }
    let si = 0;
    let paraQueue = paraMode ? sections[0].slice() : null;
    const sectionBase = [];
    let acc = 0;
    for (const sec of sections) {
      sectionBase.push(acc);
      acc += sec.map((p) => p.text ?? "").join(" ").split(/\s+/).filter(Boolean).length;
    }
    const figs = figures.map((f3, i) => {
      let wordIdx = words.length - 1;
      if (f3.anchor) {
        const charIdx = plainStory.indexOf(f3.anchor);
        if (charIdx < 0) throw new Error(`Figure ${f3.id ?? i}: anchor "${f3.anchor}" not found in story`);
        wordIdx = plainStory.slice(0, charIdx).split(/\s+/).filter(Boolean).length;
      }
      return { ...f3, id: f3.id ?? `fig-${i + 1}`, wordIdx, placed: null };
    }).sort((a, b) => a.wordIdx - b.wordIdx);
    const pages = [];
    const contentsAcc = [];
    let chapterCur = null;
    let cursor = 0;
    let pending = [];
    let figPtr = 0;
    const textLeft = () => paraMode ? paraQueue.length > 0 || si < sections.length - 1 : cursor < words.length;
    while ((textLeft() || figPtr < figs.length || pending.length) && pages.length < maxPages) {
      const pageNo = (folio2 ? folio2.start : 1) + pages.length;
      const side = pageNo % 2 === 1 ? "right" : "left";
      const g = makeGrid(pageNo, side);
      const C = g.columns.length, R = g.rows.length;
      const rand = new Rand(`doc:${seed}:page:${pageNo}`);
      const occupied = /* @__PURE__ */ new Set();
      const items = [];
      if (title && pages.length === 0) {
        const rect = g.field(0, 0, C, Math.min(titleRows, R));
        items.push({ kind: "text", rect, text: title, style: styles.display ?? styles.body });
        for (let c = 0; c < C; c++) for (let r = 0; r < Math.min(titleRows, R); r++) occupied.add(c + ":" + r);
      }
      const freeRows = R - (title && pages.length === 0 ? Math.min(titleRows, R) : 0);
      const linesPerField = g.linesPerField ?? Math.floor(g.rows[0].h / g.line);
      const spanForEstimate = Math.max(1, Math.min(textSpan, C));
      const textCols = Math.floor(C / spanForEstimate);
      const wordsPerLine2 = estimateWordsPerLine(g.field(0, 0, spanForEstimate, 1).w, styles.body);
      const capacity = Math.max(1, Math.round(textCols * freeRows * linesPerField * wordsPerLine2));
      const due = [...pending];
      pending = [];
      const sectionCap = paraMode ? Math.min(capacity, paraQueue.reduce((a, q) => a + (q.text ?? "").split(/\s+/).filter(Boolean).length, 0)) : capacity;
      while (figPtr < figs.length && figs[figPtr].wordIdx < cursor + sectionCap) due.push(figs[figPtr++]);
      const sectionWordsLeft = paraMode ? paraQueue.reduce((a, q) => a + (q.text ?? "").split(/\s+/).filter(Boolean).length, 0) : words.length - cursor;
      if (due.length === 1 && sectionWordsLeft < capacity * 0.4 && (due[0].sizes?.length ?? 0) > 1) {
        due[0].sizes = [...due[0].sizes].sort((a, b) => b.cols * b.rows - a.cols * a.rows);
      }
      const plateFig = due.find((f3) => f3.fullPage);
      if (plateFig) {
        const rest = due.filter((f3) => f3 !== plateFig);
        pending.push(...rest);
        const pg = g.page;
        const plateItems = [{ kind: "image", figure: plateFig.id, rect: { x: 0, y: 0, w: pg.w, h: pg.h }, href: plateFig.href, duotone: plateFig.duotone, fit: plateFig.fit }];
        if (plateFig.caption) {
          const cs = styles.caption ?? styles.body;
          if (plateFig.captionBg) {
            plateItems.push({
              kind: "block",
              fill: plateFig.captionBg,
              rect: { x: 0, y: g.typeArea.y + g.typeArea.h, w: pg.w, h: pg.h - (g.typeArea.y + g.typeArea.h) }
            });
          }
          plateItems.push({
            kind: "text",
            role: "caption",
            figure: plateFig.id,
            dir: direction === "rtl" ? "rtl" : void 0,
            rect: { x: g.typeArea.x, y: g.typeArea.y + g.typeArea.h + cs.lineHeight, w: g.typeArea.w, h: cs.lineHeight * 3 },
            text: plateFig.caption,
            style: cs,
            color: plateFig.captionColor
          });
        }
        plateFig.placed = { page: pageNo, fullPage: true };
        pages.push({ number: pageNo, grid: g, items: plateItems, side, plate: true });
        continue;
      }
      const trimTop = /* @__PURE__ */ new Map();
      const CAP_AIR = captionAir;
      const capStyle = styles.caption ?? styles.body;
      const snap = textSnap ?? textSpan > 1;
      const colStep = Math.max(1, Math.min(textSpan, C));
      const nTextCols = Math.max(1, Math.floor(C / colStep));
      const spare = C - nTextCols * colStep;
      const colOffset = spare > 0 && side === "left" ? spare : 0;
      const colLimit = colOffset + nTextCols * colStep;
      const marginRect = spare > 0 ? g.field(side === "left" ? 0 : colLimit, 0, spare, 1) : null;
      const inMargin = marginRect && marginCaptions;
      const marginTaken = [];
      const candidatesFor = (f3, occ, trims) => {
        const anchorCol = Math.min(C - 1, Math.floor((f3.wordIdx - cursor) / capacity * C));
        const sizeList = (f3.sizes ?? [{ cols: f3.cols ?? 1, rows: f3.rows ?? 1 }]).map((s) => ({ w: Math.min(s.cols, C), h: Math.min(s.rows, R) }));
        const out = [];
        for (const { w, h } of sizeList) {
          if (snap && w % colStep !== 0) continue;
          let capLines = null, capH = 0, trim = 0;
          if (f3.caption) {
            const capW = inMargin ? marginRect.w : g.field(0, 0, w, 1).w;
            capLines = breakLines(f3.caption, capW, capStyle).slice(0, inMargin ? 8 : 3);
            capH = capLines.length * capStyle.lineHeight;
            if (!inMargin) trim = Math.ceil(Math.max(0, capH + CAP_AIR - g.rowGutter) / g.line);
          }
          const probe = g.field(0, 0, w, h);
          const aspectErr = f3.aspect ? Math.abs(Math.log(probe.w / probe.h / f3.aspect)) : 0;
          const cFrom = snap ? colOffset : 0;
          const cTo = snap ? colLimit : C;
          for (let c = cFrom; c + w <= cTo; c += snap ? colStep : 1) for (let r = 0; r + h <= R; r++) {
            if (r + h === R && f3.caption && !inMargin) continue;
            let free = true;
            for (let ci = c; ci < c + w && free; ci++) {
              for (let ri = r; ri < r + h && free; ri++) {
                if (occ.has(ci + ":" + ri)) free = false;
                if (ri === r && trims.has(ci + ":" + ri)) free = false;
              }
              if (free && trim > 0 && occ.has(ci + ":" + (r + h))) free = false;
            }
            if (free) out.push({
              f: f3,
              c,
              r,
              w,
              h,
              capLines,
              capH,
              trim,
              aspectErr,
              d: Math.abs(c + (w - 1) / 2 - anchorCol) / Math.max(1, C - 1)
            });
          }
        }
        return out;
      };
      const addCost = (x, placed) => {
        const aw = x.f.aspectWeight ?? 1;
        let cost = anchorPull * x.d + aw * x.aspectErr * 2 + 0.5 * balancePenalty(x, C, R);
        const isBig = x.w * x.h >= 0.28 * C * R;
        if (placed.length === 0) {
          cost += dispositions.bandPull * Math.abs(x.r - bandRow) / Math.max(1, R);
          if (heroic && !isBig) cost += dispositions.heroPull;
          if (!heroic && isBig) cost += dispositions.heroPull;
        }
        if (placed.length) {
          const sizes = new Set(placed.map((p) => p.w + "x" + p.h));
          const sameSize = sizes.has(x.w + "x" + x.h);
          if (!sameSize) cost += harmony.newSize;
          let related = false;
          for (const p of placed) {
            if (p.r === x.r && p.h === x.h) {
              cost -= harmony.sameBand;
              related = true;
            }
            if (p.c === x.c || p.c + p.w === x.c + x.w) {
              cost -= harmony.sharedEdge;
              related = true;
            }
            if (p.r + p.h === x.r || x.r + x.h === p.r) {
              cost -= harmony.stacked;
              related = true;
            }
          }
          if (!related) cost += harmony.adrift;
        }
        return cost;
      };
      const bandRow = rand.choice(dispositions.bands);
      const heroic = rand.dec() < dispositions.heroChance;
      let beam = [{ placed: [], occ: new Set(occupied), trims: new Map(trimTop), cost: 0 }];
      const unplaceable = [];
      for (const f3 of due) {
        const next = [];
        for (const state of beam) {
          const cands = candidatesFor(f3, state.occ, state.trims);
          if (!cands.length) {
            next.push({ ...state, cost: state.cost + 1e3, skipped: [...state.skipped ?? [], f3] });
            continue;
          }
          const all = cands.map((x) => ({ x, c: addCost(x, state.placed) })).sort((a, b) => a.c - b.c || a.x.r - b.x.r || a.x.c - b.x.c);
          const scored = explore > 0 ? softmaxSample(all, 8, explore, rand) : all.slice(0, 8);
          for (const { x, c } of scored) {
            const occ = new Set(state.occ), trims = new Map(state.trims);
            for (let ci = x.c; ci < x.c + x.w; ci++) for (let ri = x.r; ri < x.r + x.h; ri++) occ.add(ci + ":" + ri);
            if (x.trim > 0) for (let ci = x.c; ci < x.c + x.w; ci++) {
              const key = ci + ":" + (x.r + x.h);
              trims.set(key, Math.max(trims.get(key) ?? 0, x.trim));
            }
            next.push({ placed: [...state.placed, x], occ, trims, cost: state.cost + c, skipped: state.skipped });
          }
        }
        next.sort((a, b) => a.cost - b.cost);
        beam = next.slice(0, 24);
      }
      const bestCost = beam[0].cost;
      const contenders = beam.filter((s) => s.cost <= bestCost + 0.3);
      const chosen = contenders[rand.int(0, contenders.length - 1)];
      for (const f3 of chosen.skipped ?? []) pending.push(f3);
      for (const x of chosen.placed) {
        const { f: f3, c: pc, r: pr, w, h, capLines, capH, trim } = x;
        const fieldRect = g.field(pc, pr, w, h);
        let rect = fieldRect;
        if (f3.bleed) {
          const sides = f3.bleed === true ? ["left", "right", "top", "bottom"] : [].concat(f3.bleed);
          const ta = g.typeArea, pg = g.page;
          const r2 = { ...rect };
          if (sides.includes("left") && Math.abs(rect.x - ta.x) < 1) {
            r2.w += r2.x;
            r2.x = 0;
          }
          if (sides.includes("right") && Math.abs(rect.x + rect.w - (ta.x + ta.w)) < 1) r2.w = pg.w - r2.x;
          if (sides.includes("top") && Math.abs(rect.y - ta.y) < 1) {
            r2.h += r2.y;
            r2.y = 0;
          }
          if (sides.includes("bottom") && Math.abs(rect.y + rect.h - (ta.y + ta.h)) < 1) r2.h = pg.h - r2.y;
          if (sides.includes("outer")) {
            if (side === "right" && Math.abs(rect.x + rect.w - (ta.x + ta.w)) < 1) r2.w = pg.w - r2.x;
            if (side === "left" && Math.abs(rect.x - ta.x) < 1) {
              r2.w += r2.x;
              r2.x = 0;
            }
          }
          rect = r2;
        }
        let imgRect = rect;
        if (f3.aspect && f3.fit !== "cover" && !f3.bleed && !f3.chart && !f3.quote) {
          const ideal = rect.w / f3.aspect;
          if (ideal < rect.h - 0.25) imgRect = { ...rect, h: ideal };
          else if (ideal > rect.h + 0.25) {
            const w2 = rect.h * f3.aspect;
            imgRect = { ...rect, w: w2, x: direction === "rtl" ? rect.x + rect.w - w2 : rect.x };
          }
        }
        if (f3.quote) {
          const base = f3.quoteStyle ?? styles.display ?? styles.body;
          const fit = fitTextToRect(f3.quote, rect, base, quoteFit);
          items.push({
            kind: "text",
            role: "quote",
            figure: f3.id,
            dir: direction === "rtl" ? "rtl" : void 0,
            rect: fit.rect,
            lines: fit.lines,
            text: "",
            style: fit.style,
            color: f3.quoteColor
          });
        } else {
          if (f3.tint) items.push({ kind: "block", figure: f3.id, rect, fill: f3.tint });
          if (f3.chart) {
            items.push({
              kind: "chart",
              figure: f3.id,
              rect,
              data: f3.chart.data,
              max: f3.chart.max,
              line: styles.body.lineHeight,
              labelStyle: styles.caption ?? styles.body,
              barColor: f3.chart.barColor,
              color: f3.chart.color ?? ink ?? "#111",
              format: f3.chart.format
            });
          } else {
            items.push({ kind: "image", rect: imgRect, figure: f3.id, href: f3.href, seed: f3.seed ?? f3.id, duotone: f3.duotone, fit: f3.fit ?? (f3.tint ? "meet" : void 0) });
          }
          if (f3.overprint) items.push({ kind: "block", figure: f3.id, rect: imgRect, fill: f3.overprint, blend: "multiply" });
          if (f3.border) items.push({ kind: "frame", figure: f3.id, rect: imgRect, width: f3.borderWidth ?? 0.75, color: f3.borderColor ?? ink ?? "#111" });
          if (f3.bracket) {
            const bw = f3.bracketWidth ?? 0.75, bc = f3.bracketColor ?? ink ?? "#111";
            items.push({ kind: "rule", figure: f3.id, rect: { x: imgRect.x, y: imgRect.y, w: imgRect.w, h: 0 }, width: bw, color: bc });
            items.push({ kind: "rule", figure: f3.id, rect: { x: imgRect.x, y: imgRect.y + imgRect.h, w: imgRect.w, h: 0 }, width: bw, color: bc });
          }
        }
        if (f3.caption && inMargin) {
          let y = fieldRect.y;
          for (const [t, b] of marginTaken) {
            if (y < b && t < y + capH) y = b + capStyle.lineHeight;
          }
          const foot = g.typeArea.y + g.typeArea.h;
          if (y + capH > foot) y = Math.max(g.typeArea.y, foot - capH);
          marginTaken.push([y, y + capH]);
          items.push({
            kind: "text",
            role: "caption",
            figure: f3.id,
            dir: direction === "rtl" ? "rtl" : void 0,
            rect: { x: marginRect.x, y, w: marginRect.w, h: capH },
            lines: capLines,
            text: "",
            style: capStyle,
            color: f3.captionColor
          });
        } else if (f3.caption) {
          const band = g.rowGutter + trim * g.line;
          const shrunk = imgRect.h < fieldRect.h - 0.5;
          const capY = shrunk ? imgRect.y + imgRect.h + CAP_AIR : fieldRect.y + fieldRect.h + (band - capH) / 2;
          items.push({
            kind: "text",
            role: "caption",
            figure: f3.id,
            dir: direction === "rtl" ? "rtl" : void 0,
            rect: { x: imgRect.x, y: capY, w: imgRect.w, h: capH },
            lines: capLines,
            text: "",
            style: capStyle,
            color: f3.captionColor
          });
          if (trim > 0) for (let ci = pc; ci < pc + w; ci++) {
            const key = ci + ":" + (pr + h);
            trimTop.set(key, Math.max(trimTop.get(key) ?? 0, trim));
          }
        }
        for (let ci = pc; ci < pc + w; ci++) for (let ri = pr; ri < pr + h; ri++) occupied.add(ci + ":" + ri);
        f3.placed = { page: pageNo, c: pc, r: pr, w, h, aspectErr: x.aspectErr };
      }
      const span = colStep;
      const segments = [];
      const starts = [];
      for (let c = colOffset; c + span <= colLimit; c += span) starts.push(c);
      if (direction === "rtl") starts.reverse();
      for (const c of starts) {
        let runStart = null;
        for (let r = 0; r <= R; r++) {
          let free = r < R;
          for (let ci = c; ci < c + span && free; ci++) if (occupied.has(ci + ":" + r)) free = false;
          if (free && runStart === null) runStart = r;
          if (!free && runStart !== null) {
            const seg = g.field(c, runStart, span, r - runStart);
            let t = 0;
            for (let ci = c; ci < c + span; ci++) t = Math.max(t, trimTop.get(ci + ":" + runStart) ?? 0);
            if (t > 0) {
              seg.y += t * g.line;
              seg.h -= t * g.line;
            }
            if (Math.floor(seg.h / styles.body.lineHeight + 1e-6) >= minSegmentLines) segments.push(seg);
            runStart = null;
          }
        }
      }
      let consumedParas = [];
      if (paraMode) {
        if (paraQueue.length) {
          const flowOpts = { mode: bodyAlign === "justify" ? "justify" : "left", minLines: 2, styles, device: paragraphDevice, indentWidth };
          let flowSegments = segments;
          let noteItems = [];
          if (hasNotes && segments.length) {
            const noteStyle = styles.note ?? styles.caption ?? styles.body;
            const bodyLH = styles.body.lineHeight;
            const last = segments[segments.length - 1];
            const reserveFrom = (lines) => {
              if (!lines) return segments;
              const s2 = segments.map((r) => ({ ...r }));
              s2[s2.length - 1].h -= lines * bodyLH;
              return s2.filter((r) => Math.floor(r.h / bodyLH + 1e-6) >= minSegmentLines);
            };
            let reserved = 0;
            for (let pass = 0; pass < 4; pass++) {
              const probe = flowParagraphs(paraQueue.map((q) => ({ ...q })), reserveFrom(reserved), styles.body, flowOpts);
              const done = paraQueue.slice(0, paraQueue.length - probe.overflowParagraphs.length);
              const pageNotes = [];
              for (const q of done) (q.notes ?? []).forEach((t, k) => pageNotes.push({ n: q._noteStart + k, text: t }));
              if (!pageNotes.length) {
                reserved = 0;
                noteItems = [];
                break;
              }
              const noteLines = pageNotes.flatMap((nn) => breakLines(toSup(nn.n) + " " + nn.text, last.w, noteStyle));
              const need = 1 + Math.ceil(noteLines.length * noteStyle.lineHeight / bodyLH);
              const roomLines = Math.floor(last.h / bodyLH + 1e-6);
              if (need > roomLines - minSegmentLines) {
                throw new Error("Footnotes on page " + pageNo + " need " + need + " body lines and the last column holds " + roomLines + ". Shorten the notes or deepen the column: the library sets a note at the foot of the column its reference stands in, whole, and does not split notes across pages.");
              }
              const top = last.y + last.h - need * bodyLH;
              noteItems = [
                { kind: "rule", rect: { x: direction === "rtl" ? last.x + last.w * 0.75 : last.x, y: top + bodyLH * 0.5, w: last.w * 0.25, h: 0 }, width: 0.5, color: ink ?? "#111" },
                {
                  kind: "text",
                  role: "note",
                  rect: { x: last.x, y: top + bodyLH, w: last.w, h: noteLines.length * noteStyle.lineHeight },
                  lines: noteLines,
                  text: "",
                  style: noteStyle,
                  dir: direction === "rtl" ? "rtl" : void 0
                }
              ];
              if (need === reserved) break;
              reserved = need;
            }
            flowSegments = reserveFrom(reserved);
          }
          const flow = flowParagraphs(paraQueue, flowSegments, styles.body, flowOpts);
          items.push(...noteItems);
          consumedParas = paraQueue.slice(0, paraQueue.length - flow.overflowParagraphs.length);
          flow.boxes.forEach((b, bi) => {
            if (!b.lines.length) return;
            items.push(...boxRuns(b, styles, bodyAlign, ink, { justify, titleRule, direction }));
            for (const ini of flow.initials.filter((x) => x.box === bi)) {
              items.push({
                kind: "text",
                role: "initial",
                text: ini.letter,
                style: ini.initial.style,
                rect: {
                  x: b.rect.x,
                  y: b.rect.y + (ini.slot ?? ini.line) * styles.body.lineHeight + (ini.initial.offsetY ?? 0),
                  w: ini.initial.width,
                  h: ini.initial.lines * styles.body.lineHeight + (ini.initial.offsetY ?? 0)
                },
                color: ini.initial.color
              });
            }
          });
          paraQueue = flow.overflowParagraphs;
          const sectionWords = sections[si].map((p) => p.text ?? "").join(" ").split(/\s+/).filter(Boolean).length;
          cursor = sectionBase[si] + (sectionWords - flow.overflowWords);
        }
        if (!paraQueue.length && si < sections.length - 1) {
          si++;
          paraQueue = sections[si].slice();
        }
      } else {
        const remaining = words.slice(cursor).join(" ");
        if (remaining) {
          const flow = flowText(remaining, segments, styles.body);
          for (const b of flow.boxes) {
            if (!b.lines.length) continue;
            const it = { kind: "text", rect: b.rect, lines: b.lines, text: "", style: styles.body, align: bodyAlign };
            if (bodyAlign === "justify") it.justify = justify;
            if (direction === "rtl") it.dir = "rtl";
            items.push(it);
          }
          cursor = words.length - flow.overflowWords;
        }
      }
      for (const q of consumedParas) {
        if (q.role === "chapter" || q.role === "head") contentsAcc.push({ title: q.text, role: q.role, page: pageNo });
      }
      const chapterOpened = consumedParas.some((q) => q.role === "chapter");
      if (runningHead && !chapterOpened && pages.length > 0) {
        const rhStyle = styles.runningHead ?? styles.caption ?? styles.body;
        const txt = typeof runningHead === "function" ? runningHead({ pageNo, side, chapter: chapterCur }) : runningHead === true ? chapterCur ?? "" : String(runningHead);
        if (txt) {
          const ta = g.typeArea;
          const wRH = measure(txt, rhStyle);
          const xRH = direction === "rtl" ? side === "left" ? ta.x + Math.min(wRH, ta.w) : ta.x + ta.w : side === "left" ? ta.x : ta.x + ta.w - wRH;
          items.push({
            kind: "text",
            role: "runningHead",
            lines: [txt],
            text: "",
            style: rhStyle,
            rect: { x: xRH, y: Math.max(6, ta.y - 2 * g.line), w: Math.min(wRH + 2, ta.w), h: g.line },
            dir: direction === "rtl" ? "rtl" : void 0
          });
        }
      }
      for (const q of consumedParas) if (q.role === "chapter") chapterCur = q.text;
      if (folio2) items.push(folio(g, pageNo, { placement: folio2.placement ?? "second-column", style: styles.body, side }));
      if (ink) {
        for (const it of items) if (it.kind === "text" && !it.color) it.color = ink;
      }
      pages.push({ number: pageNo, grid: g, items, side });
      if (!textLeft() && !pending.length && figPtr >= figs.length) break;
    }
    const report = {
      fits: !textLeft() && figs.every((f3) => f3.placed),
      leftoverWords: words.length - cursor,
      contents: contentsAcc,
      figures: figs.map((f3) => {
        if (!f3.placed) return { id: f3.id, placed: false };
        const anchorPage = pageOfWord(f3.wordIdx, pages, words, styles);
        return {
          id: f3.id,
          placed: true,
          page: f3.placed.page,
          anchorPage,
          drift: anchorPage == null ? null : f3.placed.page - anchorPage
        };
      })
    };
    return { pages, report };
  }
  function softmaxSample(sorted, k, temperature, rand) {
    const pool = sorted.slice(0, Math.min(sorted.length, 40));
    const best = pool[0]?.c ?? 0;
    const weights = pool.map((s) => Math.exp(-(s.c - best) / Math.max(1e-6, temperature)));
    const out = [];
    for (let n = 0; n < k && pool.length; n++) {
      let total = weights.reduce((a, b) => a + b, 0);
      if (!(total > 0)) break;
      let t = rand.dec() * total, i = 0;
      while (i < pool.length - 1 && (t -= weights[i]) > 0) i++;
      out.push(pool[i]);
      pool.splice(i, 1);
      weights.splice(i, 1);
    }
    return out;
  }
  function balancePenalty({ c, r, w, h }, C, R) {
    const cy = (r + h / 2) / R;
    const low = Math.max(0, cy - 0.55) * 1.6;
    const bigness = w * h / (C * R);
    const touchesEdge = c === 0 || c + w === C || r === 0;
    const adrift = bigness > 0.2 && !touchesEdge ? 0.5 : 0;
    return low + adrift;
  }
  function boxRuns(b, styles, bodyAlign, ink, opts = {}) {
    const lh = styles.body.lineHeight;
    const out = [];
    let i = 0, slotOff = 0;
    while (i < b.lines.length) {
      const role = b.roles?.[i];
      let j = i, runSlots = 0;
      while (j < b.lines.length && b.roles?.[j] === role) {
        runSlots += b.slots?.[j] ?? 1;
        j++;
      }
      const st = role ? styles[role] : styles.body;
      const rect = { x: b.rect.x, y: b.rect.y + slotOff * lh, w: b.rect.w, h: runSlots * lh };
      const item = {
        kind: "text",
        rect,
        lines: b.lines.slice(i, j),
        text: "",
        style: st,
        align: role ? "left" : bodyAlign,
        indents: b.indents.slice(i, j),
        flush: b.flush.slice(i, j)
      };
      if (opts.justify && item.align === "justify") item.justify = opts.justify;
      if (opts.direction === "rtl") item.dir = "rtl";
      if (role) {
        item.role = role;
        if (styles[role]?.color) item.color = styles[role].color;
        if (styles[role]?.align) item.align = styles[role].align;
      }
      out.push(item);
      let lineOff = slotOff;
      for (let q = i; q < j; q++) {
        lineOff += b.slots?.[q] ?? 1;
        if (b.ruleAfter?.[q]) {
          const tr = opts.titleRule ?? {};
          out.push({
            kind: "rule",
            rect: { x: b.rect.x, y: b.rect.y + lineOff * lh + lh * (tr.offset ?? 0.35), w: b.rect.w, h: 0 },
            width: tr.width ?? 0.75,
            color: ink ?? "#111"
          });
        }
      }
      slotOff += runSlots;
      i = j;
    }
    return out;
  }
  function fitTextToRect(text, rect, base, fit = {}) {
    const ceiling = Math.min(Math.floor(rect.h / 3), Math.round(base.size * (fit.ceiling ?? 2.2)));
    for (let size = Math.max(base.size, ceiling); size >= 8; size--) {
      const st2 = style(
        size,
        Math.max(2, Math.round(size * (fit.leading ?? 0.28))),
        { font: base.font, weight: base.weight, italic: base.italic }
      );
      const lines = breakLines(text, rect.w, st2);
      const h = lines.length * st2.lineHeight;
      const widest = Math.max(...lines.map((l) => l.length));
      if (h <= rect.h && widest > 0) {
        const y = rect.y + Math.max(0, (rect.h - h) / 2);
        return { style: st2, lines, rect: { x: rect.x, y, w: rect.w, h } };
      }
    }
    const st = style(8, 2, { font: base.font, weight: base.weight, italic: base.italic });
    return { style: st, lines: breakLines(text, rect.w, st), rect };
  }
  function estimateWordsPerLine(columnWidth2, st) {
    const avgGlyph = 0.5 * st.size;
    return Math.max(1, columnWidth2 / (6.5 * avgGlyph));
  }
  function pageOfWord(wordIdx, pages, words, styles) {
    let count = 0;
    for (const p of pages) {
      for (const it of p.items) {
        if (it.kind === "text" && it.lines) count += it.lines.join(" ").split(/\s+/).filter(Boolean).length;
      }
      if (wordIdx < count) return p.number;
    }
    return pages.length ? pages[pages.length - 1].number : null;
  }

  // src/programmes.js
  var A4 = { w: 595.28, h: 841.89 };
  var A5 = { w: 419.53, h: 595.28 };
  var programmes = {
    // The book's own page: MB p.87 — A4, four grid columns, eight field rows,
    // grotesque 9/12, TWO text columns, justified, indents for the seams.
    // The page this library's manual is set on.
    book({ font = "helvetica", accent = "#c8102e", page = A4, module = 12 } = {}) {
      const T = typeSystem({ module, roles: {
        body: style(9, 3, { font }),
        chapter: style(16, 8, { font, weight: "bold" }),
        head: style(9, 3, { font, weight: "bold" }),
        caption: style(7, 5, { font }),
        display: style(16, 8, { font, weight: "bold" }),
        numeral: style(28, 8, { font, weight: "bold", color: accent })
      } });
      return {
        grid: ({ side }) => grid({
          page,
          margins: { inner: 42, head: 46, outer: 50, tail: 80 },
          columns: 4,
          columnGutter: 12,
          line: T.roles.body.lineHeight,
          rows: 8,
          rowGutterLines: 1,
          side
        }),
        styles: T.roles,
        textSpan: 2,
        bodyAlign: "justify",
        paragraphDevice: "indent"
      };
    },
    // A single generous measure on A4: the essay, the report, the paper.
    // One text column two grid columns wide, a caption column's worth of air.
    essay({ font = "helvetica", page = A4, module = 14 } = {}) {
      const T = typeSystem({ module, roles: {
        body: style(10.5, 3.5, { font }),
        chapter: style(21, 7, { font, weight: "bold" }),
        head: style(10.5, 3.5, { font, weight: "bold" }),
        caption: style(8, 6, { font }),
        display: style(21, 7, { font, weight: "bold" })
      } });
      return {
        grid: ({ side }) => grid({
          page,
          margins: { inner: 64, head: 58, outer: 236, tail: 96 },
          columns: 2,
          columnGutter: 14,
          line: T.roles.body.lineHeight,
          rows: 6,
          rowGutterLines: 1,
          side
        }),
        styles: T.roles,
        textSpan: 2,
        bodyAlign: "left",
        paragraphDevice: "line"
      };
    },
    // A5, two narrow columns, small face: the exhibition booklet, the programme
    // note, the zine. The page the library's Arabic essay is set on (in Latin
    // dress here; pass direction: 'rtl' and a shaped face for Arabic).
    booklet({ font = "helvetica", accent = "#c8102e", page = A5, module = 7 } = {}) {
      const T = typeSystem({ module, roles: {
        body: style(8, 6, { font }),
        chapter: style(16, 12, { font, weight: "bold", color: accent }),
        head: style(8, 6, { font, weight: "bold" }),
        caption: style(6, 8, { font }),
        numeral: style(22, 6, { font, weight: "bold", color: accent })
      } });
      return {
        grid: ({ side }) => grid({
          page,
          margins: { inner: 40, head: 44, outer: 50, tail: 60 },
          columns: 2,
          columnGutter: 14,
          line: T.roles.body.lineHeight,
          rows: 6,
          rowGutterLines: 1,
          side
        }),
        styles: T.roles,
        textSpan: 1,
        bodyAlign: "justify",
        paragraphDevice: "indent"
      };
    }
  };

  // src/mobileProgramme.js
  var MField = class {
    constructor(name) {
      this.kind = "unary";
      this.name = name;
      this.tests = [];
    }
    _add(fn) {
      this.tests.push(fn);
      return this;
    }
    test(a, mg) {
      return this.tests.every((t) => t(a, mg));
    }
    division(n) {
      return this._add((a) => a.n === n);
    }
    divisions(list) {
      return this._add((a) => list.includes(a.n));
    }
    rowDivision(m) {
      return this._add((a) => a.m === m);
    }
    cols(n) {
      return this._add((a) => a.cSpan === n);
    }
    minCols(n) {
      return this._add((a) => a.cSpan >= n);
    }
    maxCols(n) {
      return this._add((a) => a.cSpan <= n);
    }
    rows(n) {
      return this._add((a) => a.rSpan === n);
    }
    minRows(n) {
      return this._add((a) => a.rSpan >= n);
    }
    maxRows(n) {
      return this._add((a) => a.rSpan <= n);
    }
    fullWidth() {
      return this._add((a) => a.cSpan === a.n);
    }
    // band by unit-space fraction of the area's height
    inBand(where, frac = 1 / 3) {
      return this._add((a, mg) => {
        const M = mg.unitsDown;
        const depth = M * frac;
        if (where === "top") return a.uy + a.uh <= depth + 1e-9;
        if (where === "bottom") return a.uy >= M - depth - 1e-9;
        if (where === "middle") return a.uy >= (M - depth) / 2 - 1e-9 && a.uy + a.uh <= (M + depth) / 2 + 1e-9;
        throw new Error(`inBand: unknown band '${where}'`);
      });
    }
  };
  var MAlign = class {
    constructor(a, b) {
      this.kind = "binary";
      this.a = a;
      this.b = b;
      this.tests = [];
    }
    _add(fn) {
      this.tests.push(fn);
      return this;
    }
    test(pa, pb) {
      return this.tests.every((t) => t(pa, pb));
    }
    left() {
      return this._add((pa, pb) => Math.abs(pa.ux - pb.ux) < 1e-9);
    }
    right() {
      return this._add((pa, pb) => Math.abs(pa.ux + pa.uw - (pb.ux + pb.uw)) < 1e-9);
    }
    top() {
      return this._add((pa, pb) => Math.abs(pa.uy - pb.uy) < 1e-9);
    }
    bottom() {
      return this._add((pa, pb) => Math.abs(pa.uy + pa.uh - (pb.uy + pb.uh)) < 1e-9);
    }
  };
  var MBelow = class {
    constructor(a, b, dir) {
      this.kind = "binary";
      this.a = a;
      this.b = b;
      this.dir = dir;
      this.gapUnits = 0;
    }
    byAtLeast(units) {
      this.gapUnits = units;
      return this;
    }
    test(pa, pb) {
      if (this.dir === "below") return pa.uy >= pb.uy + pb.uh + this.gapUnits - 1e-9;
      return pa.uy + pa.uh + this.gapUnits <= pb.uy + 1e-9;
    }
  };
  var MWhitespace = class {
    constructor() {
      this.kind = "global";
      this.min = 0;
    }
    atLeast(frac) {
      this.min = frac;
      return this;
    }
    test(assignments, mg) {
      const total = mg.units * mg.unitsDown;
      let filled = 0;
      for (const a of Object.values(assignments)) filled += a.uw * a.uh;
      return 1 - filled / total >= this.min;
    }
  };
  var mfield = (name) => new MField(name);
  var malign = (a, b) => new MAlign(a, b);
  var mbelow = (a, b) => new MBelow(a, b, "below");
  var mabove = (a, b) => new MBelow(a, b, "above");
  var mwhitespace = () => new MWhitespace();
  function unitRect(mg, colDiv, rowDiv, c, r, cSpan, rSpan) {
    const cu = mg.byDivision[colDiv].columnUnits;
    const ru = mg.byDivision[rowDiv].rowUnits;
    const g = mg.gutter;
    return {
      ux: c * (cu + g),
      uy: r * (ru + g),
      uw: cSpan * cu + (cSpan - 1) * g,
      uh: rSpan * ru + (rSpan - 1) * g
    };
  }
  var overlap = (a, b) => a.ux < b.ux + b.uw - 1e-9 && b.ux < a.ux + a.uw - 1e-9 && a.uy < b.uy + b.uh - 1e-9 && b.uy < a.uy + a.uh - 1e-9;
  function score2(assignments, mg) {
    const items = Object.values(assignments);
    const M = mg.unitsDown, N = mg.units;
    let shared = 0;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (Math.abs(a.ux - b.ux) < 1e-9) shared++;
      if (Math.abs(a.ux + a.uw - (b.ux + b.uw)) < 1e-9) shared++;
      if (Math.abs(a.uy - b.uy) < 1e-9) shared++;
      if (Math.abs(a.uy + a.uh - (b.uy + b.uh)) < 1e-9) shared++;
    }
    let filled = 0, my = 0;
    for (const a of items) {
      filled += a.uw * a.uh;
      my += (a.uy + a.uh / 2) * a.uw * a.uh;
    }
    const ws = 1 - filled / (N * M);
    const wsScore = ws < 0.15 ? ws / 0.15 : ws > 0.5 ? Math.max(0, 1 - (ws - 0.5) / 0.35) : 1;
    const comY = filled ? my / filled / M : 0.5;
    const balScore = comY <= 0.5 ? 1 - Math.abs(comY - 0.42) : Math.max(0, 1 - (comY - 0.5) * 2.5);
    return shared / Math.max(1, items.length * 2) + 2 * wsScore + balScore;
  }
  function mobileProgramme({ grid: mg, content, constraints = [] } = {}) {
    if (!mg || !mg.byDivision) throw new Error("mobileProgramme requires a mobileGrid");
    if (!content || Object.keys(content).length === 0) throw new Error("mobileProgramme requires content");
    const names = Object.keys(content);
    const unary = /* @__PURE__ */ new Map(), binary = [], globals = [];
    for (const con of constraints) {
      if (con.kind === "unary") {
        (unary.get(con.name) ?? unary.set(con.name, []).get(con.name)).push(con);
      } else if (con.kind === "binary") binary.push(con);
      else globals.push(con);
    }
    const range = (v, max) => v == null ? [1, max] : typeof v === "number" ? [v, v] : v;
    function candidatesFor(name) {
      const spec = content[name] || {};
      const colDivs = (spec.divisions ?? mg.divisions).filter((n) => mg.byDivision[n]);
      const tests = unary.get(name) || [];
      const out = [];
      for (const n of colDivs) {
        const rowDivs = (spec.rowDivisions ?? [n]).filter((m) => mg.byDivision[m]);
        for (const m of rowDivs) {
          const [minC, maxC] = range(spec.cols, n);
          const [minR, maxR] = range(spec.rows, m);
          for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
            for (let rSpan = minR; rSpan <= Math.min(maxR, m - r); rSpan++) {
              for (let cSpan = minC; cSpan <= Math.min(maxC, n - c); cSpan++) {
                const a = { n, m, c, r, cSpan, rSpan, ...unitRect(mg, n, m, c, r, cSpan, rSpan) };
                if (tests.every((t) => t.test(a, mg))) out.push(a);
              }
            }
          }
        }
      }
      return out;
    }
    function* enumerate(locks = {}, rand = null) {
      const cand = names.map((nm) => {
        if (locks[nm]) return [locks[nm]];
        const list = candidatesFor(nm);
        return rand ? rand.shuffle(list) : list;
      });
      const placed = {};
      function* place(i) {
        if (i === names.length) {
          if (globals.every((con) => con.test(placed, mg))) yield { ...placed };
          return;
        }
        const name = names[i];
        outer: for (const a of cand[i]) {
          for (let j = 0; j < i; j++) if (overlap(a, placed[names[j]])) continue outer;
          for (const con of binary) {
            const pa = con.a === name ? a : placed[con.a];
            const pb = con.b === name ? a : placed[con.b];
            if (pa && pb && (con.a === name || con.b === name) && !con.test(pa, pb)) continue outer;
          }
          placed[name] = a;
          yield* place(i + 1);
          delete placed[name];
        }
      }
      yield* place(0);
    }
    function toLayout(assignments, meta = {}) {
      const rects = {};
      for (const [nm, a] of Object.entries(assignments)) {
        rects[nm] = mg.fieldCR({ colDiv: a.n, rowDiv: a.m, c: a.c, r: a.r, cSpan: a.cSpan, rSpan: a.rSpan });
      }
      return { assignments, rects, grid: mg, score: score2(assignments, mg), ...meta };
    }
    return {
      grid: mg,
      solutions({ limit = 1e4, locks = {} } = {}) {
        const out = [];
        for (const a of enumerate(locks)) {
          out.push(toLayout(a, { index: out.length }));
          if (out.length >= limit) break;
        }
        return out;
      },
      count({ limit = 1e6, locks = {} } = {}) {
        let n = 0;
        for (const _ of enumerate(locks)) if (++n >= limit) break;
        return n;
      },
      sample(seed, n = 400, { locks = {} } = {}) {
        const out = [];
        for (let k = 0; k < n; k++) {
          const rand = new Rand(`sample:${seed}:${k}`);
          for (const a of enumerate(locks, rand)) {
            out.push(toLayout(a, { index: k }));
            break;
          }
        }
        return out;
      },
      layout(seed, { pool = 2e4, elite = 0.2, locks = {}, samples = 500 } = {}) {
        const small = this.count({ limit: pool + 1, locks }) <= pool;
        const sols = small ? this.solutions({ limit: pool, locks }) : this.sample(seed, samples, { locks });
        if (!sols.length) throw new Error("Mobile programme has no valid layouts under these constraints");
        const ranked = sols.slice().sort((a, b) => b.score - a.score || a.index - b.index);
        const take = Math.max(1, Math.floor(ranked.length * elite));
        return { ...ranked[new Rand("mobile:" + seed).int(0, take - 1)], seed };
      },
      reroll(seed, { lock = [], from, ...opts } = {}) {
        if (!from) throw new Error("reroll needs { from: previousLayout }");
        const locks = {};
        for (const nm of lock) {
          locks[nm] = from.assignments[nm];
        }
        return this.layout(seed, { ...opts, locks });
      }
    };
  }

  // src/browser.js
  var ctxFor = /* @__PURE__ */ (() => {
    let ctx = null;
    return () => ctx ??= document.createElement("canvas").getContext("2d");
  })();
  var cssFont = (st, family) => `${st.italic ? "italic " : ""}${st.weight === "semibold" ? 600 : st.weight} ${st.size}px ${family}`;
  async function useBrowserFonts({ families = {}, scale = 1 } = {}) {
    if (typeof document === "undefined") throw new Error("useBrowserFonts needs a document");
    if (document.fonts?.ready) await document.fonts.ready;
    const boxCache = /* @__PURE__ */ new Map();
    setBoxMetrics((st) => {
      const family = families[st.font] ?? fontMetrics(st.font).family;
      const key = cssFont(st, family);
      if (!boxCache.has(key)) {
        const ctx = ctxFor();
        ctx.font = key;
        const m = ctx.measureText("Hxpq");
        boxCache.set(key, { ascent: m.fontBoundingBoxAscent, descent: m.fontBoundingBoxDescent });
      }
      return boxCache.get(key);
    });
    const cache = /* @__PURE__ */ new Map();
    setMeasurer((text, st) => {
      const family = families[st.font] ?? fontMetrics(st.font).family;
      const key = cssFont(st, family);
      const ctx = ctxFor();
      if (ctx.font !== key) ctx.font = key;
      const w = ctx.measureText(text).width;
      return w / scale;
    });
    for (const [name, family] of Object.entries(families)) {
      const ctx = ctxFor();
      ctx.font = `100px ${family}`;
      const m = ctx.measureText("Hxpq");
      const capHeight = (ctx.measureText("H").actualBoundingBoxAscent ?? 71) / 100;
      const xHeight = (ctx.measureText("x").actualBoundingBoxAscent ?? 52) / 100;
      const descent = (m.actualBoundingBoxDescent ?? 21) / 100;
      const boxAscent = (m.fontBoundingBoxAscent ?? 90) / 100;
      const boxDescent = (m.fontBoundingBoxDescent ?? 22) / 100;
      ctx.font = `1000px ${family}`;
      const widths = {};
      for (let c = 32; c < 127; c++) {
        const ch = String.fromCharCode(c);
        widths[ch] = ctx.measureText(ch).width;
      }
      registerFont(name, {
        family,
        widths,
        fallbackWidth: widths.n ?? 500,
        capHeight,
        xHeight,
        descent,
        boxAscent,
        boxDescent
      });
    }
  }
  function pageFromElement(el, { scale = 1 } = {}) {
    const r = el.getBoundingClientRect();
    return { w: r.width / scale, h: r.height / scale };
  }
  return __toCommonJS(index_exports);
})();
