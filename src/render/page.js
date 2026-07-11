// Typeset page renderer. Takes a grid plus a list of placed items and emits a
// self-contained SVG page: text flowed into fields on the baseline lock,
// images clipped to field rects, rules, blocks. This is where the grid stops
// being a diagram and becomes a page.

import { fontMetrics, breakLines, fontFaceCSS, measure } from '../type.js';
import { Rand } from '../random.js';

const f = (x) => +x.toFixed(2);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// renderPage({ grid, items, showGrid, showBaselines, background })
// Each item: { rect } or { at: [c, r, cSpan, rSpan] }, plus one of:
//   kind:'text'  — { text, style, anchor:'top'|'bottom', color, align:'left'|'center' }
//   kind:'image' — { href } or procedural placeholder { seed, tone }
//   kind:'block' — { fill }
//   kind:'rule'  — horizontal rule at rect top { color, width }
export function renderPage({ grid: g, page, items = [], showGrid = false, showBaselines = false, background = 'white', scale = 1 } = {}) {
  const pg = page ?? g?.page;
  if (!pg) throw new Error('renderPage requires a grid geometry or an explicit page {w, h}');
  let defs = '';
  let body = '';
  // Clip IDs must be unique across EVERY svg that might share a document —
  // browsers resolve url(#id) document-wide, so multi-page exports would
  // clip page N's images with page 1's rects. A per-call serial keeps runs
  // deterministic.
  renderPage._serial = (renderPage._serial ?? 0) + 1;
  let clipId = 0;
  const clipName = () => `clip-p${renderPage._serial}-${clipId++}`;

  body += `<rect x="0" y="0" width="${f(pg.w)}" height="${f(pg.h)}" fill="${background}" stroke="#222" stroke-width="0.75"/>`;

  if (g && showBaselines && g.line) {
    for (const y of g.baselines()) {
      body += `<line x1="${f(g.typeArea.x)}" y1="${f(y)}" x2="${f(g.typeArea.x + g.typeArea.w)}" y2="${f(y)}" stroke="#c8102e" stroke-width="0.25" opacity="0.3"/>`;
    }
  }
  if (g && showGrid) {
    for (const fld of g.fields) {
      body += `<rect x="${f(fld.x)}" y="${f(fld.y)}" width="${f(fld.w)}" height="${f(fld.h)}" fill="none" stroke="#c8102e" stroke-width="0.4" opacity="0.6"/>`;
    }
  }

  for (const item of items) {
    const rect = item.rect ?? g.field(...item.at);
    if (!rect) throw new Error('item needs rect or at');
    if (item.kind === 'text') body += textItem(rect, item);
    else if (item.kind === 'image') { const r = imageItem(rect, item, clipName()); defs += r.defs; body += r.body; }
    else if (item.kind === 'block') body += `<rect x="${f(rect.x)}" y="${f(rect.y)}" width="${f(rect.w)}" height="${f(rect.h)}" fill="${item.fill ?? '#9a9a9a'}"${item.blend ? ` style="mix-blend-mode:${item.blend}"` : ''}/>`;
    else if (item.kind === 'rule') body += `<line x1="${f(rect.x)}" y1="${f(rect.y)}" x2="${f(rect.x + rect.w)}" y2="${f(rect.y)}" stroke="${item.color ?? '#111'}" stroke-width="${item.width ?? 1}"/>`;
    else if (item.kind === 'frame') body += `<rect x="${f(rect.x)}" y="${f(rect.y)}" width="${f(rect.w)}" height="${f(rect.h)}" fill="none" stroke="${item.color ?? '#111'}" stroke-width="${item.width ?? 1}"/>`;
    else if (item.kind === 'chart') body += chartItem(rect, item);
    else throw new Error(`Unknown item kind '${item.kind}'`);
  }

  const faces = fontFaceCSS();
  if (faces) defs += `<style>${faces}</style>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(pg.w)} ${f(pg.h)}" width="${f(pg.w * scale)}" height="${f(pg.h * scale)}">` +
    (defs ? `<defs>${defs}</defs>` : '') + body + '</svg>';
}

