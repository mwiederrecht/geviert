// The plates for THE FIELD: twenty works of the constructive avant-garde,
// fetched from Wikimedia Commons. Every artist here died before 1945, so the
// works are in the public domain, and a faithful photographic reproduction of a
// public-domain two-dimensional work carries no new copyright. We take only
// files Commons itself marks public domain, and we record the credit.
//
//   node tools/field-plates.mjs         → examples/field/plates/*.jpg + credits.json
//
// The pictures are not decoration. This is a book about the grid, and these are
// the paintings in which the rectangle first stopped being a container.

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const UA = 'GeviertBook/1.0 (typesetting research)';
const API = 'https://commons.wikimedia.org/w/api.php';
const OUT = 'examples/field/plates';
mkdirSync(OUT, { recursive: true });

// plate → search term. Assigned to chapters in the text.
const WANT = [
  ['01', 'Malevich Suprematism 1915 painting'],
  ['02', 'Lissitzky Proun'],
  ['03', 'Malevich Black Square 1915 Tretyakov'],
  ['04', 'Mondrian composition red blue yellow'],
  ['05', 'Lissitzky Of Two Squares 1922'],
  ['06', 'Lyubov Popova painterly architectonic'],
  ['07', 'Theo van Doesburg Composition'],
  ['08', 'Sophie Taeuber-Arp composition vertical horizontal'],
  ['09', 'Malevich Suprematist Composition 1916'],
  ['10', 'Theo van Doesburg counter composition'],
  ['11', 'Lissitzky Beat the Whites with the Red Wedge'],
  ['12', 'Kandinsky composition 1923'],
  ['13', 'Mondrian composition with grid'],
  ['14', 'Lyubov Popova Space Force Construction'],
  ['15', 'Malevich Suprematism 1917'],
  ['16', 'Sophie Taeuber-Arp vertical horizontal composition'],
  ['17', 'Theo van Doesburg arithmetic composition'],
  ['18', 'Lissitzky Proun 19D'],
  ['19', 'Kandinsky on white II'],
  ['20', 'Mondrian tableau composition 1921'],
];

const strip = (s) => (s ? String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Commons will rate-limit a burst, and it is right to. Back off and retry
// rather than hammering someone else's free archive.
async function polite(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.ok && r.status !== 429) return r;
    await sleep(1500 * (i + 1) * (i + 1));
  }
  return null;
}

async function search(term, limit = 12) {
  const url = API + '?' + new URLSearchParams({
    format: 'json', action: 'query', generator: 'search', gsrnamespace: '6',
    gsrsearch: term, gsrlimit: String(limit), prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
  });
  const r = await polite(url);
  if (!r) return [];
  const j = await r.json();
  return Object.values(j.query?.pages ?? {}).map((p) => {
    const ii = p.imageinfo?.[0] ?? {};
    const m = ii.extmetadata ?? {};
    return {
      file: p.title.replace(/^File:/, ''),
      w: ii.width, h: ii.height,
      licence: strip(m.LicenseShortName?.value),
      artist: strip(m.Artist?.value),
      title: strip(m.ObjectName?.value),
      credit: strip(m.Credit?.value),
    };
  });
}

const isPD = (r) => /public domain/i.test(r.licence);
const bigEnough = (r) => r.w >= 700 && r.h >= 500;
const isPhoto = (r) => /\.(jpg|jpeg|png)$/i.test(r.file);

const credits = [];
const taken = new Set();

for (const [n, term] of WANT) {
  const dst = join(OUT, `plate-${n}.jpg`);
  await sleep(700);
  const rows = (await search(term)).filter((r) => isPD(r) && bigEnough(r) && isPhoto(r) && !taken.has(r.file));
  if (!rows.length) { console.warn(`plate ${n}: nothing public domain for "${term}"`); continue; }
  const pick = rows[0];
  taken.add(pick.file);

  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(pick.file)}?width=900`;
  const res = await polite(url);
  if (!res) { console.warn(`plate ${n}: could not fetch ${pick.file}`); continue; }
  writeFileSync(dst, Buffer.from(await res.arrayBuffer()));
  await sleep(400);

  // strip metadata, cap the long edge, recompress — these are shown a few
  // hundred pixels wide and the book carries all twenty at once
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', dst,
    '-vf', "scale='min(760,iw)':-2", '-q:v', '5', '-map_metadata', '-1', dst + '.tmp.jpg']);
  execFileSync('cmd', ['/c', 'move', '/y', dst.replace(/\//g, '\\') + '.tmp.jpg', dst.replace(/\//g, '\\')],
    { stdio: 'ignore' });

  const dim = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v',
    '-show_entries', 'stream=width,height', '-of', 'csv=p=0', dst]).toString().trim().split(',').map(Number);

  credits.push({ plate: +n, file: pick.file, artist: pick.artist, title: pick.title,
                 licence: pick.licence, aspect: +(dim[0] / dim[1]).toFixed(4) });
  console.log(`plate ${n}  ${dim[0]}x${dim[1]}  ${pick.licence.padEnd(14)}  ${pick.file.slice(0, 62)}`);
}

writeFileSync(join(OUT, 'credits.json'), JSON.stringify(credits, null, 1));
console.log(`\n${credits.length} plates, all public domain. Credits: ${join(OUT, 'credits.json')}`);
