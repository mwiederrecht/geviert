// Text threading: one story flowing through a chain of boxes, the way MB's
// own book flows each article across its two text columns. Each box fills to
// its whole-line capacity (floor(h / lineHeight) — no half lines), the
// remainder continues in the next box, and overflow past the last box is
// reported, never silently clipped.

import { measure, breakLines } from './type.js';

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

// flowParagraphs(paragraphs, rects, style, opts)
// Paragraphs are separated by ONE whole empty line (MB p.80: empty spaces are
// the equivalent of one or more whole lines). A paragraph marked
// `keepWithNext` (a heading) will never be stranded at the foot of a segment:
// if fewer than `keep` lines of the following paragraph fit beneath it, both
// move to the next segment. Widows and orphans are likewise refused: a
// paragraph never leaves its first line alone at a segment foot, nor its last
// line alone at a segment head.
//
// paragraphs: [{ text, keepWithNext?, spaceBefore? }] | [string]
export function flowParagraphs(paragraphs, rects, st, { keep = 2, widowControl = true } = {}) {
  const paras = paragraphs.map((p) => (typeof p === 'string' ? { text: p } : p));
  const lh = st.lineHeight;

  // Pre-break every paragraph per rect width lazily (widths may differ).
  const boxes = rects.map((rect) => ({ rect, lines: [], capacity: Math.max(0, Math.floor(rect.h / lh + 1e-6)) }));

  let bi = 0;
  let carry = null; // {para, lines, at} continuation

  const pushBlank = () => {
    const b = boxes[bi];
    if (b && b.lines.length > 0 && b.lines.length < b.capacity) b.lines.push('');
  };

  for (let pi = 0; pi < paras.length; pi++) {
    const para = paras[pi];
    if (bi >= boxes.length) return finish(boxes, paras.slice(pi));
    if (para.spaceBefore !== false && !carry) pushBlank();

    let lines = breakLines(para.text, boxes[bi].rect.w, st);
    let at = 0;

    while (at < lines.length) {
      if (bi >= boxes.length) return finish(boxes, [{ ...para, text: lines.slice(at).join(' ') }, ...paras.slice(pi + 1)]);
      const b = boxes[bi];
      let room = b.capacity - b.lines.length;

      // A heading must keep `keep` lines of the next paragraph with it — plus
      // the blank line that will separate them. Otherwise it strands at the
      // foot of the column, which no book permits.
      if (para.keepWithNext && at === 0) {
        const need = lines.length + 1 + keep;
        if (room < need) { bi++; continue; }
      }
      // Orphan: don't leave a single first line at the foot.
      if (widowControl && at === 0 && lines.length > 1 && room === 1) { bi++; continue; }

      if (room <= 0) { bi++; continue; }

      let take = Math.min(room, lines.length - at);
      // Widow: don't push a single last line alone into the next box.
      if (widowControl && lines.length - at - take === 1 && take > 1) take -= 1;

      b.lines.push(...lines.slice(at, at + take));
      at += take;
      if (at < lines.length) {
        bi++;
        if (bi < boxes.length && boxes[bi].rect.w !== b.rect.w) {
          // re-break the remainder at the new measure
          lines = lines.slice(0, at).concat(breakLines(lines.slice(at).join(' '), boxes[bi].rect.w, st));
        }
      }
    }
  }
  return finish(boxes, []);

  function finish(boxes, leftover) {
    const last = boxes[Math.min(bi, boxes.length - 1)];
    const spare = leftover.length ? 0 : Math.max(0, (last?.capacity ?? 0) - (last?.lines.length ?? 0));
    const overflowText = leftover.map((p) => p.text).join(' ');
    return {
      boxes: boxes.map((b) => ({ rect: b.rect, lines: trimBlanks(b.lines) })),
      overflow: overflowText || null,
      overflowWords: overflowText ? overflowText.split(/\s+/).filter(Boolean).length : 0,
      overflowParagraphs: leftover,
      spareLines: spare,
    };
  }
  function trimBlanks(lines) {
    const a = lines.slice();
    while (a.length && a[0] === '') a.shift();
    while (a.length && a[a.length - 1] === '') a.pop();
    return a;
  }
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
