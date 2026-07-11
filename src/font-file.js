// Register a real font FILE at runtime — the front door for fonts.
//
//   import { registerFontFile } from 'geviert/font-file';
//   await registerFontFile('inter', './Inter-Regular.ttf');            // node
//   await registerFontFile('inter', arrayBuffer, { embed: true });     // browser
//   style(9, 3, { font: 'inter' })
//
// This replaces the offline ritual (tools/font-metrics.mjs → a generated
// module) with one call. Parsing is done by opentype.js, an OPTIONAL peer in
// the same pattern as `hyphen` and `pretext`: the core stays dependency-free,
// and this module refuses helpfully when the peer is absent.
//
// `embed: true` carries the font itself as a data URI, so SVG output is
// self-contained (fontFaceCSS() will emit the @font-face). Without it, only
// the metrics are registered and the rendering environment must have the face
// installed — which is fine for print via a local browser, and wrong for SVGs
// that travel.

import { registerFont } from './type.js';

let opentype = null;
async function engine() {
  if (opentype) return opentype;
  try {
    const mod = await import('opentype.js');
    opentype = mod.default ?? mod;
    return opentype;
  } catch {
    throw new Error(
      "registerFontFile needs the optional peer 'opentype.js' — npm i opentype.js\n" +
      '(the core library stays zero-dependency; font-file parsing is opt-in)');
  }
}

const FORMATS = { otf: 'opentype', woff: 'woff', woff2: 'woff2', ttf: 'truetype' };
const MIMES = { opentype: 'font/otf', woff: 'font/woff', woff2: 'font/woff2', truetype: 'font/ttf' };

export async function registerFontFile(name, source, { embed = false, family = null } = {}) {
  const ot = await engine();

  // source: a path (node), an ArrayBuffer/TypedArray (browser fetch), or a URL string
  let bytes;
  if (typeof source === 'string') {
    if (typeof process !== 'undefined' && process.versions?.node && !/^https?:/.test(source)) {
      const { readFileSync } = await import('node:fs');
      bytes = readFileSync(source);
    } else {
      const res = await fetch(source);
      if (!res.ok) throw new Error(`registerFontFile: fetch ${res.status} for ${source}`);
      bytes = new Uint8Array(await res.arrayBuffer());
    }
  } else if (source instanceof ArrayBuffer) {
    bytes = new Uint8Array(source);
  } else {
    bytes = source; // TypedArray / Buffer
  }
  const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const font = (ot.parse ?? ot.default?.parse)(ab);
  const upm = font.unitsPerEm;

  const widths = {};
  for (let code = 32; code < 127; code++) {
    const ch = String.fromCharCode(code);
    const glyph = font.charToGlyph(ch);
    if (glyph && glyph.advanceWidth != null) widths[ch] = Math.round((glyph.advanceWidth / upm) * 1000);
  }
  // the Latin-1 supplement earns its keep in any European text
  for (let code = 160; code < 256; code++) {
    const ch = String.fromCharCode(code);
    const glyph = font.charToGlyph(ch);
    if (glyph && glyph.advanceWidth != null && glyph.index !== 0) {
      widths[ch] = Math.round((glyph.advanceWidth / upm) * 1000);
    }
  }

  const os2 = font.tables.os2 ?? {};
  const names = font.names ?? {};
  const trueFamily = family
    ?? names.preferredFamily?.en ?? names.fontFamily?.en
    ?? Object.values(names.preferredFamily ?? {})[0]
    ?? Object.values(names.fontFamily ?? {})[0]
    ?? name;

  let dataUri, format = 'truetype';
  if (embed) {
    // sniff the container: WOFF2/WOFF magic, else OTF vs TTF by sfnt version
    const u8 = new Uint8Array(ab, 0, 4);
    const magic = String.fromCharCode(...u8);
    format = magic === 'wOF2' ? 'woff2' : magic === 'wOFF' ? 'woff'
      : magic === 'OTTO' ? 'opentype' : 'truetype';
    let b64;
    if (typeof Buffer !== 'undefined') b64 = Buffer.from(ab).toString('base64');
    else b64 = btoa(String.fromCharCode(...new Uint8Array(ab)));
    dataUri = `data:${MIMES[format]};base64,${b64}`;
  }

  // PANOSE digit two is the serif classification: 11-15 are the sans styles.
  // (The container format says nothing about serifs; this does, imperfectly.)
  const sans = (os2.panose?.[1] ?? 0) >= 11;
  registerFont(name, {
    family: `'${trueFamily}', ${sans ? 'sans-serif' : 'serif'}`,
    capHeight: (os2.sCapHeight ?? font.tables.hhea.ascender * 0.9) / upm,
    xHeight: (os2.sxHeight ?? upm * 0.5) / upm,
    descent: Math.abs(font.tables.hhea.descender) / upm,
    fallbackWidth: widths.n ?? 500,
    widths,
    dataUri,
    format,
  });
  return { name, family: trueFamily, glyphs: Object.keys(widths).length };
}
