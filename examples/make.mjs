// Generates the example gallery into examples/out/:
//   - the three MB reference grids (with baselines)
//   - the Gerstner mobile-grid figure (KG p.61 recreated)
//   - a programme contact sheet: one constraint set, many seeds
// Run: npm run examples

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  presets, mobileGrid, programme, field, align, below, whitespace, renderSVG,
} from '../src/index.js';

const out = join(dirname(fileURLToPath(import.meta.url)), 'out');
mkdirSync(out, { recursive: true });
const save = (name, svg) => { writeFileSync(join(out, name), svg); console.log('  ' + name); };

console.log('grids:');
save('mb8.svg', renderSVG(presets.mb8(), { showBaselines: true, scale: 1.2 }));
save('mb20.svg', renderSVG(presets.mb20(), { showBaselines: true, scale: 1.2 }));
save('mb32.svg', renderSVG(presets.mb32(), { showBaselines: true, scale: 1.2 }));

console.log('mobile grid (KG p.61):');
const capital = mobileGrid({ unit: 10, units: 58, gutter: 2, divisions: [1, 2, 3, 4, 5, 6] });
save('mobile-58.svg', renderSVG(capital, { divisions: [2, 3, 4, 5, 6], scale: 1.1 }));
save('mobile-58-units.svg', renderSVG(capital, { divisions: [4], showUnits: true, scale: 1.1 }));

console.log('programme contact sheet:');
const p = programme({
  grid: presets.mb20(),
  content: {
    headline: { cols: [2, 4], rows: 1 },
    image: { cols: [2, 3], rows: [2, 3] },
    body: { cols: 1, rows: [2, 3] },
    caption: { cols: 1, rows: 1 },
  },
  constraints: [
    field('headline').inBand('top', 1 / 5),
    below('image', 'headline'),
    align('caption', 'image').leftEdge(),
    below('caption', 'image'),
    whitespace().atLeast(0.15),
  ],
});

const seeds = Array.from({ length: 12 }, (_, i) => `edition-${i + 1}`);
const cells = [];
for (const seed of seeds) {
  const layout = p.layout(seed, { pool: 6000 });
  const name = `layout-${seed}.svg`;
  save(name, renderSVG(layout, { showBaselines: false, scale: 1 }));
  cells.push({ seed, name, score: layout.score.toFixed(2) });
}

const html = `<!doctype html>
<meta charset="utf-8">
<title>geviert — contact sheet</title>
<style>
  body { font-family: Helvetica, Arial, sans-serif; background: #f2f2f0; margin: 2rem; }
  h1 { font-size: 1rem; letter-spacing: 0.06em; }
  .sheet { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.2rem; }
  figure { margin: 0; background: white; padding: 0.6rem; box-shadow: 0 1px 3px rgba(0,0,0,0.15); }
  img { width: 100%; height: auto; display: block; }
  figcaption { font-size: 0.7rem; color: #444; margin-top: 0.4rem; display: flex; justify-content: space-between; }
</style>
<h1>GEVIERT — one programme, ${seeds.length} seeds (MB 20-field grid)</h1>
<div class="sheet">
${cells.map((c) => `  <figure><img src="${c.name}" alt="${c.seed}"><figcaption><span>${c.seed}</span><span>score ${c.score}</span></figcaption></figure>`).join('\n')}
</div>
`;
writeFileSync(join(out, 'contact-sheet.html'), html);
console.log('  contact-sheet.html');
