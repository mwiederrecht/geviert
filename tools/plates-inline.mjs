// Six of the STILLEVEN plates, small enough to live inside an Artifact.
//
// An Artifact runs under a strict CSP: no external image may load, so every
// picture must be a data URI in the page itself. These are downscaled hard —
// they are shown a few hundred pixels wide at most, and the point of the demo
// is where the picture SITS, not what it is made of.
//
//   node tools/plates-inline.mjs > tools/plates.json

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const PICK = [1, 4, 7, 11, 15, 19];
const SRC = 'examples/out/book/plates';
const tmp = mkdtempSync(join(tmpdir(), 'plates-'));

const out = PICK.map((n) => {
  const src = join(SRC, `plate-${String(n).padStart(2, '0')}.jpg`);
  const dst = join(tmp, `${n}.jpg`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', 'scale=360:-2', '-q:v', '6', dst]);
  const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v',
    '-show_entries', 'stream=width,height', '-of', 'csv=p=0', dst]).toString().trim().split(',').map(Number);
  const b64 = readFileSync(dst).toString('base64');
  return { plate: n, aspect: +(w / h).toFixed(4), href: 'data:image/jpeg;base64,' + b64 };
});

rmSync(tmp, { recursive: true, force: true });
writeFileSync('tools/plates.json', JSON.stringify(out));
const kb = Math.round(out.reduce((a, p) => a + p.href.length, 0) / 1024);
console.error(`${out.length} plates, ${kb} KB of data URI`);
