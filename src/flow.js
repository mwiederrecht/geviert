// Text threading: one story flowing through a chain of boxes, the way MB's
// own book flows each article across its two text columns. Each box fills to
// its whole-line capacity (floor(h / lineHeight) — no half lines), the
// remainder continues in the next box, and overflow past the last box is
// reported, never silently clipped.

import { measure } from './type.js';

// flowText(text, rects, style) → { boxes: [{rect, lines}], overflow, overflowWords, spareLines }
export function flowText(text, rects, st) {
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
      while (i < words.length && measure(line + ' ' + words[i], st) <= rect.w + 1e-6) {
        line += ' ' + words[i++];
      }
      lines.push(line);
    }
    spareLines = maxLines - lines.length; // spare only meaningful in the last box reached
    boxes.push({ rect, lines });
  }
  const overflowWords = words.length - i;
  return {
    boxes,
    overflow: overflowWords > 0 ? words.slice(i).join(' ') : null,
    overflowWords,
    spareLines: overflowWords > 0 ? 0 : spareLines,
  };
}

// story(text, rects, style, opts) → { items, overflow, overflowWords, spareLines }
// items are ready for renderPage; when the story overflows, the last box gets
// the little red overflow marker (every InDesign hand knows it) unless
// marker: false.
export function story(text, rects, st, { color, marker = true, markerFill = '#c8102e' } = {}) {
  const flow = flowText(text, rects, st);
  const items = flow.boxes
    .filter((b) => b.lines.length > 0)
    .map((b) => ({ kind: 'text', rect: b.rect, lines: b.lines, text: '', style: st, color }));
  if (flow.overflow && marker && rects.length) {
    const last = rects[rects.length - 1];
    const s = Math.max(5, st.size * 0.7);
    items.push({ kind: 'block', fill: markerFill, rect: { x: last.x + last.w - s, y: last.y + last.h - s, w: s, h: s } });
  }
  return { items, overflow: flow.overflow, overflowWords: flow.overflowWords, spareLines: flow.spareLines };
}