// Statistics are grid citizens like everything else (MB p.14: "all
// illustrations, photographs and statistics have the size of 1, 2, 3 or 4
// grid fields"). A bar chart drawn here obeys the page's own arithmetic:
// every bar height is a WHOLE NUMBER OF TEXT LINES (no half lines, pp.58-59),
// so the data literally cannot leave the baseline lattice. The axis is a rule
// on the field's bottom limit; labels sit beneath it in the caption style,
// on register; values stand one line above each bar.
//   { kind:'chart', rect, data:[{label, value}], max?, line, barColor, color,
//     labelStyle, valueStyle? }
function chartItem(rect, item) {
  const data = item.data ?? [];
  if (!data.length) return '';
  const lh = item.line ?? item.labelStyle?.lineHeight ?? 12;
  const ls = item.labelStyle;
  const labelBand = ls ? lh : 0;                        // one line for labels
  const plotH = rect.h - labelBand;
  const usable = Math.floor(plotH / lh) - 1;            // top line kept for values
  const max = item.max ?? Math.max(...data.map((d) => d.value));
  const gap = item.gap ?? Math.max(4, rect.w * 0.02);
  const barW = (rect.w - gap * (data.length - 1)) / data.length;
  const axisY = rect.y + plotH;
  let s = '';
  data.forEach((d, i) => {
    const linesTall = Math.max(d.value > 0 ? 1 : 0, Math.round((d.value / max) * usable));
    const h = linesTall * lh;
    const x = rect.x + i * (barW + gap);
    s += `<rect x="${f(x)}" y="${f(axisY - h)}" width="${f(barW)}" height="${f(h)}" fill="${item.barColor ?? '#c8102e'}"/>`;
    if (item.valueStyle ?? ls) {
      const vs = item.valueStyle ?? ls;
      const vm = fontMetrics(vs.font);
      s += `<text x="${f(x)}" y="${f(axisY - h - vm.descent * vs.size - (lh - vs.size) / 2)}"` +
        ` font-family='${vm.family.replace(/'/g, '')}' font-size="${f(vs.size)}" fill="${item.color ?? '#111'}">${esc(item.format ? item.format(d.value) : d.value)}</text>`;
    }
    if (ls) {
      const lm = fontMetrics(ls.font);
      s += `<text x="${f(x)}" y="${f(axisY + lh - lm.descent * ls.size)}"` +
        ` font-family='${lm.family.replace(/'/g, '')}' font-size="${f(ls.size)}" fill="${item.color ?? '#111'}">${esc(d.label ?? '')}</text>`;
    }
  });
  s += `<line x1="${f(rect.x)}" y1="${f(axisY)}" x2="${f(rect.x + rect.w)}" y2="${f(axisY)}" stroke="${item.color ?? '#111'}" stroke-width="${item.axisWidth ?? 0.75}"/>`;
  return s;
}

// RTL justification: the words stand in logical order but are laid RIGHT to
// LEFT, each anchored at its end, so the visual order is Arabic reading order
// and the spaces stretch exactly as they do in LTR setting. Shaping happens
// inside each word, which spaces never interrupt.
function justifyLineRTL(line, leftX, baseline, width, st, limits, rightX) {
  const words = line.split(' ');
  const inkW = words.reduce((n, w) => n + measure(w, st), 0);
  const gaps = words.length - 1;
  const space = gaps > 0 ? (width - inkW) / gaps : 0;
  const natural = measure(' ', st);
  const MIN = natural * (limits?.shrink ?? 0.55), MAX = natural * (limits?.stretch ?? 4);
  if (space > MAX || space < MIN) {
    return `<text x="${f(rightX)}" y="${f(baseline)}">${esc(line)}</text>`;
  }
  // each word starts at its own right edge; 'start' is the right under rtl
  let cx = rightX, out = '';
  for (const w of words) {
    out += `<text x="${f(cx)}" y="${f(baseline)}">${esc(w)}</text>`;
    cx -= measure(w, st) + space;
  }
  return out;
}

