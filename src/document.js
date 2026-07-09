// The document layer — what a generative artist actually wants to call:
// one long story, figures anchored to points in the text ("see Fig. 3"),
// a grid, a type system, a seed — and PAGES come back. No hand-drawn boxes,
// no overflow babysitting. The classic pagination problem (TeX floats,
// InDesign autoflow) solved on the Swiss grid: text flows column by column
// through whole-line segments; figures take legal field spans as close to
// their anchor as the page allows; drift is reported, never hidden.

import { flowText, flowParagraphs } from './flow.js';
import { breakLines } from './type.js';
import { folio as folioItem } from './helpers.js';
import { Rand } from './random.js';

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
export function composeDocument({
  grid, styles, story, title = null, titleRows = 2, figures = [],
  seed = 'doc', folio = { start: 1 }, maxPages = 50, ink = null,
  // Text may run in columns WIDER than one grid column — the book's own page
  // sets 2 text columns across a 4-column grid (MB p.87). textSpan is how
  // many grid columns one text column occupies.
  textSpan = 1,
} = {}) {
  // `story` may be a string (one continuous flow) or an array of paragraphs
  // ({ text, keepWithNext } | string) — the latter gets paragraph spacing,
  // widow/orphan control, and headings kept with their text.
  const paraMode = Array.isArray(story);
  if (!grid || !styles?.body || (!paraMode && typeof story !== 'string')) {
    throw new Error('composeDocument needs grid, styles.body, and a story (string or paragraph array)');
  }
  // Bound work alternates: odd page numbers are rectos (right-hand), even are
  // versos — margins mirror so the narrow inner margin stays at the spine
  // (MB p.51). A grid function receives ({ pageNo, side }).
  const makeGrid = typeof grid === 'function'
    ? (pageNo, side) => grid({ pageNo, side })
    : () => grid;

  const paras = paraMode ? story.map((p) => (typeof p === 'string' ? { text: p } : { ...p })) : null;
  const plainStory = paraMode ? paras.map((p) => p.text).join(' ') : story;
  const words = plainStory.split(/\s+/).filter(Boolean);
  let paraQueue = paras ? paras.slice() : null;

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

  const pages = [];
  let cursor = 0;         // words consumed
  let pending = [];       // figures waiting for a slot
  let figPtr = 0;

  const textLeft = () => (paraMode ? paraQueue.length > 0 : cursor < words.length);
  while ((textLeft() || figPtr < figs.length || pending.length) && pages.length < maxPages) {
    const pageNo = (folio ? folio.start : 1) + pages.length;
    const side = pageNo % 2 === 1 ? 'right' : 'left';
    const g = makeGrid(pageNo, side);
    const C = g.columns.length, R = g.rows.length;
    const rand = new Rand(`doc:${seed}:page:${pageNo}`);
    const occupied = new Set(); // "c:r"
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
    while (figPtr < figs.length && figs[figPtr].wordIdx < cursor + capacity) due.push(figs[figPtr++]);

    // Place due figures on legal field spans, nearest their anchor's column.
    // trimTop: caption bands may eat whole lines from the top of the row
    // below a captioned figure — "the vertical distance between pictures will
    // be 1, 2, 3 or more empty lines" depending on the captions (MB p.64).
    const trimTop = new Map(); // "c:r" → lines shaved off that cell's top
    const CAP_AIR = 6;         // minimum breathing room around a caption, pt
    const capStyle = styles.caption ?? styles.body;

    for (const f of due) {
      const anchorCol = Math.min(C - 1, Math.floor(((f.wordIdx - cursor) / capacity) * C));

      // A figure may offer several legal sizes (a graded vocabulary, MB p.11).
      // With `aspect` set, sizes whose RECT ratio comes nearest the source
      // image's ratio are preferred — a preference, never a guarantee, since
      // fields cannot be stretched (MB p.11: pictures take whole fields).
      const sizeList = (f.sizes ?? [{ cols: f.cols ?? 1, rows: f.rows ?? 1 }])
        .map((s) => ({ w: Math.min(s.cols, C), h: Math.min(s.rows, R) }));

      const candidates = [];
      for (const { w, h } of sizeList) {
        // Caption geometry depends on the figure's width (MB p.64).
        let capLines = null, capH = 0, trim = 0;
        if (f.caption) {
          capLines = breakLines(f.caption, g.field(0, 0, w, 1).w, capStyle).slice(0, 3);
          capH = capLines.length * capStyle.lineHeight;
          trim = Math.ceil(Math.max(0, capH + CAP_AIR - g.rowGutter) / g.line);
        }
        const probe = g.field(0, 0, w, h);
        const aspectErr = f.aspect ? Math.abs(Math.log((probe.w / probe.h) / f.aspect)) : 0;

        for (let c = 0; c + w <= C; c++) for (let r = 0; r + h <= R; r++) {
          if (r + h === R && f.caption) continue; // caption needs a gutter below (MB p.63)
          let free = true;
          for (let ci = c; ci < c + w && free; ci++) {
            for (let ri = r; ri < r + h && free; ri++) {
              if (occupied.has(ci + ':' + ri)) free = false;
              if (ri === r && trimTop.has(ci + ':' + ri)) free = false;
            }
            if (free && trim > 0 && occupied.has(ci + ':' + (r + h))) free = false;
          }
          if (free) candidates.push({ c, r, w, h, capLines, capH, trim, aspectErr, d: Math.abs(c - anchorCol) });
        }
      }
      if (!candidates.length) { pending.push(f); continue; } // drifts to next page

      // Rank: near the anchor first (the reader's need), then true to the
      // image's own proportion, then the page's balance (MB pp.51, 70, 82).
      const aw = f.aspectWeight ?? 1;
      const score = (x) => x.d + aw * x.aspectErr * 2 + 0.5 * balancePenalty(x, C, R);
      candidates.sort((a, b) => score(a) - score(b) || a.r - b.r || a.c - b.c);
      const top = score(candidates[0]);
      const best = candidates.filter((x) => Math.abs(score(x) - top) < 1e-9);
      const pick = best[rand.int(0, best.length - 1)];

      const { c: pc, r: pr, w, h, capLines, capH, trim } = pick;
      const rect = g.field(pc, pr, w, h);
      items.push({ kind: 'image', rect, href: f.href, seed: f.seed ?? f.id });
      if (f.caption) {
        const band = g.rowGutter + trim * g.line;
        items.push({
          kind: 'text',
          rect: { x: rect.x, y: rect.y + rect.h + (band - capH) / 2, w: rect.w, h: capH },
          lines: capLines, text: '', style: capStyle,
        });
        if (trim > 0) {
          for (let ci = pc; ci < pc + w; ci++) {
            const key = ci + ':' + (pr + h);
            trimTop.set(key, Math.max(trimTop.get(key) ?? 0, trim));
          }
        }
      }
      for (let ci = pc; ci < pc + w; ci++) for (let ri = pr; ri < pr + h; ri++) occupied.add(ci + ':' + ri);
      f.placed = { page: pageNo, c: pc, r: pr, w, h, aspectErr: pick.aspectErr };
    }

    // Free field-rows per column → whole-line text segments, reading order
    // column by column (MB's own book flows its columns this way). A segment
    // whose first row carries a caption band starts below it, whole lines.
    const span = Math.max(1, Math.min(textSpan, C));
    const segments = [];
    for (let c = 0; c + span <= C; c += span) {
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
          if (seg.h > 0) segments.push(seg);
          runStart = null;
        }
      }
    }

    // Flow the story through this page's segments.
    if (paraMode) {
      if (paraQueue.length) {
        const flow = flowParagraphs(paraQueue, segments, styles.body);
        for (const b of flow.boxes) {
          if (b.lines.length) items.push({ kind: 'text', rect: b.rect, lines: b.lines, text: '', style: styles.body });
        }
        paraQueue = flow.overflowParagraphs;
        cursor = words.length - flow.overflowWords;
      }
    } else {
      const remaining = words.slice(cursor).join(' ');
      if (remaining) {
        const flow = flowText(remaining, segments, styles.body);
        for (const b of flow.boxes) {
          if (b.lines.length) items.push({ kind: 'text', rect: b.rect, lines: b.lines, text: '', style: styles.body });
        }
        cursor = words.length - flow.overflowWords;
      }
    }

    if (folio) items.push(folioItem(g, pageNo, { placement: folio.placement ?? 'second-column', style: styles.body, side }));
    if (ink) for (const it of items) if (it.kind === 'text' && !it.color) it.color = ink;
    pages.push({ number: pageNo, grid: g, items, side });

    // Safety: a page that consumed nothing and placed nothing would loop forever.
    if (!textLeft() && !pending.length && figPtr >= figs.length) break;
  }

  const report = {
    fits: !textLeft() && figs.every((f) => f.placed),
    leftoverWords: words.length - cursor,
    figures: figs.map((f) => {
      if (!f.placed) return { id: f.id, placed: false };
      // which page did the anchor actually land on?
      const anchorPage = pageOfWord(f.wordIdx, pages, words, styles);
      return {
        id: f.id, placed: true, page: f.placed.page,
        anchorPage, drift: anchorPage == null ? null : f.placed.page - anchorPage,
      };
    }),
  };
  return { pages, report };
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
