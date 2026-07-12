// Placement helpers encoding the book's placement rules as ready-made items.

import { measure } from './type.js';

// Folio (page number) placement, MB pp.42-44 + p.68:
// - below the type area, offset a whole number of empty lines
// - lateral options: 'left' (under col 1), 'second-column' (p.68: "below and
//   at the beginning of the 2nd column of type with 2 lines of leading"),
//   'outer' (dynamic), 'center' (static)
// Folio size = body size (p.44). Returns a renderPage text item.
export function folio(g, pageNumber, { placement = 'second-column', lines = 2, style: st, side = 'right' } = {}) {
  if (!st) throw new Error('folio needs the body style (folio size = body size, MB p.44)');
  const ta = g.typeArea;
  const y = ta.y + ta.h + (lines - 1) * (g.line ?? st.lineHeight);
  // The box is the number, not a generous slot: a 60pt box hung on the fore
  // edge hangs 50pt off the page. Since the box is exactly the numeral's
  // measure we also hand the renderers the line, so nothing re-breaks it.
  const numW = measure(String(pageNumber), st);
  const rect = { y, w: numW, h: st.lineHeight };
  if (placement === 'second-column') rect.x = g.columns[Math.min(1, g.columns.length - 1)].x;
  else if (placement === 'left') rect.x = ta.x;
  else if (placement === 'outer') {
    // the OUTER edge mirrors: fore edge is right on a recto, left on a verso
    rect.x = side === 'left' ? ta.x : ta.x + ta.w - numW;
  }
  else if (placement === 'center') rect.x = ta.x + ta.w / 2 - numW / 2;
  else throw new Error(`folio: unknown placement '${placement}'`);
  return { kind: 'text', role: 'folio', rect, text: String(pageNumber), lines: [String(pageNumber)], style: st };
}

// Caption below a picture (the empty-line gutter carries captions, MB pp.63,
// 65). Default gives one caption-line of air between picture and text — pass
// gapLines: 0 for the strict in-gutter setting where the caption's first line
// slot begins at the picture edge.
export function captionBelow(imageRect, text, st, { lines = 2, gapLines = 1 } = {}) {
  const lh = st.lineHeight;
  return {
    kind: 'text',
    rect: {
      x: imageRect.x,
      y: imageRect.y + imageRect.h + gapLines * lh,
      w: imageRect.w,
      h: lines * lh,
    },
    text, style: st, anchor: 'top',
  };
}

// How many caption lines fit in this grid's row gutter (MB p.63: grids are
// constructed with 1, 3, ... caption lines living IN the gutter). Returns the
// count with at least `airPt` of air remaining.
export function captionFit(g, st, airPt = 4) {
  if (!g.rowGutter) return 0;
  return Math.max(0, Math.floor((g.rowGutter - airPt) / st.lineHeight));
}

// Caption living IN the row gutter (MB p.65: "between the grid fields there
// is always 1 line of leading which is left as empty space or used for
// captions"). Vertically centred in the gutter so the air splits evenly.
// Throws if the gutter was not constructed to hold it — that is a grid
// construction problem, not a nudging problem (p.63).
export function gutterCaption(g, imageRect, text, st) {
  const bottom = imageRect.y + imageRect.h;
  if (bottom >= g.typeArea.y + g.typeArea.h - 1e-6) {
    throw new Error('No row gutter below the last field row — place the picture clear of the bottom row or caption it elsewhere');
  }
  const lines = captionFit(g, st);
  if (lines < 1) {
    throw new Error(
      `Row gutter (${g.rowGutter}pt) has no room for a ${st.lineHeight}pt caption line — ` +
      `construct the grid with caption lines in the gutter (MB p.63)`
    );
  }
  const used = lines * st.lineHeight;
  return {
    kind: 'text',
    rect: {
      x: imageRect.x,
      y: imageRect.y + imageRect.h + (g.rowGutter - used) / 2,
      w: imageRect.w,
      h: used,
    },
    text, style: st, anchor: 'top',
  };
}

// Picture + caption as ONE unit. The caption may exceed the gutter; the
// figure's consumed extent is snapped UP to whole body lines so content
// placed below `figure.rect` starts on a baseline (no half lines, MB p.134),
// with `clearLines` empty body lines of separation (p.110: two empty lines
// between picture and text).
export function figure(imageRect, caption, st, {
  captionLines = 2, gapLines = 1, bodyLine = null, clearLines = 1, image = {},
} = {}) {
  const capItem = captionBelow(imageRect, caption, st, { lines: captionLines, gapLines });
  const rawH = (capItem.rect.y + capItem.rect.h) - imageRect.y;
  const line = bodyLine ?? st.lineHeight;
  const snappedH = Math.ceil(rawH / line) * line;
  return {
    items: [
      { rect: imageRect, kind: 'image', ...image },
      capItem,
    ],
    // The extent everything below must clear (includes the empty-line gap).
    rect: { x: imageRect.x, y: imageRect.y, w: imageRect.w, h: snappedH + clearLines * line },
  };
}

// Subtitle register rule (MB p.106): same size as text, one empty line before
// and after — returns the rect the subtitle occupies given a field-column x
// position and the line index it starts at.
export function subtitleSlot(g, column, lineIndex, { lines = 1 } = {}) {
  const lh = g.line;
  if (!lh) throw new Error('subtitleSlot needs a grid with a line');
  const col = g.columns[column];
  return { x: col.x, y: g.typeArea.y + lineIndex * lh, w: col.w, h: lines * lh };
}

// A contents leaf from report.contents: titles on the left of a column, page
// numbers flush at its right edge, chapters at full strength and heads
// indented one em beneath their chapter. Fills the first text column and
// continues into further columns as the list demands. Returns renderPage
// items for a hand-built leaf:
//
//   const { report } = composeDocument({ ... });
//   pages.unshift({ grid: g, items: contentsLeaf(g, report.contents, { styles }) });
export function contentsLeaf(g, entries, {
  styles, title = 'CONTENTS', roles = ['chapter', 'head'], ink = '#111', accent = '#c8102e',
  leading = 2, span = null,
} = {}) {
  if (!styles?.body) throw new Error('contentsLeaf needs styles (body, and display/chapter for the title)');
  const st = styles.body, lh = g.line ?? st.lineHeight;
  const titleStyle = styles.display ?? styles.chapter ?? st;
  const ta = g.typeArea;
  const cols = span ?? Math.max(1, Math.round(g.columns.length / 2));
  const colW = g.field(0, 0, cols, 1).w;
  const items = [
    { kind: 'text', rect: { x: ta.x, y: ta.y, w: ta.w, h: titleStyle.lineHeight }, text: title, style: titleStyle, color: ink },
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
    const indent = e.role === 'head' ? st.size : 0;
    const num = String(e.page);
    const numW = measure(num, st);
    items.push(
      { kind: 'text', rect: { x: x0 + indent, y, w: colW - indent - numW - 8, h: lh },
        lines: [e.title], text: '', style: st, color: ink },
      { kind: 'text', rect: { x: x0 + colW - numW, y, w: numW, h: lh },
        lines: [num], text: '', style: st, color: accent },
    );
  });
  return items;
}