function textItem(rect, item) {
  const st = item.style;
  if (!st || !st.lineHeight) throw new Error(`text item needs a style() (got: ${JSON.stringify(st)})`);
  const m = fontMetrics(st.font);
  const lh = st.lineHeight;

  // The tint/text edge rule (MB pp.101-103): text and tint must not share
  // both lateral edges. mode 'inset' keeps the tint on the field and indents
  // the text "a few points, depending on the size of the face" (solution a);
  // mode 'bleed' keeps the text on the field and extends the tint beyond it
  // (solution b).
  let tintSvg = '';
  let textRect = rect;
  if (item.tint) {
    const pad = item.tint.pad ?? Math.max(3, st.size * 0.5);
    const fill = item.tint.fill ?? '#c8102e';
    if ((item.tint.mode ?? 'inset') === 'inset') {
      tintSvg = `<rect x="${f(rect.x)}" y="${f(rect.y)}" width="${f(rect.w)}" height="${f(rect.h)}" fill="${fill}"/>`;
      textRect = { x: rect.x + pad, y: rect.y, w: rect.w - 2 * pad, h: rect.h };
    } else {
      tintSvg = `<rect x="${f(rect.x - pad)}" y="${f(rect.y)}" width="${f(rect.w + 2 * pad)}" height="${f(rect.h)}" fill="${fill}"/>`;
    }
  }
  rect = textRect;

  const maxLines = Math.max(0, Math.floor(rect.h / lh + 1e-6));
  const lines = (item.lines ?? breakLines(item.text, rect.w, st)).slice(0, maxLines);
  if (lines.length === 0) return tintSvg;

  // Baseline of line i sits at the bottom of its line slot, minus the descender
  // — so the LAST line "stands on the bottom limit" of a full field (MB p.58).
  const descent = m.descent * st.size;
  const startSlot = item.anchor === 'bottom' ? maxLines - lines.length : 0;

  const fontAttrs =
    `font-family='${m.family.replace(/'/g, '')}' font-size="${f(st.size)}"` +
    (st.weight && st.weight !== 'normal' ? ` font-weight="${st.weight === 'semibold' ? 600 : st.weight}"` : '') +
    (st.italic ? ' font-style="italic"' : '');
  const fill = item.color ?? '#111';
  const rtl = item.dir === 'rtl';
  // Under direction:rtl the anchor's 'start' IS the right edge, so rtl text
  // keeps the default anchor and simply starts from the right.
  const anchor = item.align === 'center' ? ` text-anchor="middle"` : '';
  const tx = item.align === 'center' ? rect.x + rect.w / 2 : rtl ? rect.x + rect.w : rect.x;

  // In RTL the bidi paragraph direction must be declared, or SVG resolves
  // neutrals (commas, periods, parentheses) against an LTR default and every
  // trailing mark jumps to the wrong end of its word.
  let s = tintSvg + `<g ${fontAttrs} fill="${fill}"${anchor}${rtl ? ' direction="rtl"' : ''}>`;
  lines.forEach((line, i) => {
    const baseline = rect.y + (startSlot + i + 1) * lh - descent;
    // an indent shortens the line from its READING side: the left in LTR, the
    // right in RTL (a first-line indent is a first-line indent either way)
    const lineX = item.indents?.[i] != null ? (rtl ? tx - item.indents[i] : tx + item.indents[i]) : tx;
    const lineW = item.indents?.[i] != null ? rect.w - item.indents[i] : rect.w;
    // Justified setting (MB p.80: "lines can be set flush right and left").
    // The last line of a paragraph never justifies; nor does a single word.
    // A block carries many paragraphs, so it must tell us where they end.
    const isLast = i === lines.length - 1 || item.flush?.[i] === true;
    if (item.align === 'justify' && !isLast && line.includes(' ')) {
      s += rtl ? justifyLineRTL(line, rect.x, baseline, lineW, st, item.justify, lineX)
               : justifyLine(line, lineX, baseline, lineW, st, item.justify);
    } else {
      s += `<text x="${f(lineX)}" y="${f(baseline)}">${esc(line)}</text>`;
    }
  });
  s += '</g>';
  if (item.rotate) {
    const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
    const [rx, ry] = item.rotateAbout === 'start' ? [rect.x, rect.y] : [cx, cy];
    s = `<g transform="rotate(${f(item.rotate)} ${f(rx)} ${f(ry)})">${s}</g>`;
  }
  return s;
}

