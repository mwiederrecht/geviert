// Text threading: one story flowing through a chain of boxes, the way MB's
// own book flows each article across its two text columns. Each box fills to
// its whole-line capacity (floor(h / lineHeight) — no half lines), the
// remainder continues in the next box, and overflow past the last box is
// reported, never silently clipped.

import { measure, breakLines, breakVariable } from './type.js';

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
// paragraphs: [{ text, keepWithNext?, spaceBefore?, role?, rule?, spaceAfter? }] | [string]
// minLines: no box ever receives fewer than this many lines of a paragraph.
// A single line stranded in a column is a widow whether it is a paragraph's
// first line, its last, or a fragment from the middle — the reader cannot tell
// and does not care. Two is the printer's minimum.
//
// A paragraph with a `role` is a TITLE, set in styles[role] — its own face and
// size, as the canon demands (the book's own titles are 12pt semi-bold over
// 9pt text, MB p.87; the eight canonical placements, pp.46-47). Its line
// height must be a whole multiple of the body line, which the cross-size
// register guarantees (p.66): a title line then occupies that many body-line
// SLOTS, and every line below it stays on the lattice. "The empty spaces
// should be the equivalent of one or more lines. Only in this way can one be
// certain that the lines of two or more columns are always in alignment"
// (p.70) — so spaceBefore/spaceAfter are counted in whole lines, and a title
// is never split across boxes or justified. `rule: true` draws a hairline
// under the title (placement example 8, p.47).
// device: how a new paragraph announces itself (MB p.34: "an empty line
// preceding it, indenting the first line, or an initial letter"). 'line' is
// the airy default; 'indent' sets paragraphs solid, first lines indented one
// em — except the first paragraph of a sequence and any paragraph following a
// title, which start flush, as book convention has it.
// The ends of sentences in a line of set text: the index just after each
// sentence's last mark (its stop, closing quotes and brackets, note marks).
// A stop followed by a lower-case word, or after an abbreviation or an
// initial, ends no sentence.
const ABBR = /(^|[\s(])(e\.g|i\.e|etc|vs|cf|mr|mrs|ms|dr|st|no|nos|fig|figs|p|pp|vol|ca|approx|jr|sr|inc|ltd|co|ed|eds|[A-Z])\.$/i;
const MARKS = '[\\u00B9\\u00B2\\u00B3\\u2070-\\u209F\\uE000-\\uF8FF]*';
const END_RE = new RegExp(`[.!?…](?:[”’"'\\)\\]]*)${MARKS}(?=\\s|$)`, 'g');
export function sentenceEnds(line) {
  const out = [];
  const s = String(line ?? '');
  for (const m of s.matchAll(END_RE)) {
    const p = m.index + m[0].length;
    const before = s.slice(0, m.index + 1);
    if (/[.!?…]$/.test(before) && m[0][0] === '.' && ABBR.test(before)) continue;
    const after = s.slice(p).replace(/^[\s-]+/, '');
    if (after && /^[a-z]/.test(after)) continue;
    out.push(p);
  }
  return out;
}
// Lines of set text back into running text: a line that ends in a hyphen
// the breaker added ("exam-" + "ple") closes up without it; a real hyphen
// ("computer-" + "generated") stays. The paragraph's own text decides.
export function rejoin(lines, source = '') {
  let out = '';
  for (const l of lines) {
    const t = String(l ?? '').trim();
    if (!t) continue;
    if (!out) { out = t; continue; }
    const m = /(\S+)-$/.exec(out);
    if (m) {
      const head = m[1], next = t.split(/\s+/)[0];
      // a hyphen with a space after it in the text ("pre- and post-war")
      const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`${esc(head)}-[\uE000-\uF8FF]*\\s+[\uE000-\uF8FF]*${esc(next)}`).test(String(source))) { out += ' ' + t; continue; }
      const plain = (head + next).replace(/[-]/g, '');
      const src = String(source).replace(/[-]/g, '');
      const added = src.includes(plain) && !src.includes(`${head}-${next}`.replace(/[-]/g, ''));
      out = added ? out.slice(0, -1) + t : out + t;
    } else out += ' ' + t;
  }
  return out;
}

