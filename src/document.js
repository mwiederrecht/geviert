// The document layer — what a generative artist actually wants to call:
// one long story, figures anchored to points in the text ("see Fig. 3"),
// a grid, a type system, a seed — and PAGES come back. No hand-drawn boxes,
// no overflow babysitting. The classic pagination problem (TeX floats,
// InDesign autoflow) solved on the Swiss grid: text flows column by column
// through whole-line segments; figures take legal field spans as close to
// their anchor as the page allows; drift is reported, never hidden.

import { flowText, flowParagraphs } from './flow.js';
import { breakLines, measure, style as makeStyle } from './type.js';
import { folio as folioItem } from './helpers.js';
import { Rand } from './random.js';
import { justifiedRows } from './gallery.js';

// composeDocument({
//   grid: () => geometry            — a fresh grid per page (or a single geometry, reused)
//   styles: { body, caption, display }
//   story: string
//   title: string (optional, page 1, spans full width)
//   titleRows: 2 (field rows reserved for the title)
//   figures: [{ id, anchor, cols, rows, seed?, href?, caption? }]
//             anchor = substring of the story the figure belongs beside
//   seed: any                       — placement variation among legal slots
//   folio: { start: 1, placement } | false
//   maxPages: 50 (runaway guard)
// })
// → { pages: [{ number, grid, items }], report: { figures: [...], fits: bool, leftoverWords } }
export function composeDocument(opts = {}) {
  const {
  grid, styles, story, title = null, titleRows = 2, figures = [],
  seed = 'doc', folio = { start: 1 }, maxPages = 50, ink = null,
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
  harmony = { newSize: 1.2, sameBand: 1.0, sharedEdge: 0.35, stacked: 0.25, adrift: 0.8 },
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
  dispositions = { bands: [0, 1, 2], bandPull: 1.5, heroChance: 0.3, heroPull: 1.0 },
  // 'left' (ragged, the book's own demos) or 'justify' (flush both sides, MB p.80)
  bodyAlign = 'left',
  // 'ltr' or 'rtl'. In RTL the reading order of text columns runs right to
  // left across the page, ragged setting falls on the LEFT, first-line
  // indents fall on the right, and justification stretches identically.
  direction = 'ltr',
  // A text strip shallower than this many lines is left empty, never filled.
  // Two lines alone in a column still read as a fragment; three is the least
  // that reads as a column of prose.
  minSegmentLines = 3,
  // Set captions in the margin column when the page has one. Pass false to keep
  // them under their pictures even then.
  marginCaptions = true,
  // How a new paragraph announces itself: 'line' (an empty line) or 'indent'
  // (first line indented one em, paragraphs set solid) — MB p.34 names both.
  paragraphDevice = 'line',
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
  runningHead = null,
  // How a picture meets its fields. 'field' (the default): the fields are
  // chosen first and the picture keeps its proportions inside them, so it may
  // stand narrower than its columns. 'width': a picture is always as wide as
  // the columns it spans, its height follows from its proportions, it takes
  // the fewest whole field rows that hold it (caption included), and the text
  // flows up into the whole lines left free under it. A figure with
  // `gallery: [{ aspect, href, caption?, alt? }, ...]` is set as justified
  // rows across that width (see gallery.js). A picture too tall to stand at
  // any legal width falls back to 'field' and is reported (`exception: 'tall'`).
  figureFit = 'field',
  // The least number of lines a run of text may have between two
  // interruptions (a picture, the head or foot of the type area, the title
  // band). Placements leaving a shorter run cost `runPenalty` each in the page
  // search, and a run still shorter is left empty, never filled with a scrap.
  // 0 = off (only minSegmentLines applies).
  minTextRun = 0,
  runPenalty = 3,
  // The space between the pictures of a gallery; default the column gutter.
  galleryGutter = null,
  // The most lines a caption under a picture may take in the 'width' model
  // (the field model keeps its own limit of 3).
  captionLines = 3,
  // The narrowest a picture in a gallery row may be, as a fraction of the
  // gallery's measure: more pictures to a row than that makes thumbnails.
  galleryMinWidth = 0.42,
  // let a gallery's last row stop short, its pictures the size of the row
  // above (see justifiedRows' raggedLast)
  galleryRaggedLast = false,
  // pictures appear in the order of the text: once one waits for a later
  // page, every picture after it waits too (fig. 3 never before figs. 1-2)
  keepOrder = false,
  // Where the spare (margin) grid columns stand: 'outer' (the fore edge,
  // mirrored at the spine, the default), or 'left' / 'right' on every page.
  marginSide = 'outer',
  // Fields kept free of text and pictures: [{ page, c, r, w, h }], page
  // counted from 1 within this document (a name box on the opener).
  reserve = [],
  // A paragraph marked `hang` (a head) is set in the margin column level with
  // the first line of the paragraph after it, which keeps at least this many
  // lines with it. Without a margin column it stays an inline head.
  hangKeep = 3,
  // Galleries in whole grid units: each picture of a row the same width (a
  // whole number of columns), its own height, its caption under it.
  galleryUnits = false,
  // with galleryUnits: a row of pictures of different shapes stands at one
  // height, each as wide as its shape asks, the row across its full width
  // (Melissa, 14 Dec 2026: "They could have fit much better if they were all
  // the same size, no space in between")
  galleryEvenRows = false,
  // with galleryUnits: a short last row (two pictures under a row of three)
  // stands centred under the rows above, when that keeps it on the column
  // lines, not flush left with an empty cell beside it
  galleryCenterLast = false,
  // On a page with no text left, pictures may run across the whole type area,
  // margin column included.
  platesFullWidth = false,
  // A text box that a picture interrupts mid-column stops at the end of a
  // sentence: { lines: most lines left empty for it, minRun: least lines the
  // box keeps }. null = off. (See flowParagraphs' `clean`.)
  cleanBreaks = null,
  // a picture across every text column cuts the page into bands: the text
  // reads across the columns above it, then across the columns below it
  // (false: each column top to foot, past the picture, as before)
  bandOrder = false,
  // A plate (a page of its own) as wide as a whole number of grid columns,
  // its edges on the column lines; a plate of the text columns' width or
  // less starts at the text columns' left edge (`plateStart`, a column).
  plateSnap = false,
  plateStart = 0,
} = opts;
  // `story` may be a string (one continuous flow) or an array of paragraphs
  // ({ text, keepWithNext } | string) — the latter gets paragraph spacing,
  // widow/orphan control, and headings kept with their text.
  const paraMode = Array.isArray(story);
  if (!grid || !styles?.body || (!paraMode && typeof story !== 'string')) {
    throw new Error('composeDocument needs grid, styles.body, and a story (string or paragraph array)');
  }
  // Cross-references: "{page:figureId}" tokens in the story resolve to the
  // page their figure lands on. Pages depend on the text and the text depends
  // on the pages, so: compose, substitute, recompose until the map is stable.
  // Three passes bound it; page numbers are one or two glyphs and move rarely.
  if (!opts._refsPass) {
    const REF = /\{page:([A-Za-z0-9_-]+)\}/;
    const texts = paraMode ? story.map((p) => (typeof p === 'string' ? p : p.text ?? '')) : [story];
    if (texts.some((t) => REF.test(t))) {
      const rep = (t, map) => t.replace(/\{page:([A-Za-z0-9_-]+)\}/g, (_, id) => (map[id] != null ? String(map[id]) : '00'));
      const sub = (map) => (paraMode
        ? story.map((p) => (typeof p === 'string' ? rep(p, map) : { ...p, text: rep(p.text ?? '', map) }))
        : rep(story, map));
      const mapOf = (res) => Object.fromEntries(res.report.figures.filter((f) => f.placed).map((f) => [f.id, f.page]));
      let map = {}, res = null;
      for (let pass = 0; pass < 3; pass++) {
        res = composeDocument({ ...opts, story: sub(map), _refsPass: true });
        const next = mapOf(res);
        const stable = pass > 0 && Object.keys(next).length === Object.keys(map).length
          && Object.entries(next).every(([k, v]) => map[k] === v);
        map = next;
        if (stable) break;
      }
      const known = new Set(Object.keys(map));
      const unresolved = new Set();
      for (const t of texts) for (const m of t.matchAll(/\{page:([A-Za-z0-9_-]+)\}/g)) if (!known.has(m[1])) unresolved.add(m[1]);
      res.report.unresolvedRefs = [...unresolved];
      return res;
    }
  }

  // Bound work alternates: odd page numbers are rectos (right-hand), even are
  // versos — margins mirror so the narrow inner margin stays at the spine
  // (MB p.51). A grid function receives ({ pageNo, side }).
  const makeGrid = typeof grid === 'function'
    ? (pageNo, side) => grid({ pageNo, side })
    : () => grid;

  // A paragraph with an initial letter has that letter drawn separately, so
  // the flowed text must not repeat it.
  const paras = paraMode ? story.map((p) => {
    const q = typeof p === 'string' ? { text: p } : { ...p };
    if (q.initial) {
      const t = q.text.trimStart();
      q.initial = { ...q.initial, letter: t[0] };
      q.text = t.slice(1).trimStart();
    }
    return q;
  }) : null;
  // Hanging heads and side items. With a margin column, a `hang` paragraph
  // leaves the flow and becomes a side item of the paragraph after it (set in
  // the margin, level with that paragraph's first line, which then keeps
  // `hangKeep` lines in its first box). Without one, a hanging head stays an
  // inline head, and side items become paragraphs after their paragraph.
  if (paraMode) {
    const g0 = makeGrid(1, 'right');
    const C0 = g0.columns.length, st0 = Math.max(1, Math.min(textSpan, C0));
    const hasMargin = C0 - Math.floor(C0 / st0) * st0 > 0;
    // from the end, so a run of heads (a head and a subhead) all hang
    // beside the paragraph after them, in order
    for (let i = paras.length - 1; i >= 0; i--) {
      const q = paras[i];
      if (q.hang) {
        const next = paras[i + 1];
        if (hasMargin && next && !next.hang) {
          next.side = [{ text: q.text, role: q.hangRole ?? 'sidehead', key: q.key }, ...(next.side ?? [])];
          next.keepFirst = Math.max(next.keepFirst ?? 0, hangKeep);
          if (q.pageBreak) next.pageBreak = true;
          if (q.breakColumn) next.breakColumn = true;
          if (next.spaceBefore === undefined && q.spaceBefore !== undefined) next.spaceBefore = q.spaceBefore;
          paras.splice(i, 1);
        } else {
          delete q.hang;
          q.keepWithNext = true;
          q.role = q.role ?? 'head';
        }
        continue;
      }
      if ((q.side?.length || q.sideEnd?.length) && !hasMargin) {
        const inl = [...(q.side ?? []), ...(q.sideEnd ?? [])].map((it) => ({ text: it.text, role: it.inlineRole ?? it.role, spaceBefore: 1 }));
        delete q.side;
        delete q.sideEnd;
        paras.splice(i + 1, 0, ...inl);
      }
    }
  }

  // Footnotes: numbered across the book, their superscript markers appended to
  // the paragraph text BEFORE anything is measured, so the marks break and
  // justify like any other glyphs. The notes themselves are set at the foot of
  // the page's last text column (array-form stories only).
  const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const toSup = (n) => String(n).split('').map((d) => SUPS[+d]).join('');
  let noteCount = 0;
  if (paraMode) for (const q of paras) {
    if (q.note && !q.notes) q.notes = [q.note];
    if (q.notes?.length) {
      q._noteStart = noteCount + 1;
      q.text = (q.text ?? '') + q.notes.map((_, i) => toSup(noteCount + 1 + i)).join('');
      noteCount += q.notes.length;
    }
  }
  const hasNotes = noteCount > 0;
  const plainStory = paraMode ? paras.map((p) => p.text ?? '').join(' ') : story;
  const words = plainStory.split(/\s+/).filter(Boolean);

  // A paragraph marked `pageBreak` opens a NEW page (a concert programme, a
  // chapter). The story is pre-split into sections; a page draws only from the
  // current section, and the next section waits for the next leaf.
  const sections = [];
  if (paraMode) {
    let cur = [];
    for (const q of paras) {
      if (q.pageBreak && cur.length) { sections.push(cur); cur = []; }
      const { pageBreak, ...rest } = q;
      cur.push(rest);
    }
    if (cur.length) sections.push(cur);
  }
  let si = 0;
  let paraQueue = paraMode ? sections[0].slice() : null;
  // word offset of each section start, so `cursor` stays exact across breaks
  const sectionBase = [];
  let acc = 0;
  for (const sec of sections) { sectionBase.push(acc); acc += sec.map((p) => p.text ?? '').join(' ').split(/\s+/).filter(Boolean).length; }

  // Resolve each figure's anchor to a word index.
  const figs = figures.map((f, i) => {
    let wordIdx = words.length - 1;
    if (f.anchor) {
      const charIdx = plainStory.indexOf(f.anchor);
      if (charIdx < 0) throw new Error(`Figure ${f.id ?? i}: anchor "${f.anchor}" not found in story`);
      wordIdx = plainStory.slice(0, charIdx).split(/\s+/).filter(Boolean).length;
    }
    return { ...f, id: f.id ?? `fig-${i + 1}`, wordIdx, placed: null };
  }).sort((a, b) => a.wordIdx - b.wordIdx);
  // A figure with `page` (counted from 1 in this document) comes due on that
  // page whatever its anchor says: a hand placement.
  const pinned = figs.filter((f) => f.page != null);

  const pages = [];
  const sideClashes = [];
  const sideMoved = [];
  // side items beside a paragraph that stands in a text column away from the
  // margin column (a head for the second column, set in the margin beside the
  // first): reported, so the caller may set them in the text instead
  const sideFar = [];
  const captionsCut = [];
  const contentsAcc = [];  // chapters and heads, with the page each landed on
  let chapterCur = null;   // the current chapter, for running heads
  let cursor = 0;         // words consumed
  let pending = [];       // figures waiting for a slot
  let figPtr = 0;

  const textLeft = () => (paraMode ? (paraQueue.length > 0 || si < sections.length - 1) : cursor < words.length);
  while ((textLeft() || figPtr < figs.length || pending.length || pinned.length) && pages.length < maxPages) {
    const pageNo = (folio ? folio.start : 1) + pages.length;
    const side = pageNo % 2 === 1 ? 'right' : 'left';
    const g = makeGrid(pageNo, side);
    const C = g.columns.length, R = g.rows.length;
    const rand = new Rand(`doc:${seed}:page:${pageNo}`);
    const occupied = new Set(); // "c:r"
    for (const z of reserve) if (z.page === pages.length + 1) {
      for (let c = z.c; c < z.c + z.w; c++) for (let r = z.r; r < z.r + z.h; r++) occupied.add(c + ':' + r);
    }
    const items = [];

    // Title band on page 1.
    if (title && pages.length === 0) {
      const rect = g.field(0, 0, C, Math.min(titleRows, R));
      items.push({ kind: 'text', rect, text: title, style: styles.display ?? styles.body });
      for (let c = 0; c < C; c++) for (let r = 0; r < Math.min(titleRows, R); r++) occupied.add(c + ':' + r);
    }

    // Estimate this page's word span (text-only capacity) to know which
    // figures come due; figures then reduce real capacity — that error only
    // pulls figures EARLIER than their reference, which readers forgive.
    const freeRows = R - (title && pages.length === 0 ? Math.min(titleRows, R) : 0);
    const linesPerField = g.linesPerField ?? Math.floor(g.rows[0].h / g.line);
    const spanForEstimate = Math.max(1, Math.min(textSpan, C));
    const textCols = Math.floor(C / spanForEstimate);
    const wordsPerLine = estimateWordsPerLine(g.field(0, 0, spanForEstimate, 1).w, styles.body);
    const capacity = Math.max(1, Math.round(textCols * freeRows * linesPerField * wordsPerLine));
    const due = [...pending];
    pending = [];
    // A figure comes due when its reference could land on this page — but never
    // ahead of its own SECTION. With pageBreak chapters, a picture anchored in
    // the next chapter must not drift back onto this chapter's tail: it would
    // stand adrift on a page that has nothing to do with it (p.82), beside none
    // of its own text (p.63).
    const sectionCap = paraMode
      ? Math.min(capacity, paraQueue.reduce((a, q) => a + (q.text ?? '').split(/\s+/).filter(Boolean).length, 0))
      : capacity;
    while (figPtr < figs.length && figs[figPtr].wordIdx < cursor + sectionCap) {
      const f = figs[figPtr++];
      if (f.page == null) due.push(f);
    }
    // (once the text is all set, a figure pinned past the end comes due at once)
    for (let k = 0; k < pinned.length; k++) if (pinned[k].page <= pages.length + 1 || !textLeft()) { due.unshift(pinned[k]); pinned.splice(k--, 1); }

    // A quiet page — a chapter's tail with little text left — is legitimate:
    // the rest zone is a design element and the type area floats high (MB
    // pp.51, 69). But a SMALL picture alone on a quiet page is adrift in the
    // p.82 sense, the odd one out with nothing to relate to. On such a page a
    // lone figure must govern the emptiness or not come at all: prefer its
    // LARGEST size (one picture may dominate, p.70) by reversing its sizes.
    const sectionWordsLeft = paraMode
      ? paraQueue.reduce((a, q) => a + (q.text ?? '').split(/\s+/).filter(Boolean).length, 0)
      : words.length - cursor;
    if (due.length === 1 && sectionWordsLeft < capacity * 0.4 && (due[0].sizes?.length ?? 0) > 1) {
      // mutate, do not clone: the report reads placement off this very object
      due[0].sizes = [...due[0].sizes].sort((a, b) => b.cols * b.rows - a.cols * a.rows);
    }

    // A full-page plate takes the whole leaf: image to all four edges, caption
    // laid in the margin. It interrupts the text, which resumes overleaf.
    // A plate (`plate: true`): a page of its own, the picture as large as the
    // whole type area holds it (margin column included), whole, its caption
    // under it. The text resumes overleaf.
    // (never on a page with reserved fields: the opener keeps its name box)
    const ownPlate = reserve.some((z) => z.page === pages.length + 1) ? null : due.find((f) => f.plate && !f.fullPage);
    if (!ownPlate && due.some((f) => f.plate && !f.fullPage)) {
      for (const f of due.filter((x) => x.plate && !x.fullPage)) { pending.push(f); due.splice(due.indexOf(f), 1); }
    }
    if (ownPlate) {
      pending.push(...due.filter((f) => f !== ownPlate));
      const ta = g.typeArea;
      const cst = styles.caption ?? styles.body;
      // the caption is as wide as the picture (200pt at least); its depth and
      // the picture's size settle together
      // the caption is set once, as wide as the picture at its largest (200pt
      // at least) and never deeper than a third of the page; the picture then
      // shrinks to leave it room
      let w = Math.min(ta.w, ownPlate.maxWidth ?? Infinity), h = w / ownPlate.aspect;
      let capWidth = Math.max(w, Math.min(ta.w, 200));
      const capW = () => capWidth;
      let capAll = ownPlate.caption ? breakLines(ownPlate.caption, capWidth, cst) : [];
      const maxCap = Math.max(1, Math.floor((ta.h / 3 - captionAir) / cst.lineHeight));
      let capL = capAll.slice(0, maxCap);
      let capH = capL.length ? captionAir + capL.length * cst.lineHeight : 0;
      if (h + capH > ta.h) { h = ta.h - capH; w = h * ownPlate.aspect; }
      let x0 = ta.x;
      if (plateSnap) {
        // whole columns: the widest span no wider than the picture can stand,
        // its caption set again to that width, until the two agree
        const spanW = (n) => g.field(0, 0, n, 1).w;
        let limit = w;
        for (let pass = 0; pass < 6; pass++) {
          let n = C;
          while (n > 1 && spanW(n) > limit + 0.5) n--;
          if (spanW(n) > limit + 0.5) break;          // narrower than one column: as it is
          w = spanW(n); h = w / ownPlate.aspect;
          capWidth = Math.max(w, Math.min(ta.w, 200));
          capAll = ownPlate.caption ? breakLines(ownPlate.caption, capWidth, cst) : [];
          capL = capAll.slice(0, maxCap);
          capH = capL.length ? captionAir + capL.length * cst.lineHeight : 0;
          if (h + capH <= ta.h + 0.01) {
            const start = n <= C - plateStart ? plateStart : C - n;
            x0 = g.field(start, 0, n, 1).x;
            break;
          }
          limit = (ta.h - capH) * ownPlate.aspect;
        }
      }
      if (capL.length < capAll.length) captionsCut.push({ id: ownPlate.id, page: pageNo, lines: capAll.length, kept: capL.length });
      const rect = { x: x0, y: ta.y, w, h };
      const its = [{ kind: 'image', figure: ownPlate.id, rect, href: ownPlate.href, seed: ownPlate.seed ?? ownPlate.id, fit: ownPlate.fit, focal: ownPlate.focal }];
      if (capL.length) its.push({ kind: 'text', role: 'caption', figure: ownPlate.id, rect: { x: x0, y: rect.y + h + captionAir, w: Math.min(capW(), ta.x + ta.w - x0), h: capL.length * cst.lineHeight }, lines: capL, text: '', style: cst, color: ownPlate.captionColor });
      ownPlate.placed = { page: pageNo, plate: true, fit: 'plate' };
      pages.push({ number: pageNo, grid: g, items: its, side, plate: true });
      continue;
    }
    const plateFig = due.find((f) => f.fullPage);
    if (plateFig) {
      const rest = due.filter((f) => f !== plateFig);
      pending.push(...rest);
      const pg = g.page;
      const plateItems = [{ kind: 'image', figure: plateFig.id, rect: { x: 0, y: 0, w: pg.w, h: pg.h }, href: plateFig.href, duotone: plateFig.duotone, fit: plateFig.fit }];
      if (plateFig.caption) {
        const cs = styles.caption ?? styles.body;
        // a caption laid over a full-page plate needs a ground to sit on
        if (plateFig.captionBg) {
          plateItems.push({
            kind: 'block', fill: plateFig.captionBg,
            rect: { x: 0, y: g.typeArea.y + g.typeArea.h, w: pg.w, h: pg.h - (g.typeArea.y + g.typeArea.h) },
          });
        }
        plateItems.push({
          kind: 'text', role: 'caption', figure: plateFig.id,
          dir: direction === 'rtl' ? 'rtl' : undefined,
          rect: { x: g.typeArea.x, y: g.typeArea.y + g.typeArea.h + cs.lineHeight, w: g.typeArea.w, h: cs.lineHeight * 3 },
          text: plateFig.caption, style: cs, color: plateFig.captionColor,
        });
      }
      plateFig.placed = { page: pageNo, fullPage: true };
      pages.push({ number: pageNo, grid: g, items: plateItems, side, plate: true });
      continue;
    }

    // Place due figures on legal field spans, nearest their anchor's column.
    // trimTop: caption bands may eat whole lines from the top of the row
    // below a captioned figure — "the vertical distance between pictures will
    // be 1, 2, 3 or more empty lines" depending on the captions (MB p.64).
    const trimTop = new Map(); // "c:r" → lines shaved off that cell's top
    const CAP_AIR = captionAir; // minimum breathing room around a caption, pt
    const capStyle = styles.caption ?? styles.body;

    // ————— compose the page's figures TOGETHER, not one by one —————
    // A designer does not choose each picture's size in isolation; the page
    // chooses a size and a band, and the pictures agree. So: beam search over
    // the due figures, scoring each partial page by the book's relational
    // rules (few sizes p.11; alignment pp.60/91; dominance p.70; the type area
    // floats high p.51) as well as each figure's own needs (anchor, aspect).
    const snap = textSnap ?? (textSpan > 1);
    const colStep = Math.max(1, Math.min(textSpan, C));

    // A text span that does not divide the grid leaves spare columns over. They
    // are not dead ground: they are the MARGIN column, and a margin column
    // belongs at the OUTER edge (MB p.55) — the fore edge, which is the right
    // of a recto and the left of a verso. Anchored at column 0 on every page,
    // it puts the text hard against the spine every time, which is the one
    // place a margin column may not be.
    const nTextCols = Math.max(1, Math.floor(C / colStep));
    const spare = C - nTextCols * colStep;
    const colOffset = spare > 0 && (marginSide === 'left' || (marginSide === 'outer' && side === 'left')) ? spare : 0;
    const colLimit = colOffset + nTextCols * colStep;

    // The margin column is where the captions go (MB p.63; the caption columns
    // of the book's own 32-field page, p.87, and the marginal setting p.120).
    // A caption there is a narrow column beside its picture, its first line
    // level with the picture's top edge — not a band underneath. So when a page
    // HAS a margin column, the under-caption band disappears entirely and the
    // pictures may run to the foot of the type area.
    const marginRect = spare > 0
      ? g.field(colOffset > 0 ? 0 : colLimit, 0, spare, 1)
      : null;
    const inMargin = marginRect && marginCaptions;
    // captions already set in the margin, as [top, bottom] — a second picture
    // on the same band must not print its caption over the first one's
    const marginTaken = [];
    // reserved fields in the margin column hold what the caller sets there
    for (const z of reserve) if (z.page === pages.length + 1 && z.r < R) {
      const top = g.rows[z.r].y, last = g.rows[Math.min(R, z.r + z.h) - 1];
      marginTaken.push([top, last.y + last.h]);
    }

    const fieldCandidates = (f, occ, trims) => {
      const anchorCol = Math.min(C - 1, Math.floor(((f.wordIdx - cursor) / capacity) * C));
      const sizeList = (f.sizes ?? [{ cols: f.cols ?? 1, rows: f.rows ?? 1 }])
        .map((s) => ({ w: Math.min(s.cols, C), h: Math.min(s.rows, R) }));
      const out = [];
      for (const { w, h } of sizeList) {
        // Snap to the text-column rhythm: a figure fills whole text columns,
        // so it never leaves a sliver of prose beside it (MB p.63: "the width
        // of the pictures must match that of the columns of text").
        if (snap && (w % colStep !== 0)) continue;
        let capLines = null, capH = 0, trim = 0;
        if (f.caption) {
          const capW = inMargin ? marginRect.w : g.field(0, 0, w, 1).w;
          capLines = breakLines(f.caption, capW, capStyle).slice(0, inMargin ? 8 : 3);
          capH = capLines.length * capStyle.lineHeight;
          // A caption beside the picture takes no band below it (MB p.64's rule
          // is about captions that sit under one).
          if (!inMargin) trim = Math.ceil(Math.max(0, capH + CAP_AIR - g.rowGutter) / g.line);
        }
        const probe = g.field(0, 0, w, h);
        const aspectErr = f.aspect ? Math.abs(Math.log((probe.w / probe.h) / f.aspect)) : 0;
        const cFrom = snap ? colOffset : 0;
        const cTo = snap ? colLimit : C;
        for (let c = cFrom; c + w <= cTo; c += (snap ? colStep : 1)) for (let r = 0; r + h <= R; r++) {
          if (r + h === R && f.caption && !inMargin) continue;
          let free = true;
          for (let ci = c; ci < c + w && free; ci++) {
            for (let ri = r; ri < r + h && free; ri++) {
              if (occ.has(ci + ':' + ri)) free = false;
              if (ri === r && trims.has(ci + ':' + ri)) free = false;
            }
            if (free && trim > 0 && occ.has(ci + ':' + (r + h))) free = false;
          }
          // distance measured from the picture's CENTRE, not its left edge: a
          // four-column plate must start at column 0, and judging it by its
          // left edge makes it look adrift when it in fact covers the anchor.
          if (free) out.push({ f, c, r, w, h, capLines, capH, trim, aspectErr,
            d: Math.abs((c + (w - 1) / 2) - anchorCol) / Math.max(1, C - 1) });
        }
      }
      return out;
    };

    // ————— figureFit 'width': a picture fills the width of its columns —————
    const lattice = (y) => g.typeArea.y + Math.ceil((y - g.typeArea.y) / g.line - 1e-6) * g.line;
    const colGutterPt = C > 1 ? g.columns[1].x - (g.columns[0].x + g.columns[0].w) : g.line;
    const gGut = galleryGutter ?? colGutterPt;
    const capBand = (text, w) => {
      if (!text) return { lines: null, h: 0 };
      const lines = breakLines(text, w, capStyle).slice(0, captionLines);
      return { lines, h: CAP_AIR + lines.length * capStyle.lineHeight };
    };
    // every way the figure can stand at measure fw: [{ h, imgH?, cap?, layout? }]
    const fillsFor = (f, fw, cols = null) => {
      if (f.gallery?.length && galleryUnits && cols) {
        // rows of `per` pictures, each `cols / per` columns wide, own heights.
        // First as asked (f.perRow) at full grain; then any count a row can
        // take; last, a picture whose pixels cannot fill its cell stands at
        // its own size, centred in it (never blown up).
        const as = f.gallery.map((x) => x.aspect);
        const build = (usePer, strict) => {
          const out = [];
          for (let per = Math.min(4, as.length); per >= 1; per--) {
            if (cols % per !== 0) continue;
            if (usePer && f.perRow && per !== Math.min(f.perRow, as.length)) continue;
            const cc = cols / per;
            if (cc < Math.min(2, cols)) continue;
            const cw = g.field(0, 0, cc, 1).w;
            if (strict && f.gallery.some((x) => x.maxWidth && cw > x.maxWidth + 0.5)) continue;
            const rows = [];
            let y = 0;
            for (let i = 0; i < as.length; i += per) {
              const items = [];
              let rh = 0, bot = 0;
              for (let k = i; k < Math.min(as.length, i + per); k++) {
                const x0 = g.field((k - i) * cc, 0, cc, 1).x - g.field(0, 0, 1, 1).x;
                const mw = f.gallery[k].maxWidth;
                const w = mw && mw < cw ? mw : cw;
                const h = w / as[k];
                const ch = capBand(f.gallery[k].caption, cw).h;
                items.push({ i: k, x: x0 + (cw - w) / 2, y, w, h, small: w < cw - 0.5, capW: cw, capX: x0 });
                rh = Math.max(rh, h);
                bot = Math.max(bot, h + ch);
              }
              const n = items.length;
              const skip = (per - n) * cc;
              if (galleryCenterLast && n < per && skip % 2 === 0) {
                const dx = g.field(skip / 2, 0, 1, 1).x - g.field(0, 0, 1, 1).x;
                for (const it of items) { it.x += dx; it.capX += dx; }
              }
              const spread = n > 1 ? Math.max(...items.map((it) => as[it.i])) / Math.min(...items.map((it) => as[it.i])) : 1;
              if (galleryEvenRows && n > 1 && n === per && spread > 1.03) {
                const rowW = g.field(0, 0, cc * n, 1).w;
                let H = (rowW - gGut * (n - 1)) / items.reduce((t, it) => t + as[it.i], 0);
                // never wider than a picture's pixels allow
                for (const it of items) { const mw = f.gallery[it.i].maxWidth; if (mw) H = Math.min(H, mw / as[it.i]); }
                let x = 0;
                rh = H; bot = H;
                for (const it of items) {
                  it.w = H * as[it.i]; it.h = H; it.x = x; it.small = false; it.capX = x; it.capW = it.w;
                  bot = Math.max(bot, H + capBand(f.gallery[it.i].caption, it.w).h);
                  x += it.w + gGut;
                }
              }
              rows.push({ y, h: rh, band: bot - rh, items });
              y += bot + gGut;
            }
            let height = y - gGut;
            // one caption for the whole group, under it across its width
            let cap = null;
            if (f.caption) {
              const cb = capBand(f.caption, g.field(0, 0, cols, 1).w);
              cap = { lines: cb.lines, y: height + CAP_AIR, h: cb.h - CAP_AIR };
              height += cb.h;
            }
            out.push({ h: height, layout: { rows, height, cap }, minW: cw });
          }
          return out;
        };
        let out = build(true, true);
        if (!out.length) out = build(false, true);
        if (!out.length) out = build(true, false);
        if (!out.length) out = build(false, false);
        const fit = out.filter((o) => o.h <= g.typeArea.h + 0.25);
        return fit.length ? fit : [out.reduce((a, b) => (b.h < a.h ? b : a))];
      }
      if (f.gallery?.length) {
        const as = f.gallery.map((x) => x.aspect);
        const med = [...as].sort((a, b) => a - b)[Math.floor(as.length / 2)];
        const seen = new Set(), out = [];
        for (let k = 1; k <= Math.min(4, as.length); k++) {
          const target = (fw - gGut * (k - 1)) / (k * med);
          const layout = justifiedRows(as, fw, { gutter: gGut, target, raggedLast: galleryRaggedLast, captions: (i, w) => capBand(f.gallery[i].caption, w).h });
          const key = layout.rows.map((r) => r.items.length).join('-');
          if (seen.has(key)) continue;
          seen.add(key);
          const minW = Math.min(...layout.rows.flatMap((r) => r.items.map((it) => it.w)));
          out.push({ h: layout.height, layout, minW });
        }
        // pictures stay pictures: none in a row narrower than galleryMinWidth
        // of the measure; if no layout manages it, the one closest to it
        // among the layouts an empty page can hold
        const fit = out.filter((o) => o.h <= g.typeArea.h + 0.25);
        const pool = fit.length ? fit : out;
        const big = pool.filter((o) => o.minW >= galleryMinWidth * fw - 0.5);
        return big.length ? big : [pool.reduce((a, b) => (b.minW > a.minW ? b : a))];
      }
      // a picture whose pixels cannot fill the measure (f.maxWidth, pt) stands
      // at that width, centred in its measure: never blown up past its grain
      let imgW = f.maxWidth ? Math.min(fw, f.maxWidth) : fw;
      let cap = inMargin ? { lines: null, h: 0 } : capBand(f.caption, fw);
      // a picture too tall for the page at this width stands as tall as the
      // type area allows, whole, centred and framed like a small one: never
      // cut, never laid over by its caption or the next picture
      let tall = false, snapX = null, capW = null;
      if (imgW / f.aspect + cap.h > g.typeArea.h + 0.25) {
        imgW = Math.max(1, (g.typeArea.h - cap.h) * f.aspect);
        tall = true;
        if (plateSnap) {
          // on the column lines: whole columns wide, from the text's left edge
          // (from its columns' left edge in the text), caption under it
          const spanW = (n) => g.field(0, 0, n, 1).w;
          let limit = imgW;
          for (let pass = 0; pass < 6; pass++) {
            let n = cols ?? C;
            while (n > 1 && spanW(n) > limit + 0.5) n--;
            if (spanW(n) > limit + 0.5) break;
            const start = cols === C ? (n <= C - plateStart ? plateStart : C - n) : 0;
            const sx = g.field(start, 0, 1, 1).x - g.field(0, 0, 1, 1).x;
            const cw = Math.min(fw - sx, Math.max(spanW(n), Math.min(fw - sx, 200)));
            const cb = inMargin ? { lines: null, h: 0 } : capBand(f.caption, cw);
            if (spanW(n) / f.aspect + cb.h <= g.typeArea.h + 0.25) { imgW = spanW(n); snapX = sx; capW = cw; cap = cb; break; }
            limit = (g.typeArea.h - cb.h) * f.aspect;
          }
        }
      }
      const imgH = imgW / f.aspect;
      return [{ h: imgH + cap.h, imgW, imgH, cap, small: imgW < fw - 0.5, tall, snapX, capW }];
    };
    const widthCandidates = (f, occ) => {
      const anchorCol = Math.min(C - 1, Math.floor(((f.wordIdx - cursor) / capacity) * C));
      let widths = [...new Set((f.sizes ?? [{ cols: f.cols ?? 1 }]).map((s) => Math.min(s.cols, C)))];
      // a small picture takes the narrowest measure: a wider one is only more air
      if (f.maxWidth && !f.gallery?.length) {
        const fitting = widths.filter((w) => g.field(0, 0, w, 1).w <= f.maxWidth + 0.5);
        widths = fitting.length ? fitting : [Math.min(...widths)];
      }
      // height-fitting is for a picture no legal width can hold: if one can,
      // the widths that would cut it down are not offered
      if (!f.gallery?.length) {
        const wideOK = platesFullWidth && !textLeft();
        const natural = widths.filter((w) => (!snap || w % colStep === 0 || (wideOK && w > colLimit - colOffset)) && !fillsFor(f, g.field(0, 0, w, 1).w, w)[0].tall);
        if (natural.length) widths = natural;
      }
      const out = [];
      // on a page with no text left, a picture may take the margin column too
      const wide = platesFullWidth && !textLeft();
      for (const w of widths) {
        const across = snap && w > colLimit - colOffset;
        if (across && !wide) continue;
        if (snap && !across && (w % colStep !== 0)) continue;
        const fw = g.field(0, 0, w, 1).w;
        for (const fill of fillsFor(f, fw, w)) {
          let h = 1;
          while (h <= R && g.field(0, 0, w, h).h < fill.h - 0.25) h++;
          if (h > R) continue;
          const cFrom = across ? 0 : snap ? colOffset : 0;
          const cTo = across ? C : snap ? colLimit : C;
          const step = across ? 1 : snap ? colStep : 1;
          for (let c = cFrom; c + w <= cTo; c += step) for (let r = 0; r + h <= R; r++) {
            let free = true;
            for (let ci = c; ci < c + w && free; ci++) for (let ri = r; ri < r + h && free; ri++) if (occ.has(ci + ':' + ri)) free = false;
            if (free) out.push({ f, c, r, w, h, fill, capLines: fill.cap?.lines ?? null, capH: fill.cap?.h ?? 0, trim: 0, aspectErr: 0,
              d: Math.abs((c + (w - 1) / 2) - anchorCol) / Math.max(1, C - 1) });
          }
        }
      }
      return out;
    };
    const candidatesFor = (f, occ, trims) => {
      if (figureFit !== 'width' || f.quote || f.chart || !(f.aspect || f.gallery?.length)) return fieldCandidates(f, occ, trims);
      const out = widthCandidates(f, occ);
      if (out.length) return out;
      // No room on THIS page: it waits for the next one, whole. Only a picture
      // too tall for an empty page at every legal width takes the field model
      // (reported as 'tall').
      const widths = [...new Set((f.sizes ?? [{ cols: f.cols ?? 1 }]).map((s) => Math.min(s.cols, C)))].filter((w) => !snap || w % colStep === 0);
      const fitsAnEmptyPage = widths.some((w) => fillsFor(f, g.field(0, 0, w, 1).w).some((fill) => g.field(0, 0, w, R).h >= fill.h - 0.25));
      if (fitsAnEmptyPage) return [];
      return fieldCandidates(f, occ, trims).map((x) => ({ ...x, exception: 'tall' }));
    };

    // The vertical extent a placement takes from the text of its columns:
    // from the row gutter above it to the whole line under its content, plus
    // the row gutter (the air between a picture and the text below).
    const blockOf = (x) => {
      const fr = g.field(x.c, x.r, x.w, x.h);
      const bottom = x.fill ? fr.y + x.fill.h : fr.y + fr.h + (x.capH ? g.rowGutter + x.trim * g.line : 0);
      return { c0: x.c, c1: x.c + x.w, top: fr.y - g.rowGutter, bottom: lattice(bottom) + g.rowGutter };
    };
    // A gallery takes from each text column only as deep as its pictures in
    // that column reach: beside a short last row, the text runs on.
    const blocksOf = (x) => {
      const L = x.fill?.layout;
      if (!L) return [blockOf(x)];
      const fr = g.field(x.c, x.r, x.w, x.h);
      const out = [];
      for (let c = x.c; c < x.c + x.w; c += colStep) {
        const a = g.columns[c].x, b = g.columns[Math.min(C - 1, c + colStep - 1)].x + g.columns[Math.min(C - 1, c + colStep - 1)].w;
        let bottom = -Infinity;
        for (const row of L.rows) for (const it of row.items) {
          const ix = fr.x + it.x;
          if (ix < b - 0.5 && ix + it.w > a + 0.5) bottom = Math.max(bottom, fr.y + row.y + row.h + row.band);
        }
        // a caption for the whole group runs under all of it
        if (L.cap?.lines && bottom > -Infinity) bottom = Math.max(bottom, fr.y + L.cap.y + L.cap.h);
        if (bottom > -Infinity) out.push({ c0: c, c1: c + colStep, top: fr.y - g.rowGutter, bottom: lattice(bottom) + g.rowGutter });
      }
      return out.length ? out : [blockOf(x)];
    };
    // the free runs of text, per text column, given the blocks taken
    const startCols = [];
    for (let c = colOffset; c + colStep <= colLimit; c += colStep) startCols.push(c);
    const baseBlocks = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (occupied.has(c + ':' + r)) {
      baseBlocks.push({ c0: c, c1: c + 1, top: g.rows[r].y - g.rowGutter, bottom: g.rows[r].y + g.rows[r].h + g.rowGutter });
    }
    const runsOf = (blocks) => {
      const ta = g.typeArea, out = [];
      for (const c of startCols) {
        const iv = blocks.filter((b) => b.c0 < c + colStep && b.c1 > c).map((b) => [Math.max(ta.y, b.top), Math.min(ta.y + ta.h, b.bottom)])
          .filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
        let y = ta.y;
        for (const [a, b] of iv) {
          if (a > y + 0.25) out.push({ c, y, h: a - y });
          y = Math.max(y, b);
        }
        if (ta.y + ta.h > y + 0.25) out.push({ c, y, h: ta.y + ta.h - y });
      }
      return out;
    };
    const shortRuns = (blocks) => {
      if (!minTextRun) return 0;
      let n = 0;
      for (const run of runsOf(blocks)) {
        const lines = Math.floor(run.h / styles.body.lineHeight + 1e-6);
        if (lines > 0 && lines < minTextRun) n++;
      }
      return n;
    };

    // cost of adding `x` to a page that already holds `placed`
    const addCost = (x, placed) => {
      const aw = x.f.aspectWeight ?? 1;
      let cost = anchorPull * x.d + aw * x.aspectErr * 2 + 0.5 * balancePenalty(x, C, R);
      if (minTextRun) {
        const before = [...baseBlocks, ...placed.flatMap(blocksOf)];
        cost += runPenalty * (shortRuns([...before, ...blocksOf(x)]) - shortRuns(before));
      }
      if (x.exception) cost += 2;
      // this page's chosen disposition
      const isBig = x.w * x.h >= 0.28 * C * R;
      if (placed.length === 0) {
        // the first picture sets the band — pull it toward the page's choice
        cost += dispositions.bandPull * Math.abs(x.r - bandRow) / Math.max(1, R);
        if (heroic && !isBig) cost += dispositions.heroPull;
        if (!heroic && isBig) cost += dispositions.heroPull;
      }
      if (placed.length) {
        const sizes = new Set(placed.map((p) => p.w + 'x' + p.h));
        const sameSize = sizes.has(x.w + 'x' + x.h);
        // MB p.11 — every new picture size costs the page its quiet
        if (!sameSize) cost += harmony.newSize;
        let related = false;
        for (const p of placed) {
          if (p.r === x.r && p.h === x.h) { cost -= harmony.sameBand; related = true; }   // shoulder to shoulder
          if (p.c === x.c || p.c + p.w === x.c + x.w) { cost -= harmony.sharedEdge; related = true; }
          if (p.r + p.h === x.r || x.r + x.h === p.r) { cost -= harmony.stacked; related = true; }
        }
        // a picture relating to nothing on the page is the odd one out (p.82)
        if (!related) cost += harmony.adrift;
      }
      return cost;
    };

    // The page picks a disposition before it places anything — where its band
    // wants to sit, and whether it will let one picture dominate. Coherence
    // lives in the rules; variety lives HERE, in a choice made once per page
    // rather than once per picture.
    const bandRow = rand.choice(dispositions.bands);
    const heroic = rand.dec() < dispositions.heroChance;

    let beam = [{ placed: [], occ: new Set(occupied), trims: new Map(trimTop), cost: 0 }];
    const unplaceable = [];
    if (keepOrder) due.sort((a, b) => a.wordIdx - b.wordIdx);
    // once the text is all set, the pictures left are plates: they pack from
    // the head of the page in reading order, not where a text page wants them
    const packing = keepOrder && !textLeft();
    for (const f of due) {
      const next = [];
      for (const state of beam) {
        // every picture left off the page costs the same, forced or not
        if (keepOrder && state.skipped?.length) { next.push({ ...state, cost: state.cost + 1000, skipped: [...state.skipped, f] }); continue; }
        let cands = candidatesFor(f, state.occ, state.trims);
        if (keepOrder && state.placed.length) {
          // on the page too: a later picture never stands above an earlier
          // one, nor to its left beside it
          cands = cands.filter((x) => state.placed.every((p) => !(x.r + x.h <= p.r)
            && !(x.c + x.w <= p.c && x.r < p.r + p.h && p.r < x.r + x.h)));
        }
        if (!cands.length) { next.push({ ...state, cost: state.cost + 1000, skipped: [...(state.skipped ?? []), f] }); continue; }
        // Expand STOCHASTICALLY, not by strict rank. Always taking the top-k
        // makes the search a tunnel: the same corner of the space wins for
        // every seed. Sample successors with a seeded softmax over cost — good
        // candidates are likelier, bad ones are not impossible. `explore` is
        // the temperature; 0 restores the deterministic top-k.
        const all = cands
          .map((x) => ({ x, c: addCost(x, state.placed) + (packing ? 2 * (x.r / R) + 0.5 * (x.c / C) + (f.gallery?.length ? 0 : 0.6 * (x.w / C)) : 0) }))
          .sort((a, b) => a.c - b.c || a.x.r - b.x.r || a.x.c - b.x.c);
        const scored = explore > 0 ? softmaxSample(all, 8, explore, rand) : all.slice(0, 8);
        for (const { x, c } of scored) {
          const occ = new Set(state.occ), trims = new Map(state.trims);
          for (let ci = x.c; ci < x.c + x.w; ci++) for (let ri = x.r; ri < x.r + x.h; ri++) occ.add(ci + ':' + ri);
          if (x.trim > 0) for (let ci = x.c; ci < x.c + x.w; ci++) {
            const key = ci + ':' + (x.r + x.h);
            trims.set(key, Math.max(trims.get(key) ?? 0, x.trim));
          }
          next.push({ placed: [...state.placed, x], occ, trims, cost: state.cost + c, skipped: state.skipped });
        }
      }
      next.sort((a, b) => a.cost - b.cost);
      beam = next.slice(0, 24);
    }
    // among the near-best pages, the seed chooses — variety lives here
    const bestCost = beam[0].cost;
    const contenders = beam.filter((s) => s.cost <= bestCost + 0.3);
    const chosen = contenders[rand.int(0, contenders.length - 1)];

    for (const f of chosen.skipped ?? []) pending.push(f);
    const figBlocks = [];
    for (const x of chosen.placed) {
      const { f, c: pc, r: pr, w, h, capLines, capH, trim } = x;
      figBlocks.push(...blocksOf(x));
      if (x.fill) {
        const fr = g.field(pc, pr, w, h);
        const dir = direction === 'rtl' ? 'rtl' : undefined;
        if (x.fill.layout) {
          const gc = x.fill.layout.cap;
          if (gc?.lines) items.push({ kind: 'text', role: 'caption', figure: f.id, dir,
            rect: { x: fr.x, y: fr.y + gc.y, w: fr.w, h: gc.h }, lines: gc.lines, text: '', style: capStyle, color: f.captionColor });
          for (const row of x.fill.layout.rows) for (const it of row.items) {
            const gi = f.gallery[it.i];
            const rect = { x: fr.x + it.x, y: fr.y + it.y, w: it.w, h: it.h };
            items.push({ kind: 'image', rect, figure: f.id, part: it.i, href: gi.href, seed: gi.seed ?? `${f.id}:${it.i}`, alt: gi.alt, duotone: f.duotone });
            if (f.border) items.push({ kind: 'frame', figure: f.id, part: it.i, rect, width: f.borderWidth ?? 0.75, color: f.borderColor ?? ink ?? '#111' });
            if (it.small && !f.border && f.smallFrame !== false) items.push({ kind: 'frame', figure: f.id, part: it.i, rect, width: 0.5, color: ink ?? '#111' });
            const capX = it.capX != null ? fr.x + it.capX : rect.x, capW = it.capW ?? it.w;
            const cap = capBand(gi.caption, capW);
            if (cap.lines) items.push({ kind: 'text', role: 'caption', figure: f.id, part: it.i, dir,
              rect: { x: capX, y: rect.y + rect.h + CAP_AIR, w: capW, h: cap.h - CAP_AIR }, lines: cap.lines, text: '', style: capStyle, color: f.captionColor });
          }
        } else {
          const iw = x.fill.imgW ?? fr.w;
          const snapped = x.fill.snapX != null;
          const imgRect = { x: snapped ? fr.x + x.fill.snapX : fr.x + (fr.w - iw) / 2, y: fr.y, w: iw, h: x.fill.imgH };
          if (f.tint) items.push({ kind: 'block', figure: f.id, rect: imgRect, fill: f.tint });
          // a block of text set by the caller (a pull quote across columns):
          // its aspect is its set size, and it stands where a picture would
          if (f.textBlock) items.push({ kind: 'text', role: f.textBlock.role ?? 'quote', figure: f.id, rect: imgRect, lines: f.textBlock.lines, text: '', style: f.textBlock.style, align: f.textBlock.align, color: f.textBlock.color });
          else items.push({ kind: 'image', rect: imgRect, figure: f.id, href: f.href, seed: f.seed ?? f.id, duotone: f.duotone, fit: f.fit, focal: f.focal });
          if (f.overprint) items.push({ kind: 'block', figure: f.id, rect: imgRect, fill: f.overprint, blend: 'multiply' });
          if (f.border || (x.fill.small && !snapped && f.smallFrame !== false)) items.push({ kind: 'frame', figure: f.id, rect: imgRect, width: f.borderWidth ?? 0.5, color: f.borderColor ?? ink ?? '#111' });
          if (f.bracket) {
            const bw = f.bracketWidth ?? 0.75, bc = f.bracketColor ?? ink ?? '#111';
            items.push({ kind: 'rule', figure: f.id, rect: { x: imgRect.x, y: imgRect.y, w: imgRect.w, h: 0 }, width: bw, color: bc });
            items.push({ kind: 'rule', figure: f.id, rect: { x: imgRect.x, y: imgRect.y + imgRect.h, w: imgRect.w, h: 0 }, width: bw, color: bc });
          }
          if (f.caption && inMargin) {
            const ml = breakLines(f.caption, marginRect.w, capStyle).slice(0, 8);
            const mh = ml.length * capStyle.lineHeight;
            let y = fr.y;
            for (const [t, b] of marginTaken) if (y < b && t < y + mh) y = b + capStyle.lineHeight;
            const foot = g.typeArea.y + g.typeArea.h;
            if (y + mh > foot) y = Math.max(g.typeArea.y, foot - mh);
            marginTaken.push([y, y + mh]);
            items.push({ kind: 'text', role: 'caption', figure: f.id, dir, rect: { x: marginRect.x, y, w: marginRect.w, h: mh }, lines: ml, text: '', style: capStyle, color: f.captionColor });
          } else if (x.fill.cap?.lines) {
            items.push({ kind: 'text', role: 'caption', figure: f.id, dir,
              rect: { x: snapped ? imgRect.x : fr.x, y: imgRect.y + imgRect.h + CAP_AIR, w: snapped ? x.fill.capW : fr.w, h: x.fill.cap.h - CAP_AIR }, lines: x.fill.cap.lines, text: '', style: capStyle, color: f.captionColor });
          }
        }
        for (let ci = pc; ci < pc + w; ci++) for (let ri = pr; ri < pr + h; ri++) occupied.add(ci + ':' + ri);
        f.placed = { page: pageNo, c: pc, r: pr, w, h, aspectErr: 0, fit: 'width', rows: x.fill.layout ? x.fill.layout.rows.map((r) => r.items.length) : undefined };
        if (x.fill.small) f.placed.exception = x.fill.tall ? 'tall' : 'small';
        continue;
      }
      const fieldRect = g.field(pc, pr, w, h);   // the caption stays on the grid
      let rect = fieldRect;
      // Bleed: a picture that reaches the edge of the type area may be carried
      // off the edge of the paper. MB reserves this for plates that must be
      // "monumental" (p.39); it is the one licensed escape from the grid, and
      // it is granted only on the sides the picture already touches.
      if (f.bleed) {
        const sides = f.bleed === true ? ['left', 'right', 'top', 'bottom'] : [].concat(f.bleed);
        const ta = g.typeArea, pg = g.page;
        const r2 = { ...rect };
        if (sides.includes('left') && Math.abs(rect.x - ta.x) < 1) { r2.w += r2.x; r2.x = 0; }
        if (sides.includes('right') && Math.abs(rect.x + rect.w - (ta.x + ta.w)) < 1) r2.w = pg.w - r2.x;
        if (sides.includes('top') && Math.abs(rect.y - ta.y) < 1) { r2.h += r2.y; r2.y = 0; }
        if (sides.includes('bottom') && Math.abs(rect.y + rect.h - (ta.y + ta.h)) < 1) r2.h = pg.h - r2.y;
        // outer/inner resolve against the page's side (verso mirrors)
        if (sides.includes('outer')) {
          if (side === 'right' && Math.abs(rect.x + rect.w - (ta.x + ta.w)) < 1) r2.w = pg.w - r2.x;
          if (side === 'left' && Math.abs(rect.x - ta.x) < 1) { r2.w += r2.x; r2.x = 0; }
        }
        rect = r2;
      }
      // A picture is NEVER cropped to its fields. When the figure declares its
      // aspect and the chosen fields do not match it exactly, the picture keeps
      // its proportions inside them: full width hung from the top of the fields
      // when they run too tall, full height on the reading edge when they run
      // too wide. Cropping is opt-in (fit:'cover'), for photographs that can
      // afford it; a page reproduced as a plate cannot. Bleeds keep their crop:
      // reaching the paper's edge is the point.
      let imgRect = rect;
      if (f.aspect && f.fit !== 'cover' && !f.bleed && !f.chart && !f.quote) {
        const ideal = rect.w / f.aspect;
        if (ideal < rect.h - 0.25) imgRect = { ...rect, h: ideal };
        else if (ideal > rect.h + 0.25) {
          const w2 = rect.h * f.aspect;
          imgRect = { ...rect, w: w2, x: direction === 'rtl' ? rect.x + rect.w - w2 : rect.x };
        }
      }
      // Items carry their figure's id so callers never have to guess which
      // caption belongs to which picture (bleed moves the picture, not the caption).
      if (f.quote) {
        // A pull quote occupies grid fields exactly as a picture does — and
        // like a picture it must FILL its field, not sit in its corner. The
        // face is sized to the field: the largest size whose broken lines fit
        // the rect, then the block is centred on whole lines. (Without this,
        // the quote is set at the display size and broken at the field width,
        // which leaves three small lines in the top-left of a dead field.)
        const base = f.quoteStyle ?? styles.display ?? styles.body;
        const fit = fitTextToRect(f.quote, rect, base, quoteFit);
        items.push({
          kind: 'text', role: 'quote', figure: f.id,
          dir: direction === 'rtl' ? 'rtl' : undefined,
          rect: fit.rect, lines: fit.lines, text: '', style: fit.style,
          color: f.quoteColor,
        });
      } else {
        // The cut-out apparatus (MB p.98): a photograph without edges must be
        // tied into the grid. Three sanctioned devices, and one for dominance:
        //   tint      an area of colour UNDER the cut-out, sized to its fields
        //   border    a line border with the dimensions of the grid field
        //   bracket   rules marking the top and bottom limits of the field
        //   overprint an area of colour printed OVER the photograph, to make
        //             it stand out and look dominant
        if (f.tint) items.push({ kind: 'block', figure: f.id, rect, fill: f.tint });
        if (f.chart) {
          // a statistic takes fields like any picture (MB p.14); its bars are
          // whole text lines, so the data stands on the same lattice as the prose
          items.push({ kind: 'chart', figure: f.id, rect, data: f.chart.data, max: f.chart.max,
            line: styles.body.lineHeight, labelStyle: styles.caption ?? styles.body,
            barColor: f.chart.barColor, color: f.chart.color ?? ink ?? '#111', format: f.chart.format });
        } else {
        items.push({ kind: 'image', rect: imgRect, figure: f.id, href: f.href, seed: f.seed ?? f.id, duotone: f.duotone, fit: f.fit ?? (f.tint ? 'meet' : undefined) });
        }
        if (f.overprint) items.push({ kind: 'block', figure: f.id, rect: imgRect, fill: f.overprint, blend: 'multiply' });
        if (f.border) items.push({ kind: 'frame', figure: f.id, rect: imgRect, width: f.borderWidth ?? 0.75, color: f.borderColor ?? ink ?? '#111' });
        if (f.bracket) {
          const bw = f.bracketWidth ?? 0.75, bc = f.bracketColor ?? ink ?? '#111';
          items.push({ kind: 'rule', figure: f.id, rect: { x: imgRect.x, y: imgRect.y, w: imgRect.w, h: 0 }, width: bw, color: bc });
          items.push({ kind: 'rule', figure: f.id, rect: { x: imgRect.x, y: imgRect.y + imgRect.h, w: imgRect.w, h: 0 }, width: bw, color: bc });
        }
      }
      if (f.caption && inMargin) {
        // Beside the picture, in the margin column, top edges level. If another
        // caption already holds that band, this one drops below it by whole
        // lines — a caption never prints over a caption.
        let y = fieldRect.y;
        for (const [t, b] of marginTaken) {
          if (y < b && t < y + capH) y = b + capStyle.lineHeight;
        }
        const foot = g.typeArea.y + g.typeArea.h;
        if (y + capH > foot) y = Math.max(g.typeArea.y, foot - capH);
        marginTaken.push([y, y + capH]);
        items.push({
          kind: 'text', role: 'caption', figure: f.id,
          dir: direction === 'rtl' ? 'rtl' : undefined,
          rect: { x: marginRect.x, y, w: marginRect.w, h: capH },
          lines: capLines, text: '', style: capStyle, color: f.captionColor,
        });
      } else if (f.caption) {
        const band = g.rowGutter + trim * g.line;
        // when the picture kept its aspect and stands shorter than its fields,
        // the caption follows the picture's bottom edge, not the fields'
        const shrunk = imgRect.h < fieldRect.h - 0.5;
        const capY = shrunk ? imgRect.y + imgRect.h + CAP_AIR
                            : fieldRect.y + fieldRect.h + (band - capH) / 2;
        items.push({
          kind: 'text', role: 'caption', figure: f.id,
          dir: direction === 'rtl' ? 'rtl' : undefined,
          rect: { x: imgRect.x, y: capY, w: imgRect.w, h: capH },
          lines: capLines, text: '', style: capStyle,
          color: f.captionColor,
        });
        if (trim > 0) for (let ci = pc; ci < pc + w; ci++) {
          const key = ci + ':' + (pr + h);
          trimTop.set(key, Math.max(trimTop.get(key) ?? 0, trim));
        }
      }
      for (let ci = pc; ci < pc + w; ci++) for (let ri = pr; ri < pr + h; ri++) occupied.add(ci + ':' + ri);
      f.placed = { page: pageNo, c: pc, r: pr, w, h, aspectErr: x.aspectErr };
      if (x.exception) f.placed.exception = x.exception;
    }

    // Free field-rows per column → whole-line text segments, reading order
    // column by column (MB's own book flows its columns this way). A segment
    // whose first row carries a caption band starts below it, whole lines.
    const span = colStep;
    let segments = [];
    const starts = [];
    for (let c = colOffset; c + span <= colLimit; c += span) starts.push(c);
    if (direction === 'rtl') starts.reverse();   // the first column is the rightmost
    for (const c of starts) {
      let runStart = null;
      for (let r = 0; r <= R; r++) {
        // a text column of `span` grid columns is free only where ALL of its
        // grid columns are free at that row
        let free = r < R;
        for (let ci = c; ci < c + span && free; ci++) if (occupied.has(ci + ':' + r)) free = false;
        if (free && runStart === null) runStart = r;
        if (!free && runStart !== null) {
          const seg = g.field(c, runStart, span, r - runStart);
          let t = 0;
          for (let ci = c; ci < c + span; ci++) t = Math.max(t, trimTop.get(ci + ':' + runStart) ?? 0);
          if (t > 0) { seg.y += t * g.line; seg.h -= t * g.line; }
          // A strip too shallow to hold `minSegmentLines` lines is not a text
          // column; it is a sliver. Leave it as white space rather than strand
          // a line in it (MB p.69: the empty space is an element of design).
          if (Math.floor(seg.h / styles.body.lineHeight + 1e-6) >= minSegmentLines) segments.push(seg);
          runStart = null;
        }
      }
    }

    if (figureFit === 'width') {
      // whole-line runs between the real extents of the pictures: text flows up
      // into the lines a picture leaves free, and every column under a spanning
      // picture starts on the same line
      const minLines = Math.max(minSegmentLines, minTextRun || 0);
      const order = direction === 'rtl' ? [...startCols].reverse() : startCols;
      const runs = runsOf([...baseBlocks, ...figBlocks]);
      segments = [];
      for (const c of order) for (const run of runs.filter((u) => u.c === c)) {
        const f0 = g.field(c, 0, span, 1);
        const seg = { x: f0.x, y: run.y, w: f0.w, h: run.h };
        if (Math.floor(seg.h / styles.body.lineHeight + 1e-6) >= minLines) segments.push(seg);
      }
      // the reading index of a box's text column
      const col = (seg) => order.findIndex((c) => Math.abs(g.field(c, 0, span, 1).x - seg.x) < 0.5);
      if (bandOrder && order.length > 1) {
        const lo = Math.min(...order), hi = Math.max(...order) + span;
        const cuts = chosen.placed.filter((x) => x.c <= lo && x.c + x.w >= hi).map((x) => g.field(x.c, x.r, x.w, x.h).y);
        if (cuts.length) {
          const band = (seg) => cuts.filter((y) => y < seg.y + 0.25).length;
          segments.sort((a, b) => band(a) - band(b) || col(a) - col(b) || a.y - b.y);
        }
      }
      // a box with another box below it in the same column is interrupted
      // by a picture: it ends at a sentence's end (cleanBreaks)
      // (in band order: the last box above a band, whose text goes on under
      // the picture in the first column)
      if (cleanBreaks) segments.forEach((s, k) => {
        const n = segments[k + 1];
        if (n && ((Math.abs(n.x - s.x) < 0.5 && n.y > s.y) || (bandOrder && col(n) < col(s) && n.y > s.y + s.h - 0.5))) s.cleanEnd = true;
      });
    }

    // Flow the story through this page's segments.
    let consumedParas = [];
    if (paraMode) {
      if (paraQueue.length) {
        const flowOpts = { mode: bodyAlign === 'justify' ? 'justify' : 'left', minLines: 2, styles, device: paragraphDevice, indentWidth, clean: cleanBreaks };
        // FOOTNOTES: the notes of every paragraph that ENDS on this page are
        // set at the foot of the page's last text column, above a short
        // hairline, in styles.note (else the caption role). The column is
        // shortened by whole body lines to make room, which can push a noted
        // paragraph to the next page and change which notes belong here, so:
        // probe-flow, gather notes, reserve, and repeat until stable.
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
            if (!pageNotes.length) { reserved = 0; noteItems = []; break; }
            const noteLines = pageNotes.flatMap((nn) => breakLines(toSup(nn.n) + ' ' + nn.text, last.w, noteStyle));
            const need = 1 + Math.ceil((noteLines.length * noteStyle.lineHeight) / bodyLH);
            const roomLines = Math.floor(last.h / bodyLH + 1e-6);
            if (need > roomLines - minSegmentLines) {
              throw new Error('Footnotes on page ' + pageNo + ' need ' + need + ' body lines and the last column holds ' +
                roomLines + '. Shorten the notes or deepen the column: the library sets a note at the foot of the column its reference stands in, whole, and does not split notes across pages.');
            }
            const top = last.y + last.h - need * bodyLH;
            noteItems = [
              { kind: 'rule', rect: { x: direction === 'rtl' ? last.x + last.w * 0.75 : last.x, y: top + bodyLH * 0.5, w: last.w * 0.25, h: 0 }, width: 0.5, color: ink ?? '#111' },
              { kind: 'text', role: 'note', rect: { x: last.x, y: top + bodyLH, w: last.w, h: noteLines.length * noteStyle.lineHeight },
                lines: noteLines, text: '', style: noteStyle, dir: direction === 'rtl' ? 'rtl' : undefined },
            ];
            if (need === reserved) break;
            reserved = need;
          }
          flowSegments = reserveFrom(reserved);
        }
        // An initial letter belongs to the paragraph that starts a segment; if
        // pagination pushes that paragraph, the initial travels with it.
        const flow = flowParagraphs(paraQueue, flowSegments, styles.body, flowOpts);
        items.push(...noteItems);
        consumedParas = paraQueue.slice(0, paraQueue.length - flow.overflowParagraphs.length);
        flow.boxes.forEach((b, bi) => {
          if (!b.lines.length) return;
          // A box may hold lines in several styles (titled paragraphs, MB
          // pp.46-47). Split it into runs of one style each, so a renderer
          // still sees what it always saw: one rect, one style, some lines.
          items.push(...boxRuns(b, styles, bodyAlign, ink, { justify, titleRule, direction }));
          // The flow engine says exactly where each initial landed. `slot` is
          // its vertical offset in body lines (a title above it may be taller
          // than its line count).
          for (const ini of flow.initials.filter((x) => x.box === bi)) {
            items.push({
              kind: 'text', role: 'initial', text: ini.letter, style: ini.initial.style,
              rect: {
                x: b.rect.x,
                y: b.rect.y + (ini.slot ?? ini.line) * styles.body.lineHeight + (ini.initial.offsetY ?? 0),
                w: ini.initial.width,
                h: ini.initial.lines * styles.body.lineHeight + (ini.initial.offsetY ?? 0),
              },
              color: ini.initial.color,
            });
          }
        });
        // Side items (hanging heads, notes, pull quotes) in the margin column,
        // their first line level with the first line of their paragraph. Two
        // never overprint: a later one drops below the one above it by a line;
        // one that would run past the foot is lifted, and if it still meets
        // another it is reported (report.sideClashes).
        if (marginRect && flow.sides?.length) {
          const lh = styles.body.lineHeight;
          const foot = g.typeArea.y + g.typeArea.h;
          const taken = marginTaken;
          // notes read in number order down the column: a note never stands
          // above an earlier one, even when its paragraph is in the second
          // text column and higher on the page
          let noteFloor = -Infinity;
          const pageNotes = []; // [item, index in taken] of the notes set so far
          const nearX = g.field(colOffset > 0 ? colOffset : colLimit - colStep, 0, colStep, 1).x;
          for (const sd of flow.sides) {
            const b = flow.boxes[sd.box];
            if (Math.abs(b.rect.x - nearX) > 1) for (const it of sd.side) if (it.key) sideFar.push({ page: pageNo, key: it.key, role: it.role });
            let y = b.rect.y + sd.slot * lh;
            const level = y;
            for (const [k, it] of sd.side.entries()) {
              const st = it.style ?? styles[it.role] ?? styles.head ?? styles.body;
              const ls = breakLines(it.text, marginRect.w, st, it.hyphenate === false ? { hyphenate: false } : undefined);
              const h = ls.length * st.lineHeight;
              if (it.role === 'note' && y < noteFloor) y = noteFloor;
              let moved = true;
              while (moved) {
                moved = false;
                for (const [t, bt] of taken) if (y < bt && t < y + h) { y = bt + lh; moved = true; }
              }
              // a note with no room under the note before it stands at the
              // foot, and the notes above are lifted to keep the order
              if (it.role === 'note' && y + h > foot + 0.25) {
                // at the foot, or above whatever else stands there (a head)
                const noteAt = new Set(pageNotes.map(([, ti]) => ti));
                y = foot - h;
                for (let moved = true; moved;) {
                  moved = false;
                  for (const [j, [t, bt]] of taken.entries()) {
                    if (noteAt.has(j)) continue;
                    if (y < bt - 0.25 && t < y + h - 0.25) { y = t - lh - h; moved = true; }
                  }
                }
                y = Math.max(g.typeArea.y, y);
                let bottom = y - lh;
                const lifted = new Set();
                for (let q = pageNotes.length - 1; q >= 0; q--) {
                  const [pn, ti] = pageNotes[q];
                  if (pn.rect.y + pn.rect.h <= bottom + 0.25) break;
                  // above anything else already in the margin (a head, a quote)
                  let ny = bottom - pn.rect.h;
                  for (let moved = true; moved;) {
                    moved = false;
                    for (const [j, [t, bt]] of taken.entries()) {
                      if (j === ti || lifted.has(j)) continue;
                      if (ny < bt - 0.25 && t < ny + pn.rect.h - 0.25) { ny = t - lh - pn.rect.h; moved = true; }
                    }
                  }
                  if (ny < g.typeArea.y - 0.25) sideClashes.push({ page: pageNo, key: undefined, role: 'note', text: pn.lines.join(' ').slice(0, 60) });
                  pn.rect.y = Math.max(g.typeArea.y, ny);
                  taken[ti] = [pn.rect.y, pn.rect.y + pn.rect.h];
                  lifted.add(ti);
                  bottom = pn.rect.y - lh;
                }
              }
              if (y + h > foot + 0.25) y = Math.max(g.typeArea.y, foot - h);
              // the first item beside a line belongs level with it; one that
              // had to move is reported (the caller may set it otherwise)
              if (k === 0 && Math.abs(y - level) > 0.5) sideMoved.push({ page: pageNo, key: it.key, role: it.role, by: y - level });
              if (taken.some(([t, bt]) => y < bt - 0.25 && t < y + h - 0.25)) sideClashes.push({ page: pageNo, key: it.key, role: it.role, text: it.text.slice(0, 60) });
              taken.push([y, y + h]);
              if (it.role === 'note') noteFloor = y + h + lh;
              const sideItem = { kind: 'text', role: it.role, side: true, rect: { x: marginRect.x, y, w: marginRect.w, h },
                lines: ls, text: '', style: st, align: it.align ?? 'left', color: it.color,
                dir: direction === 'rtl' ? 'rtl' : undefined };
              items.push(sideItem);
              if (it.role === 'note') pageNotes.push([sideItem, taken.length - 1]);
              y += h + lh;
            }
          }
        }
        paraQueue = flow.overflowParagraphs;
        const sectionWords = sections[si].map((p) => p.text ?? '').join(' ').split(/\s+/).filter(Boolean).length;
        cursor = sectionBase[si] + (sectionWords - flow.overflowWords);
      }
      // this section is set; the next one opens its own leaf
      if (!paraQueue.length && si < sections.length - 1) {
        si++;
        paraQueue = sections[si].slice();
      }
    } else {
      const remaining = words.slice(cursor).join(' ');
      if (remaining) {
        const flow = flowText(remaining, segments, styles.body);
        for (const b of flow.boxes) {
          if (!b.lines.length) continue;
          const it = { kind: 'text', rect: b.rect, lines: b.lines, text: '', style: styles.body, align: bodyAlign };
          if (bodyAlign === 'justify') it.justify = justify;
          if (direction === 'rtl') it.dir = 'rtl';
          items.push(it);
        }
        cursor = words.length - flow.overflowWords;
      }
    }

    // Contents and running heads live off the same fact: which chapters and
    // heads were set on this page. A page that opens a chapter carries no
    // running head (the chapter IS the head there), and neither does page one.
    for (const q of consumedParas) {
      if (q.role === 'chapter' || q.role === 'head') contentsAcc.push({ title: q.text, role: q.role, page: pageNo });
    }
    const chapterOpened = consumedParas.some((q) => q.role === 'chapter');
    if (runningHead && !chapterOpened && pages.length > 0) {
      const rhStyle = styles.runningHead ?? styles.caption ?? styles.body;
      const txt = typeof runningHead === 'function' ? runningHead({ pageNo, side, chapter: chapterCur })
        : runningHead === true ? (chapterCur ?? '') : String(runningHead);
      if (txt) {
        const ta = g.typeArea;
        const wRH = measure(txt, rhStyle);
        const xRH = direction === 'rtl'
          ? (side === 'left' ? ta.x + Math.min(wRH, ta.w) : ta.x + ta.w)
          : (side === 'left' ? ta.x : ta.x + ta.w - wRH);
        items.push({ kind: 'text', role: 'runningHead', lines: [txt], text: '', style: rhStyle,
          rect: { x: xRH, y: Math.max(6, ta.y - 2 * g.line), w: Math.min(wRH + 2, ta.w), h: g.line },
          dir: direction === 'rtl' ? 'rtl' : undefined });
      }
    }
    for (const q of consumedParas) if (q.role === 'chapter') chapterCur = q.text;

    if (folio) items.push(folioItem(g, pageNo, { placement: folio.placement ?? 'second-column', style: styles.body, side }));
    if (ink) for (const it of items) if (it.kind === 'text' && !it.color) it.color = ink;
    pages.push({ number: pageNo, grid: g, items, side });

    // Safety: a page that consumed nothing and placed nothing would loop forever.
    if (!textLeft() && !pending.length && !pinned.length && figPtr >= figs.length) break;
  }

  const report = {
    sideClashes,
    sideMoved,
    sideFar,
    captionsCut,
    fits: !textLeft() && figs.every((f) => f.placed),
    leftoverWords: words.length - cursor,
    contents: contentsAcc,
    figures: figs.map((f) => {
      if (!f.placed) return { id: f.id, placed: false };
      // which page did the anchor actually land on?
      const anchorPage = pageOfWord(f.wordIdx, pages, words, styles);
      return {
        id: f.id, placed: true, page: f.placed.page,
        anchorPage, drift: anchorPage == null ? null : f.placed.page - anchorPage,
        // the 'width' model: how it stood ('width'), any exception ('tall',
        // 'small'), and a gallery's pictures per row
        ...(f.placed.fit ? { fit: f.placed.fit } : {}),
        ...(f.placed.exception ? { exception: f.placed.exception } : {}),
        ...(f.placed.rows ? { rows: f.placed.rows } : {}),
      };
    }),
  };
  return { pages, report };
}

