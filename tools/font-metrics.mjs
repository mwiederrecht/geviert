// Extract geviert font metrics from a real TTF/OTF/WOFF and emit a
// registerFont() call (optionally embedding the file as a data URI).
//
//   npm i -D opentype.js
//   node tools/font-metrics.mjs path/to/Font.ttf myfont --embed > myfont.js
//
// Then in your code:  import './myfont.js'  and  style(9, 3, { font: 'myfont' })

import { readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

const [file, name, ...flags] = process.argv.slice(2);
if (!file || !name) {
  console.error('usage: node tools/font-metrics.mjs <font file> <name> [--embed]');
  process.exit(1);
}

const mod = await import('opentype.js').catch(() => {
  console.error('opentype.js not installed — run: npm i -D opentype.js');
  process.exit(1);
});
const opentype = mod.default ?? mod;
const parse = opentype.parse ?? mod.parse;

const buf = readFileSync(file);
const font = parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const upm = font.unitsPerEm;

const widths = {};
for (let code = 32; code < 127; code++) {
  const ch = String.fromCharCode(code);
  const glyph = font.charToGlyph(ch);
  if (glyph && glyph.advanceWidth != null) widths[ch] = Math.round((glyph.advanceWidth / upm) * 1000);
}

const os2 = font.tables.os2 ?? {};
const capHeight = (os2.sCapHeight ?? font.tables.hhea.ascender * 0.9) / upm;
const xHeight = (os2.sxHeight ?? upm * 0.5) / upm;
const descent = Math.abs(font.tables.hhea.descender) / upm;
// Prefer the font's own family name; a filename ("ARIALN") is not a CSS family
// and silently falls back to a wider face at render time.
const names = font.names ?? {};
const family =
  names.preferredFamily?.en ?? names.fontFamily?.en ??
  names.preferredFamily?.[Object.keys(names.preferredFamily ?? {})[0]] ??
  names.fontFamily?.[Object.keys(names.fontFamily ?? {})[0]] ??
  basename(file, extname(file));
if (!names.fontFamily?.en && !names.preferredFamily?.en) {
  console.error(`warning: no English family name in ${basename(file)}; using "${family}" — verify it is a real CSS family`);
}

let dataUri = 'undefined';
let format = 'truetype';
if (flags.includes('--embed')) {
  const ext = extname(file).toLowerCase();
  format = ext === '.otf' ? 'opentype' : ext === '.woff' ? 'woff' : ext === '.woff2' ? 'woff2' : 'truetype';
  const mime = format === 'woff2' ? 'font/woff2' : format === 'woff' ? 'font/woff' : 'font/ttf';
  dataUri = JSON.stringify(`data:${mime};base64,${buf.toString('base64')}`);
}

console.log(`// Generated from ${basename(file)} (${family}, ${upm} upm)
import { registerFont } from 'geviert';

registerFont(${JSON.stringify(name)}, {
  family: ${JSON.stringify(family + ', sans-serif')},
  capHeight: ${capHeight.toFixed(4)},
  xHeight: ${xHeight.toFixed(4)},
  descent: ${descent.toFixed(4)},
  fallbackWidth: ${widths.n ?? 500},
  widths: ${JSON.stringify(widths)},
  dataUri: ${dataUri},
  format: ${JSON.stringify(format)},
});
`);
