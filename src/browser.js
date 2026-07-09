// Browser adapter. Two jobs, both about telling geviert the truth about fonts:
//
//   1. MEASUREMENT. Canvas `measureText` gives the exact advance width of a
//      string in a real, loaded web font — no width tables, no approximation.
//   2. VERTICAL METRICS. The same TextMetrics object carries the font's actual
//      cap height and descent, which is what `dropCap()` and the baseline lock
//      need. We read them once per font and register the font properly.
//
// After `useBrowserFonts()` the library is exact for whatever the page has
// loaded — including variable fonts, fallback stacks, and the user's own CSS.

import { setMeasurer, setBoxMetrics, registerFont, fontMetrics } from './type.js';

const ctxFor = (() => {
  let ctx = null;
  return () => (ctx ??= document.createElement('canvas').getContext('2d'));
})();

const cssFont = (st, family) =>
  `${st.italic ? 'italic ' : ''}${st.weight === 'semibold' ? 600 : st.weight} ${st.size}px ${family}`;

// Wait for the page's fonts, then measure through the canvas. Every geviert
// "point" becomes a CSS pixel: the library is unit-agnostic, so a page laid out
// in points renders 1:1 in px. Pass `scale` to change that.
export async function useBrowserFonts({ families = {}, scale = 1 } = {}) {
  if (typeof document === 'undefined') throw new Error('useBrowserFonts needs a document');
  if (document.fonts?.ready) await document.fonts.ready;

  // Per-variant font-box metrics: CSS places baselines with these, and they
  // differ between regular, bold and italic cuts of the same family.
  const boxCache = new Map();
  setBoxMetrics((st) => {
    const family = families[st.font] ?? fontMetrics(st.font).family;
    const key = cssFont(st, family);
    if (!boxCache.has(key)) {
      const ctx = ctxFor();
      ctx.font = key;
      const m = ctx.measureText('Hxpq');
      boxCache.set(key, { ascent: m.fontBoundingBoxAscent, descent: m.fontBoundingBoxDescent });
    }
    return boxCache.get(key);
  });

  const cache = new Map();
  setMeasurer((text, st) => {
    const family = families[st.font] ?? fontMetrics(st.font).family;
    const key = cssFont(st, family);
    const ctx = ctxFor();
    if (ctx.font !== key) ctx.font = key;
    // cache the per-style space width; strings themselves are cheap enough
    const w = ctx.measureText(text).width;
    return w / scale;
  });

  // Re-register each known font with the BROWSER's vertical metrics.
  //
  // Two different "ascents" matter and confusing them puts every line a
  // fraction of a pixel off the grid:
  //   • INK ascent (actualBoundingBoxAscent) — how tall the letters draw.
  //   • FONT BOX ascent (fontBoundingBoxAscent) — what CSS uses to place the
  //     baseline inside a line box. Half-leading is (lineHeight − (A+D))/2,
  //     NOT (lineHeight − fontSize)/2.
  for (const [name, family] of Object.entries(families)) {
    const ctx = ctxFor();
    ctx.font = `100px ${family}`;
    const m = ctx.measureText('Hxpq');
    const capHeight = (ctx.measureText('H').actualBoundingBoxAscent ?? 71) / 100;
    const xHeight = (ctx.measureText('x').actualBoundingBoxAscent ?? 52) / 100;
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
      family, widths, fallbackWidth: widths.n ?? 500,
      capHeight, xHeight, descent, boxAscent, boxDescent,
    });
  }
}

// Measure a container and hand back a page size in geviert units.
export function pageFromElement(el, { scale = 1 } = {}) {
  const r = el.getBoundingClientRect();
  return { w: r.width / scale, h: r.height / scale };
}
