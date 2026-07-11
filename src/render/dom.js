// DOM renderer. The same page items that render to SVG render to real HTML:
// absolutely positioned lines of live text on the baseline grid.
//
// Why not SVG in the browser? Because SVG text does not reflow, does not wrap
// to the user's font size, is awkward to select, and is invisible to find-in-
// page and to screen readers. Here every line is a <div> of real text, sitting
// exactly where the grid says its baseline is. It can be selected, searched,
// copied, read aloud, and styled — and it is still on the baseline lattice.
//
//   renderDOM(page, container, { scale })   → the container, filled
//
// `page` is { grid, items } — exactly what composeDocument() returns per page.

import { fontMetrics, measure, breakLines } from '../type.js';

const px = (v, s) => `${(v * s).toFixed(2)}px`;

// Where does the browser actually put the baseline inside a line box?
//
// NOT where the font metrics say. Browsers quantise ascent and descent, and
// fractional font sizes are snapped somewhere in the pipeline. Any formula
// built on `fontBoundingBoxAscent` lands a fraction of a pixel out — the SAME
// fraction on every line, which is precisely the error a baseline grid cannot
// absorb. (Measured: a constant 0.505px on every line of a real page.)
//
// So we do not compute it. We render one hidden probe per (font, line-height),
// ask the browser where it put the baseline, and cache the answer. A
// zero-height inline-block with `vertical-align: baseline` has its top exactly
// ON the baseline. The browser is the only authority on its own layout.
const baselineCache = new Map();
function baselineOffset(doc, cssFont, lineHeightPx) {
  const key = `${cssFont}|${lineHeightPx}`;
  if (baselineCache.has(key)) return baselineCache.get(key);

  const probe = doc.createElement('div');
  probe.style.cssText =
    'position:absolute;visibility:hidden;left:-9999px;top:0;white-space:pre;' +
    `font:${cssFont};line-height:${lineHeightPx}px`;
  probe.textContent = 'Hxpq';
  const mark = doc.createElement('span');
  mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  probe.appendChild(mark);
  doc.body.appendChild(probe);
  const offset = mark.getBoundingClientRect().top - probe.getBoundingClientRect().top;
  probe.remove();

  baselineCache.set(key, offset);
  return offset;
}

export function clearBaselineCache() { baselineCache.clear(); }

