// Fetch public-domain images from Wikimedia Commons, recording licence and
// credit for the colophon. Usage:
//   node tools/commons-fetch.mjs search "eiffel tower construction"
//   node tools/commons-fetch.mjs get "File_name.jpg" out.jpg

import { writeFileSync } from 'node:fs';

const UA = 'GeviertBook/1.0 (typesetting research; contact: local)';
const API = 'https://commons.wikimedia.org/w/api.php';

async function api(params) {
  const url = API + '?' + new URLSearchParams({ format: 'json', ...params });
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`API ${r.status}`);
  return r.json();
}

async function search(term, limit = 8) {
  const j = await api({
    action: 'query', generator: 'search', gsrnamespace: '6',
    gsrsearch: term, gsrlimit: String(limit),
    prop: 'imageinfo', iiprop: 'url|size|extmetadata',
  });
  const pages = j.query?.pages ?? {};
  return Object.values(pages).map((p) => {
    const ii = p.imageinfo?.[0] ?? {};
    const m = ii.extmetadata ?? {};
    return {
      file: p.title.replace(/^File:/, ''),
      w: ii.width, h: ii.height,
      ratio: ii.width && ii.height ? +(ii.width / ii.height).toFixed(2) : null,
      licence: strip(m.LicenseShortName?.value),
      artist: strip(m.Artist?.value),
      date: strip(m.DateTimeOriginal?.value ?? m.DateTime?.value),
      url: ii.url,
    };
  });
}

const strip = (s) => (s ? String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '');

async function get(file, out, width = 1000) {
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`fetch ${r.status} for ${file}`);
  const buf = Buffer.from(await r.arrayBuffer());
  writeFileSync(out, buf);
  return buf.length;
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'search') {
  const rows = await search(a, +(b || 8));
  for (const r of rows) console.log(`${r.ratio ?? '?'}\t${r.licence}\t${r.file}\t${r.artist.slice(0, 40)}`);
} else if (cmd === 'get') {
  const n = await get(a, b);
  console.log(`${b} ${(n / 1024).toFixed(0)}KB`);
} else {
  console.error('usage: search <term> [limit] | get <File.jpg> <out>');
  process.exit(1);
}