export function flowParagraphs(paragraphs, rects, st, { keep = 2, widowControl = true, minLines = 2, mode = 'left', optimal = true, styles = null, device = 'line', indentWidth = null, clean = null } = {}) {
  const paras = paragraphs.map((p) => (typeof p === 'string' ? { text: p } : p));
  const lh = st.lineHeight;

  // Pre-break every paragraph per rect width lazily (widths may differ).
  // `flush` marks the lines that END a paragraph. A box holds many paragraphs,
  // so "the last line of the box" is not "the last line of the paragraph", and
  // a renderer that justifies everything but its final line will stretch every
  // paragraph's last line — and every heading, which is a paragraph of four
  // words — across the full measure.
  // `used` counts SLOTS (body lines), not array entries: a title line in a
  // larger face occupies several. roles/slots run parallel to lines.
  const boxes = rects.map((rect) => ({ rect, lines: [], indents: [], flush: [], roles: [], slots: [], ruleAfter: [], used: 0, capacity: Math.max(0, Math.floor(rect.h / lh + 1e-6)) }));
  // Where dropped initials actually landed: box index, line index, letter.
  const initials = [];
  // Side items (a hanging head, a pull quote) belong to a paragraph's first
  // line: where that line landed, box and slot, for the caller to set them in
  // the margin column level with it.
  const sides = [];

  let bi = 0;
  let carry = null; // {para, lines, at} continuation

  const pushLine = (b, line, role, k, isFlush) => {
    if (isFlush) b.flush[b.lines.length] = true;
    b.lines.push(line); b.roles.push(role); b.slots.push(k); b.used += k;
  };
  const pushBlank = () => {
    const b = boxes[bi];
    if (b && b.used > 0 && b.used < b.capacity) pushLine(b, '', undefined, 1, false);
  };

  for (let pi = 0; pi < paras.length; pi++) {
    const para = paras[pi];
    if (bi >= boxes.length) return finish(boxes, paras.slice(pi));
    // a forced column break: the paragraph opens the next box
    if (!carry && para.breakColumn && boxes[bi].used > 0) {
      bi++;
      if (bi >= boxes.length) return finish(boxes, paras.slice(pi));
    }
    if (!carry) {
      const defaultGap = device === 'indent' ? 0 : 1;
      const n = para.spaceBefore === false ? 0
        : typeof para.spaceBefore === 'number' ? para.spaceBefore : defaultGap;
      for (let q = 0; q < n; q++) pushBlank();
    }
    // In the indent device, a plain paragraph mid-sequence marks itself by its
    // first line: shortened at the break, indented at the render.
    const wantIndent = device === 'indent' && !carry && !para.initial && !para.role
      && !para.continued && pi > 0 && !paras[pi - 1].role && para.spaceBefore === undefined;
    const em = indentWidth ?? st.size;

    // ── a titled paragraph: its own style, whole slots, never split ──
    if (para.role) {
      const rst = styles?.[para.role];
      if (!rst) throw new Error(`paragraph role "${para.role}" has no style (pass styles to flowParagraphs)`);
      const k = rst.lineHeight / lh;
      if (!Number.isInteger(k) || k < 1) {
        const below = Math.floor(rst.lineHeight / lh) * lh;
        const above = Math.ceil(Math.max(1, rst.lineHeight / lh)) * lh;
        throw new Error(`role "${para.role}": line height ${rst.lineHeight}pt is not a whole multiple of the body line ${lh}pt, ` +
          `so its lines would drift off the lattice — titles must hold the register (MB pp.59, 66, 70). ` +
          `For a ${rst.size}pt face, use leading ${Math.max(0, below - rst.size)} (line ${below}) or ${above - rst.size} (line ${above}).`);
      }
      let placed = false;
      while (bi < boxes.length) {
        const b = boxes[bi];
        const hl = breakLines(para.text, b.rect.w, rst, { mode: 'left', optimal });
        const next = paras[pi + 1];
        const needBelow = para.keepWithNext
          ? 1 + Math.max(keep, next?.initial?.lines ?? 0, next?.keepFirst ?? 0) : 0;
        if (b.capacity - b.used >= hl.length * k + needBelow) {
          if (para.side?.length) sides.push({ box: bi, slot: b.used, side: para.side });
          for (const line of hl) pushLine(b, line, para.role, k, true);   // titles never justify
          if (para.sideEnd?.length) sides.push({ box: bi, slot: b.used - k, side: para.sideEnd });
          if (para.rule) b.ruleAfter[b.lines.length - 1] = true;
          placed = true;
          break;
        }
        bi++;
      }
      if (!placed) return finish(boxes, paras.slice(pi));
      const after = typeof para.spaceAfter === 'number' ? para.spaceAfter : 0;
      for (let q = 0; q < after; q++) pushBlank();
      continue;
    }

    // An initial letter (MB p.36) sinks `initial.lines` deep; the lines beside
    // it are shortened by its width. The paragraph's own text keeps the letter:
    // only the SETTING changes, so the caller draws the initial and we indent.
    const init = para.initial;
    let lines = init
      ? breakIndented(para.text, boxes[bi].rect.w, st, init.lines, init.width, { mode, optimal })
      : wantIndent
        ? breakIndented(para.text, boxes[bi].rect.w, st, 1, em, { mode, optimal })
        : breakLines(para.text, boxes[bi].rect.w, st, { mode, optimal });
    let at = 0;
    let initialRecorded = false;
    let brokenAt = boxes[bi].rect.w;

    while (at < lines.length) {
      // An initial belongs to the paragraph's FIRST line. When the paragraph
      // continues on another page, the continuation must not carry the letter
      // again — it has already been drawn, and its text has already been
      // shortened by it.
      if (bi >= boxes.length) return finish(boxes, [carryOver(para, lines.slice(at), initialRecorded, at), ...paras.slice(pi + 1)]);
      const b = boxes[bi];
      let room = b.capacity - b.used;

      // A heading must keep `keep` lines of the next paragraph with it — plus
      // the blank line that will separate them. Otherwise it strands at the
      // foot of the column, which no book permits.
      if (para.keepWithNext && at === 0) {
        // Keep enough of the next paragraph that IT can start here too: if it
        // opens with a dropped initial, that means the initial's full depth.
        const next = paras[pi + 1];
        const needBelow = Math.max(keep, next?.initial?.lines ?? 0, next?.keepFirst ?? 0);
        const need = lines.length + 1 + needBelow;
        if (room < need) { bi++; continue; }
      }
      // Orphan: don't leave a single first line at the foot.
      if (widowControl && at === 0 && lines.length > 1 && room === 1) { bi++; continue; }
      // keepFirst: the first box this paragraph enters holds at least that
      // many of its lines (a hanging head keeps three lines with it)
      if (at === 0 && para.keepFirst && room < Math.min(para.keepFirst, lines.length) && room < b.capacity) { bi++; continue; }
      // keepTogether: never split, unless it is longer than a whole box
      if (at === 0 && para.keepTogether && room < lines.length && lines.length <= b.capacity && room < b.capacity) { bi++; continue; }

      // A dropped initial sinks `init.lines` deep. If that many lines will not
      // fit here, the letter would hang below the last line and into the
      // margin: move the whole paragraph, initial and all.
      if (init && at === 0 && room < Math.min(init.lines, lines.length)) { bi++; continue; }

      if (room <= 0) { bi++; continue; }

      // Never set fewer than `minLines` lines here — unless the whole
      // remainder of the paragraph is shorter than that and fits, in which
      // case it is not a fragment, it is the end.
      const remaining = lines.length - at;
      if (widowControl && room < minLines && remaining > room) { bi++; continue; }
      if (widowControl && remaining >= minLines && room < minLines) { bi++; continue; }

      // The paragraph may have been broken against a different column before
      // keep-with-next or orphan control moved it. Re-break at the measure of
      // the box it actually lands in, or its lines will not fill.
      if (at === 0 && b.rect.w !== brokenAt) {
        lines = init
          ? breakIndented(para.text, b.rect.w, st, init.lines, init.width, { mode, optimal })
          : wantIndent
            ? breakIndented(para.text, b.rect.w, st, 1, em, { mode, optimal })
            : breakLines(para.text, b.rect.w, st, { mode, optimal });
        brokenAt = b.rect.w;
      }

      let take = Math.min(room, lines.length - at);
      // Widow: don't push a single last line alone into the next box.
      if (widowControl && lines.length - at - take === 1 && take > 1) take -= 1;

      // A box that a picture interrupts (`rect.cleanEnd`: the next box is the
      // same column, below the picture) stops at the end of a sentence, never
      // in the middle of one: the reader should not carry half a sentence
      // over a picture. At most `clean.lines` lines are left empty for it; the
      // box keeps at least `clean.minRun` lines; failing that, it runs on.
      if (clean && b.rect.cleanEnd && at + take < lines.length && bi + 1 < boxes.length) {
        const cut = cleanCut(para, lines, at, take, b, bi, pi);
        if (cut) {
          if (cut.lines) lines = cut.lines;
          take = cut.take;
          if (take === 0) {
            // the whole paragraph opens the next box; the blank before it goes
            if (b.lines.length && b.lines[b.lines.length - 1] === '') { b.lines.pop(); b.roles.pop(); b.slots.pop(); b.used -= 1; }
            b.used = b.capacity;
            bi++;
            continue;
          }
          brokenAt = boxes[bi + 1].rect.w;
        }
      }

      // Record the initial at the exact box and line where the paragraph starts,
      // and shorten those lines' measure so the letter has its well.
      if (wantIndent && at === 0) b.indents[b.lines.length] = em;
      if (at === 0 && para.side?.length) sides.push({ box: bi, slot: b.used, side: para.side });
      if (init && at === 0 && !initialRecorded) {
        initialRecorded = true;
        // `slot` is the vertical offset in body lines — NOT the array index,
        // which undercounts when a multi-slot title stands above.
        initials.push({ box: bi, line: b.lines.length, slot: b.used, letter: init.letter, initial: init });
        for (let k = 0; k < init.lines; k++) b.indents[b.lines.length + k] = init.width;
      }
      for (const line of lines.slice(at, at + take)) pushLine(b, line, undefined, 1, false);
      at += take;
      if (at >= lines.length && take > 0) b.flush[b.lines.length - 1] = true;
      // a box cut at a sentence end takes no more lines
      if (clean && b.rect.cleanEnd && at < lines.length && take < room) b.used = b.capacity;
      // sideEnd items (a note) stand level with the paragraph's LAST line,
      // where its reference mark is
      if (at >= lines.length && take > 0 && para.sideEnd?.length) sides.push({ box: bi, slot: b.used - 1, side: para.sideEnd });
      if (at < lines.length) {
        bi++;
        if (bi < boxes.length && boxes[bi].rect.w !== b.rect.w) {
          // re-break the remainder at the new measure
          lines = lines.slice(0, at).concat(breakLines(rejoin(lines.slice(at), para.text), boxes[bi].rect.w, st, { mode, optimal }));
        }
      }
    }
  }
  return finish(boxes, []);

  // Where a box before a picture may stop: the last sentence end within its
  // last `clean.lines` lines (a line's end, or inside a line, which is then
  // cut there and the rest of the paragraph broken again for the next box),
  // or, when the paragraph starts in this box, before the paragraph.
  // → { take, lines? } | null
  function cleanCut(para, lines, at, take, b, bi, pi) {
    const maxLoss = clean.lines ?? 4;
    const minRun = clean.minRun ?? 0;
    const usedText = b.lines.filter((l) => l !== '').length;
    const nextW = boxes[bi + 1].rect.w;
    const prev = paras[pi - 1];
    for (let j = at + take - 1; j >= at && at + take - 1 - j <= maxLoss; j--) {
      const newTake = j - at + 1;
      if (usedText + newTake < minRun) break;
      if (widowControl && newTake < minLines && at > 0) break;
      if (at === 0 && para.keepFirst && newTake < Math.min(para.keepFirst, lines.length)) break;
      const ends = sentenceEnds(lines[j]);
      for (let e = ends.length - 1; e >= 0; e--) {
        const p = ends[e];
        const head = lines[j].slice(0, p).trimEnd();
        const tail = lines[j].slice(p).trim();
        if (!tail) {
          // the sentence ends with the line: the rest of the paragraph waits
          if (widowControl && lines.length - (j + 1) < minLines) continue;
          return { take: newTake };
        }
        const restText = rejoin([tail, ...lines.slice(j + 1)], para.text);
        const rest = breakLines(restText, nextW, st, { mode, optimal });
        if (widowControl && rest.length < minLines) continue;
        return { take: newTake, lines: [...lines.slice(0, j), head, ...rest] };
      }
    }
    // the paragraph starts here: it may open the next box whole
    if (at === 0 && take <= maxLoss && usedText >= Math.max(minRun, 1) && !prev?.keepWithNext && !prev?.role && !para.keepFirst) return { take: 0 };
    return null;
  }

  // The remainder of a paragraph that has already begun: it keeps its text but
  // loses its initial (drawn) and its heading behaviour (already honoured),
  // and it must not be re-separated by a blank line when it resumes.
  function carryOver(para, remainingLines, initialDrawn, linesPlaced) {
    const text = remainingLines.join(' ');
    // Nothing of this paragraph was set: it moves whole, initial and all.
    if (linesPlaced === 0 && !initialDrawn) return { ...para, text };
    const { initial, keepWithNext, side, keepFirst, keepTogether, breakColumn, ...rest } = para;
    return { ...rest, text, spaceBefore: false, continued: true };
  }

  function finish(boxes, leftover) {
    const last = boxes[Math.min(bi, boxes.length - 1)];
    const spare = leftover.length ? 0 : Math.max(0, (last?.capacity ?? 0) - (last?.used ?? 0));
    const overflowText = leftover.map((p) => p.text).join(' ');
    return {
      // trailing blanks only — leading ones never occur, and trimming them
      // would invalidate the recorded initial line indices
      boxes: boxes.map((b) => {
        const lines = trimTrailing(b.lines);
        return { rect: b.rect, lines, indents: b.indents, flush: b.flush,
                 roles: b.roles.slice(0, lines.length), slots: b.slots.slice(0, lines.length),
                 ruleAfter: b.ruleAfter };
      }),
      initials,
      sides,
      overflow: overflowText || null,
      overflowWords: overflowText ? overflowText.split(/\s+/).filter(Boolean).length : 0,
      overflowParagraphs: leftover,
      spareLines: spare,
    };
  }
  function trimTrailing(lines) {
    const a = lines.slice();
    while (a.length && a[a.length - 1] === '') a.pop();
    return a;
  }
}

// Break text where the first `n` lines are narrower by `indent` (the initial
// letter's width). Returns the lines; the caller supplies matching `indents`.
export function breakIndented(text, width, st, n, indent, opts = {}) {
  return breakVariable(text, (i) => (i < n ? width - indent : width), st, opts);
}

// The indent array for a dropped initial: the first n lines are pushed right.
export const initialIndents = (n, indent) => Array.from({ length: n }, () => indent);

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
