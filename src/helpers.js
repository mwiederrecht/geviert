// Placement helpers encoding the book's placement rules as ready-made items.

import { measure } from './type.js';

// Folio (page number) placement, MB pp.42-44 + p.68:
// - below the type area, offset a whole number of empty lines
// - lateral options: 'left' (under col 1), 'second-column' (p.68: "below and
//   at the beginning of the 2nd column of type with 2 lines of leading"),
//   'outer' (dynamic), 'center' (static)
// Folio size = body size (p.44). Returns a renderPage text item.
export function folio(g, pageNumber, { placement = 'second-column', lines = 2, style: st } = {}) {
  if (!st) throw new Error('folio needs the body style (folio size = body size, MB p.44)');
  const ta = g.typeArea;
  const y = ta.y + ta.h + (lines - 1) * (g.line ?? st.lineHeight);
  const rect = { y, w: 60, h: st.lineHeight };
  if (placement === 'second-column') rect.x = g.columns[Math.min(1, g.columns.length - 1)].x;
  else if (placement === 'left') rect.x = ta.x;
  else if (placement === 'outer') rect.x = ta.x + ta.w - measure(String(pageNumber), st);
  else if (placement === 'center') rect.x = ta.x + ta.w / 2 - measure(String(pageNumber), st) / 2;
  else throw new Error(`folio: unknown placement '${placement}'`);
  return { kind: 'text', rect, text: String(pageNumber), style: st };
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

// Subtitle register rule (MB p.106): same size as text, one empty line before
// and after — returns the rect the subtitle occupies given a field-column x
// position and the line index it starts at.
export function subtitleSlot(g, column, lineIndex, { lines = 1 } = {}) {
  const lh = g.line;
  if (!lh) throw new Error('subtitleSlot needs a grid with a line');
  const col = g.columns[column];
  return { x: col.x, y: g.typeArea.y + lineIndex * lh, w: col.w, h: lines * lh };
}