// Duotone: map luminance onto a two-colour ramp so a set of plates from
// twelve different sepias reads as one palette (MB p.45: the grey values of
// a page must be deliberate). shadow/highlight are hex colours.
function duotoneFilter(id, shadow, highlight) {
  const c = (hex) => {
    const h = hex.replace('#', '');
    const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  };
  const s = c(shadow), l = c(highlight);
  const tableR = `${s[0]} ${l[0]}`, tableG = `${s[1]} ${l[1]}`, tableB = `${s[2]} ${l[2]}`;
  return `<filter id="${id}" color-interpolation-filters="sRGB">` +
    `<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"/>` +
    `<feComponentTransfer>` +
    `<feFuncR type="table" tableValues="${tableR}"/>` +
    `<feFuncG type="table" tableValues="${tableG}"/>` +
    `<feFuncB type="table" tableValues="${tableB}"/>` +
    `</feComponentTransfer></filter>`;
}

// Distribute the slack of a justified line into its word spaces, and place
// each word absolutely. No letter-spacing: the word space is the only elastic
// in metal, and it is the only elastic here.
function justifyLine(line, x, baseline, width, st, limits) {
  const words = line.split(' ');
  const inkW = words.reduce((n, w) => n + measure(w, st), 0);
  const gaps = words.length - 1;
  const space = gaps > 0 ? (width - inkW) / gaps : 0;
  const natural = measure(' ', st);
  // Word spaces are elastic in both directions — they stretch, and they SHRINK.
  // (The line breaker relies on this: a line may be set tighter than natural.)
  // Only a line demanding spaces outside the elastic limits is left ragged.
  // The limits are TASTE, not law, so they are yours to move: pass
  // item.justify = { shrink, stretch } (multiples of the natural space).
  const MIN = natural * (limits?.shrink ?? 0.55), MAX = natural * (limits?.stretch ?? 4);
  if (space > MAX || space < MIN) {
    return `<text x="${f(x)}" y="${f(baseline)}">${esc(line)}</text>`;
  }
  let cx = x, out = '';
  for (const w of words) {
    out += `<text x="${f(cx)}" y="${f(baseline)}">${esc(w)}</text>`;
    cx += measure(w, st) + space;
  }
  return out;
}

function imageItem(rect, item, clip) {
  let defs = `<clipPath id="${clip}"><rect x="${f(rect.x)}" y="${f(rect.y)}" width="${f(rect.w)}" height="${f(rect.h)}"/></clipPath>`;
  let filterAttr = '';
  if (item.duotone) {
    const fid = clip + '-duo';
    defs += duotoneFilter(fid, item.duotone.shadow ?? '#111', item.duotone.highlight ?? '#fff');
    filterAttr = ` filter="url(#${fid})"`;
  }
  if (item.href) {
    const body =
      `<image href="${esc(item.href)}" x="${f(rect.x)}" y="${f(rect.y)}" width="${f(rect.w)}" height="${f(rect.h)}" ` +
      `preserveAspectRatio="${item.fit === 'meet' ? 'xMidYMid meet' : 'xMidYMid slice'}" clip-path="url(#${clip})"${filterAttr}/>`;
    return { defs, body };
  }
  // Procedural placeholder: deterministic duotone composition, honest about
  // being a stand-in but respectable enough to judge the layout by.
  const rand = new Rand('img:' + (item.seed ?? id));
  const tones = item.tone === 'warm'
    ? ['#2b2b2b', '#494540', '#6e675e', '#8f867a', '#b3a898']
    : ['#20242a', '#3a4149', '#565f6a', '#79838f', '#9aa4b0'];
  let body = `<g clip-path="url(#${clip})">`;
  body += `<rect x="${f(rect.x)}" y="${f(rect.y)}" width="${f(rect.w)}" height="${f(rect.h)}" fill="${tones[0]}"/>`;
  const n = 7 + rand.int(0, 5);
  for (let i = 0; i < n; i++) {
    const cx = rect.x + rand.dec() * rect.w;
    const cy = rect.y + rand.dec() * rect.h;
    const r = (0.12 + rand.dec() * 0.45) * Math.min(rect.w, rect.h);
    body += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${rand.choice(tones.slice(1))}" opacity="${f(0.5 + rand.dec() * 0.5)}"/>`;
  }
  body += '</g>';
  return { defs, body };
}
