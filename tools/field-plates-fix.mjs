// Repair specific plates by exact Commons filename.
//
// Free-text search is a blunt instrument on an archive of a hundred million
// files: "Kandinsky on white II" returned a portrait of an astronaut and
// "Mondrian tableau composition 1921" returned a beetle taking off. Both were
// genuinely public domain and genuinely not what the book is about. Pin the
// files by name, and look at what you get.
//
//   node tools/field-plates-fix.mjs

import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const UA = 'GeviertBook/1.0 (typesetting research)';
const API = 'https://commons.wikimedia.org/w/api.php';
const OUT = 'examples/field/plates';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FIX = [
  // 19 was a second copy of the Kandinsky already standing at plate 12, under a
  // different filename. A book does not print the same picture twice.
  ['19', 'Sophie Taeuber-Arp Komposition mit Diagonalen und Kreis.jpg'],
];

const strip = (s) => (s ? String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '');

async function meta(file) {
  const url = API + '?' + new URLSearchParams({
    format: 'json', action: 'query', titles: 'File:' + file,
    prop: 'imageinfo', iiprop: 'url|size|extmetadata',
  });
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  const j = await r.json();
  const p = Object.values(j.query?.pages ?? {})[0];
  const ii = p?.imageinfo?.[0];
  if (!ii) return null;
  const m = ii.extmetadata ?? {};
  return { licence: strip(m.LicenseShortName?.value), artist: strip(m.Artist?.value),
           title: strip(m.ObjectName?.value) };
}

const credits = JSON.parse(readFileSync(join(OUT, 'credits.json'), 'utf8'));

for (const [n, file] of FIX) {
  await sleep(3000);
  const m = await meta(file);
  if (!m) { console.warn(`plate ${n}: no such file`); continue; }
  if (!/public domain/i.test(m.licence)) { console.warn(`plate ${n}: licence is "${m.licence}", skipping`); continue; }

  const res = await fetch(`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=900`,
    { headers: { 'User-Agent': UA } });
  if (!res.ok) { console.warn(`plate ${n}: fetch ${res.status}`); continue; }
  const dst = join(OUT, `plate-${n}.jpg`);
  writeFileSync(dst, Buffer.from(await res.arrayBuffer()));

  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', dst, '-vf', "scale='min(760,iw)':-2",
    '-q:v', '5', '-map_metadata', '-1', dst + '.t.jpg']);
  execFileSync('cmd', ['/c', 'move', '/y', (dst + '.t.jpg').replace(/\//g, '\\'), dst.replace(/\//g, '\\')],
    { stdio: 'ignore' });
  const dim = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v',
    '-show_entries', 'stream=width,height', '-of', 'csv=p=0', dst]).toString().trim().split(',').map(Number);

  const row = { plate: +n, file, artist: m.artist, title: m.title, licence: m.licence,
                aspect: +(dim[0] / dim[1]).toFixed(4) };
  const i = credits.findIndex((c) => c.plate === +n);
  if (i >= 0) credits[i] = row; else credits.push(row);
  console.log(`plate ${n}  ${dim[0]}x${dim[1]}  ${m.licence}  ${file.slice(0, 55)}`);
}

credits.sort((a, b) => a.plate - b.plate);
writeFileSync(join(OUT, 'credits.json'), JSON.stringify(credits, null, 1));

const missing = [];
for (let i = 1; i <= 20; i++) if (!existsSync(join(OUT, `plate-${String(i).padStart(2, '0')}.jpg`))) missing.push(i);
console.log(`\n${credits.length} plates. Missing: ${missing.length ? missing.join(', ') : 'none'}`);