export function renderDOM(page, container, { scale = 1, background, showGrid = false, showBaselines = false } = {}) {
  const g = page.grid;
  const pg = g?.page ?? page.page;
  const doc = container.ownerDocument;

  container.textContent = '';
  Object.assign(container.style, {
    position: 'relative',
    width: px(pg.w, scale),
    height: px(pg.h, scale),
    overflow: 'hidden',
    background: background ?? 'transparent',
  });

  const add = (el, styles) => { Object.assign(el.style, styles); container.appendChild(el); return el; };

  if (g && showBaselines && g.line) {
    for (const y of g.baselines()) {
      add(doc.createElement('div'), {
        position: 'absolute', left: px(g.typeArea.x, scale), top: px(y, scale),
        width: px(g.typeArea.w, scale), height: '0', borderTop: '0.5px solid rgba(200,16,46,.28)',
      });
    }
  }
  if (g && showGrid) {
    for (const f of g.fields) {
      add(doc.createElement('div'), {
        position: 'absolute', left: px(f.x, scale), top: px(f.y, scale),
        width: px(f.w, scale), height: px(f.h, scale),
        outline: '0.5px solid rgba(200,16,46,.45)',
      });
    }
  }

  for (const item of page.items) {
    const rect = item.rect;
    if (!rect) continue;

    if (item.kind === 'image') {
      const img = doc.createElement('img');
      img.src = item.href ?? '';
      img.alt = item.alt ?? '';
      add(img, {
        position: 'absolute', left: px(rect.x, scale), top: px(rect.y, scale),
        width: px(rect.w, scale), height: px(rect.h, scale),
        objectFit: item.fit === 'meet' ? 'contain' : 'cover',
        filter: item.duotone ? 'grayscale(1)' : '',
      });
      continue;
    }
    if (item.kind === 'block') {
      add(doc.createElement('div'), {
        position: 'absolute', left: px(rect.x, scale), top: px(rect.y, scale),
        width: px(rect.w, scale), height: px(rect.h, scale), background: item.fill ?? '#999',
        mixBlendMode: item.blend ?? '',
      });
      continue;
    }
    if (item.kind === 'frame') {
      add(doc.createElement('div'), {
        position: 'absolute', left: px(rect.x, scale), top: px(rect.y, scale),
        width: px(rect.w, scale), height: px(rect.h, scale), boxSizing: 'border-box',
        border: `${(item.width ?? 1) * scale}px solid ${item.color ?? '#111'}`,
      });
      continue;
    }
    if (item.kind === 'chart') {
      // parity with the SVG chart: bars in whole lines, axis on the bottom limit
      const data = item.data ?? [];
      const lh = item.line ?? item.labelStyle?.lineHeight ?? 12;
      const labelBand = item.labelStyle ? lh : 0;
      const plotH = rect.h - labelBand;
      const usable = Math.floor(plotH / lh) - 1;
      const max = item.max ?? Math.max(...data.map((d) => d.value), 1);
      const gap = item.gap ?? Math.max(4, rect.w * 0.02);
      const barW = (rect.w - gap * (data.length - 1)) / Math.max(1, data.length);
      data.forEach((d, i) => {
        const h = Math.max(d.value > 0 ? 1 : 0, Math.round((d.value / max) * usable)) * lh;
        add(doc.createElement('div'), {
          position: 'absolute', left: px(rect.x + i * (barW + gap), scale),
          top: px(rect.y + plotH - h, scale), width: px(barW, scale), height: px(h, scale),
          background: item.barColor ?? '#c8102e',
        });
        if (item.labelStyle) {
          const el = doc.createElement('div');
          el.textContent = d.label ?? '';
          add(el, { position: 'absolute', left: px(rect.x + i * (barW + gap), scale),
            top: px(rect.y + plotH, scale), width: px(barW, scale),
            font: `${item.labelStyle.size * scale}px/${lh * scale}px ${fontMetrics(item.labelStyle.font).family}`,
            color: item.color ?? '#111', whiteSpace: 'nowrap' });
        }
      });
      add(doc.createElement('div'), {
        position: 'absolute', left: px(rect.x, scale), top: px(rect.y + plotH, scale),
        width: px(rect.w, scale), height: '0',
        borderTop: `${(item.axisWidth ?? 0.75) * scale}px solid ${item.color ?? '#111'}`,
      });
      continue;
    }
    if (item.kind === 'rule') {
      add(doc.createElement('div'), {
        position: 'absolute', left: px(rect.x, scale), top: px(rect.y, scale),
        width: px(rect.w, scale), height: '0',
        borderTop: `${(item.width ?? 1) * scale}px solid ${item.color ?? '#111'}`,
      });
      continue;
    }
    if (item.kind !== 'text') continue;

    const st = item.style;
    const m = fontMetrics(st.font);
    const lines = item.lines ?? breakForDOM(item, rect, st);
    const descent = m.descent * st.size;
    const maxLines = Math.max(0, Math.floor(rect.h / st.lineHeight + 1e-6));
    const start = item.anchor === 'bottom' ? maxLines - lines.length : 0;

    const cssFont = `${st.italic ? 'italic ' : ''}${st.weight === 'semibold' ? 600 : st.weight} ${st.size * scale}px/${st.lineHeight * scale}px ${m.family}`;

    const block = doc.createElement('div');
    block.setAttribute('role', item.role ?? 'paragraph');
    Object.assign(block.style, { position: 'absolute', left: '0', top: '0' });

    lines.forEach((line, i) => {
      if (line === '') return;
      const baseline = rect.y + (start + i + 1) * st.lineHeight - descent;
      const indent = item.indents?.[i] ?? 0;
      const el = doc.createElement('div');
      // last line of the block, or of the paragraph inside it: set flush left
      const isLast = i === lines.length - 1 || item.flush?.[i] === true;

      // Put the BASELINE where the grid says, not the box. The offset from a
      // line box's top to its baseline is measured from the browser, once per
      // style — never computed. (See baselineOffset.)
      const boxTop = baseline - baselineOffset(doc, cssFont, st.lineHeight * scale) / scale;

      // the baseline this line is supposed to sit on, in page units — so a
      // caller (or a test) can verify the browser actually put it there
      el.dataset.baseline = String(baseline);
      el.dataset.geviertLine = String(i);

      Object.assign(el.style, {
        position: 'absolute',
        left: px(rect.x + indent, scale),
        top: px(boxTop, scale),
        width: px(rect.w - indent, scale),
        height: px(st.lineHeight, scale),
        font: cssFont,
        color: item.color ?? '#111',
        whiteSpace: 'pre',
        margin: '0',
        direction: item.dir === 'rtl' ? 'rtl' : '',
        textAlign: item.align === 'center' ? 'center' : item.dir === 'rtl' ? 'right' : '',
      });
      // Justified lines. We know the line's words and its exact measure, so we
      // hand the browser the one number it needs — the extra space per gap —
      // and let it lay the words out IN FLOW.
      //
      // (The obvious alternative, positioning each word absolutely, takes the
      // text out of flow: the line box then contains nothing, its baseline is
      // not the text's baseline, and every justified line lands ~10px off the
      // grid. It also wrecks selection and copy-paste.)
      el.textContent = line + (isLast ? '' : ' ');
      if (item.align === 'justify' && !isLast && line.includes(' ')) {
        const gaps = line.split(' ').length - 1;
        const extra = (rect.w - indent - measure(line, st)) / gaps;
        // Word spaces are elastic, but only so far. A line that would need
        // spaces beyond the elastic limits is left ragged instead of being
        // pulled apart — the same rule the SVG renderer obeys.
        const natural = measure(' ', st);
        const space = natural + extra;
        // the same elastic limits as the SVG renderer, and the same escape
        // hatch: item.justify = { shrink, stretch }
        if (space <= natural * (item.justify?.stretch ?? 4) && space >= natural * (item.justify?.shrink ?? 0.55)) {
          el.style.wordSpacing = px(extra, scale);
          el.style.whiteSpace = 'nowrap';
        }
      }
      block.appendChild(el);
    });
    container.appendChild(block);
  }
  return container;
}

function breakForDOM(item, rect, st) {
  // callers usually pass pre-broken lines (composeDocument does); this is the
  // convenience path for one-off text items.
  return breakLines(item.text ?? '', rect.w, st, { mode: item.align === 'justify' ? 'justify' : 'left' })
    .slice(0, Math.floor(rect.h / st.lineHeight + 1e-6));
}
