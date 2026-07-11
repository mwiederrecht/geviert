// Plates for THE NUMERAL: the history of the figures, in public-domain works.
//
//   node tools/numeral-plates.mjs   → examples/numeral/plates/*.jpg + credits.json
//
// PD-only, credit recorded, every plate looked at before it is trusted —
// free-text search on Commons once returned an astronaut for Kandinsky.

import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const UA = 'GeviertBook/1.0 (typesetting research)';
const API = 'https://commons.wikimedia.org/w/api.php';
const OUT = 'examples/numeral/plates';
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const WANT = [
  ['01', 'Rechnung auff der linihen 1525 Adam Ries'],     // the reckoning-master's book
  ['02', 'EB1911 Tally tally stick'],                      // exchequer tallies, engraved
  ['03', 'Turner Burning of the Houses of Lords and Commons'],
  ['04', 'Liber abaci Fibonacci manuscript'],
  ['05', 'Gregor Reisch Margarita Philosophica arithmetica'],
  ['06', 'Jacopo de Barbari Luca Pacioli portrait'],
  ['07', 'Albrecht Dürer Melencolia I engraving'],
  ['09', 'Caslon specimen 1734'],
];

const strip = (s) => (s ? String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '');

async function polite(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.ok && r.status !== 429) return r;
    await sleep(1800 * (i + 1) * (i + 1));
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
    return { file: p.title.replace(/^File:/, ''), w: ii.width, h: ii.height,
      licence: strip(m.LicenseShortName?.value), artist: strip(m.Artist?.value),
      title: strip(m.ObjectName?.value) };
  });
}

const isPD = (r) => /public domain/i.test(r.licence);
const usable = (r) => r.w >= 560 && r.h >= 380 && /\.(jpe?g|png)$/i.test(r.file);

const credits = [];
const taken = new Set();

for (const [n, term] of WANT) {
  await sleep(900);
  const rows = (await search(term)).filter((r) => isPD(r) && usable(r) && !taken.has(r.file));
  if (!rows.length) { console.warn(`plate ${n}: nothing PD for "${term}"`); continue; }
  const pick = rows[0];
  taken.add(pick.file);

  const dst = join(OUT, `plate-${n}.jpg`);
  const res = await polite(`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(pick.file)}?width=1000`);
  if (!res) { console.warn(`plate ${n}: fetch failed`); continue; }
  writeFileSync(dst, Buffer.from(await res.arrayBuffer()));
  await sleep(500);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', dst, '-vf', "scale='min(900,iw)':-2",
    '-q:v', '4', '-map_metadata', '-1', dst + '.t.jpg']);
  execFileSync('cmd', ['/c', 'move', '/y', (dst + '.t.jpg').replace(/\//g, '\\'), dst.replace(/\//g, '\\')], { stdio: 'ignore' });
  const dim = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v',
    '-show_entries', 'stream=width,height', '-of', 'csv=p=0', dst]).toString().trim().split(',').map(Number);
  credits.push({ plate: +n, file: pick.file, artist: pick.artist, title: pick.title,
    licence: pick.licence, aspect: +(dim[0] / dim[1]).toFixed(4) });
  console.log(`plate ${n}  ${dim[0]}x${dim[1]}  ${pick.file.slice(0, 64)}`);
}
writeFileSync(join(OUT, 'credits.json'), JSON.stringify(credits, null, 1));
console.log(`\n${credits.length} plates`);