// Seeded softmax sampling WITHOUT replacement: pick k of the scored
// candidates, preferring low cost, but never excluding the rest outright.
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
    pool.splice(i, 1); weights.splice(i, 1);
  }
  return out;
}

// Balance advisories, from the book:
//  - "The pictures must dominate the unprinted white space in such a way as to
//     activate it optically. Otherwise the page would look tedious and dull."
//    (MB p.70) → a big picture that hugs an edge anchors better than one adrift
//    in the middle of the page.
//  - The type area floats high; a mass set low "looks as though it is going to
//    fall out of the page" (MB p.51) → penalise weight in the bottom band.
// Lower is better. Returns roughly 0..1.
function balancePenalty({ c, r, w, h }, C, R) {
  const cy = (r + h / 2) / R;           // 0 top … 1 bottom
  const low = Math.max(0, cy - 0.55) * 1.6;   // sinking mass
  const bigness = (w * h) / (C * R);
  // a large figure prefers to sit against an edge (left, right, or top)
  const touchesEdge = c === 0 || c + w === C || r === 0;
  const adrift = bigness > 0.2 && !touchesEdge ? 0.5 : 0;
  return low + adrift;
}

// Split one flowed box into items of a single style each. Consecutive lines
// sharing a role become one item whose rect covers their slots; the body's
// alignment applies only to body runs (a title is never justified, MB p.80 by
// extension: it is a last line by nature). ruleAfter marks become hairline
// items in the blank line below the title (placement example 8, MB p.47).
function boxRuns(b, styles, bodyAlign, ink, opts = {}) {
  const lh = styles.body.lineHeight;
  const out = [];
  let i = 0, slotOff = 0;
  while (i < b.lines.length) {
    const role = b.roles?.[i];
    let j = i, runSlots = 0;
    while (j < b.lines.length && (b.roles?.[j]) === role) { runSlots += b.slots?.[j] ?? 1; j++; }
    const st = role ? styles[role] : styles.body;
    const rect = { x: b.rect.x, y: b.rect.y + slotOff * lh, w: b.rect.w, h: runSlots * lh };
    const item = {
      kind: 'text', rect, lines: b.lines.slice(i, j), text: '', style: st,
      align: role ? 'left' : bodyAlign,
      indents: b.indents.slice(i, j), flush: b.flush.slice(i, j),
    };
    if (opts.justify && item.align === 'justify') item.justify = opts.justify;
    if (opts.direction === 'rtl') item.dir = 'rtl';
    if (role) {
      item.role = role;
      if (styles[role]?.color) item.color = styles[role].color;
      // a role may choose its own setting — the centred axis is one of the
      // book's own six settings of text (MB p.79)
      if (styles[role]?.align) item.align = styles[role].align;
    }
    out.push(item);
    // a hairline under a titled line, drawn in the gap below it
    let lineOff = slotOff;
    for (let q = i; q < j; q++) {
      lineOff += b.slots?.[q] ?? 1;
      if (b.ruleAfter?.[q]) {
        // the title's slot group ends at lineOff; the rule sits a little way
        // into the empty line beneath it, clear of the descenders
        const tr = opts.titleRule ?? {};
        out.push({ kind: 'rule', rect: { x: b.rect.x, y: b.rect.y + lineOff * lh + lh * (tr.offset ?? 0.35), w: b.rect.w, h: 0 },
                   width: tr.width ?? 0.75, color: ink ?? '#111' });
      }
    }
    slotOff += runSlots; i = j;
  }
  return out;
}

// Size display text to a field: the largest face whose broken lines fit the
// rect, walked down from a ceiling. The ceiling is TYPE-sized, not field-sized:
// a pull quote is about twice its display style, the way an editor would mark
// it up, and never simply "as big as the hole" — a two-column field on a big
// grid would otherwise inflate a short quote into a poster. Its leading is set
// snug (28% of the face), NOT inherited from the display style, whose leading
// is huge by design because it must fill out the baseline module. The block is
// then centred in the field — a quote is display matter, like a picture, and a
// picture is not asked to sit on the body's baselines.
function fitTextToRect(text, rect, base, fit = {}) {
  const ceiling = Math.min(Math.floor(rect.h / 3), Math.round(base.size * (fit.ceiling ?? 2.2)));
  for (let size = Math.max(base.size, ceiling); size >= 8; size--) {
    const st = makeStyle(size, Math.max(2, Math.round(size * (fit.leading ?? 0.28))),
      { font: base.font, weight: base.weight, italic: base.italic });
    const lines = breakLines(text, rect.w, st);
    const h = lines.length * st.lineHeight;
    const widest = Math.max(...lines.map((l) => l.length));
    if (h <= rect.h && widest > 0) {
      const y = rect.y + Math.max(0, (rect.h - h) / 2);
      return { style: st, lines, rect: { x: rect.x, y, w: rect.w, h } };
    }
  }
  const st = makeStyle(8, 2, { font: base.font, weight: base.weight, italic: base.italic });
  return { style: st, lines: breakLines(text, rect.w, st), rect };
}

function estimateWordsPerLine(columnWidth, st) {
  // ~5.5 chars + space at the style's average glyph width
  const avgGlyph = 0.5 * st.size;
  return Math.max(1, columnWidth / (6.5 * avgGlyph));
}

function pageOfWord(wordIdx, pages, words, styles) {
  // Recount how many words each page's text items actually carry.
  let count = 0;
  for (const p of pages) {
    for (const it of p.items) {
      if (it.kind === 'text' && it.lines) count += it.lines.join(' ').split(/\s+/).filter(Boolean).length;
    }
    if (wordIdx < count) return p.number;
  }
  return pages.length ? pages[pages.length - 1].number : null;
}
