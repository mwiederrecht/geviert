// Evaluate @chenglou/pretext as a measurement/breaking backend for geviert.
//
//   npm run build && npx esbuild node_modules/@chenglou/pretext/dist/layout.js \
//     --bundle --format=iife --global-name=Pretext --outfile=site/public/vendor-pretext.js
//   node tools/pretext-eval.mjs
//
// Three questions, answered with numbers from a real browser:
//   1. AGREEMENT — do its line widths equal canvas measureText (our measurer)
//      for the same font, to a tolerance our 0.013px baselines can live with?
//   2. BREAKING — does its greedy layoutWithLines produce the same lines as our
//      greedy breakLines, given the same width?
//   3. SPEED — prepare once + layout many times, against our measure-per-call.
//
// The verdict prints at the end; the adapter is only worth writing if 1 holds.

import puppeteer from 'puppeteer-core';
import { existsSync, readFileSync } from 'node:fs';

const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe']
  .find((p) => p && existsSync(p));

const PAGE = `<!doctype html><meta charset="utf-8">
<script>${readFileSync('dist/geviert.js', 'utf8')}</script>
<script>${readFileSync('site/public/vendor-pretext.js', 'utf8')}</script>
<body>`;

const browser = await puppeteer.launch({ headless: 'new', executablePath: CHROME });
const page = await browser.newPage();
await page.setContent(PAGE);

const results = await page.evaluate(async () => {
  const G = Geviert;
  await G.useBrowserFonts({ families: { book: 'Georgia, serif', sans: 'Helvetica, Arial, sans-serif' } });

  const SAMPLES = [
    'The em quad is a piece of metal you can hold, and it says nothing.',
    'fi ffl — “quoted” and ﬁnal; Waves, To/from… 1234567890',
    'A space that is the wrong width throws off the fit of everything around it.',
    'Öl früh, Ærø; naïve façade — El Lissitzky’s Proun 19D (1922).',
    'wwwwwwwwww iiiiiiiiii MMMMMMMMMM',
  ];
  const FONTS = [
    { css: '9px Georgia, serif', st: { size: 9, leading: 3, font: 'book' } },
    { css: '12px Georgia, serif', st: { size: 12, leading: 3, font: 'book' } },
    { css: 'bold 15px Helvetica, Arial, sans-serif', st: { size: 15, leading: 5, font: 'sans', weight: 'bold' } },
  ];

  // 1 — width agreement (whole strings, one line, no wrap)
  const widths = [];
  for (const f of FONTS) for (const s of SAMPLES) {
    const ours = G.measure(s, G.style(f.st.size, f.st.leading, { font: f.st.font, weight: f.st.weight }));
    const prep = Pretext.prepare(s, f.css);
    const theirs = Pretext.measureNaturalWidth(prep);
    widths.push({ font: f.css, text: s.slice(0, 24), ours, theirs, diff: Math.abs(ours - theirs) });
  }

  // 2 — breaking agreement (greedy vs greedy at the same measure)
  const para = SAMPLES.join(' ') + ' ' + SAMPLES.join(' ');
  const breaks = [];
  for (const f of FONTS) for (const w of [160, 240, 380]) {
    const st = G.style(f.st.size, f.st.leading, { font: f.st.font, weight: f.st.weight });
    const ours = G.breakLines(para, w, st, { optimal: false });
    const prep = Pretext.prepareWithSegments(para, f.css);
    const theirs = Pretext.layoutWithLines(prep, w, st.lineHeight).lines.map((l) => l.text.trimEnd());
    const same = ours.length === theirs.length && ours.every((l, i) => l === theirs[i]);
    breaks.push({ font: f.css, w, oursN: ours.length, theirsN: theirs.length, same,
      firstDiff: same ? null : ours.findIndex((l, i) => l !== theirs[i]) });
  }

  // 3 — speed: layout the same long paragraph at 60 widths
  const st9 = G.style(9, 3, { font: 'book' });
  const long = para + ' ' + para + ' ' + para;
  let t0 = performance.now();
  for (let w = 120; w < 480; w += 6) G.breakLines(long, w, st9, { optimal: false });
  const oursMs = performance.now() - t0;
  t0 = performance.now();
  const prep = Pretext.prepare(long, '9px Georgia, serif');
  for (let w = 120; w < 480; w += 6) Pretext.layout(prep, w, 12);
  const theirsMs = performance.now() - t0;

  return { widths, breaks, oursMs: +oursMs.toFixed(1), theirsMs: +theirsMs.toFixed(1) };
});

await browser.close();

const worst = results.widths.reduce((a, b) => (b.diff > a.diff ? b : a));
console.log('1. WIDTH AGREEMENT (canvas measureText vs pretext natural width)');
for (const w of results.widths) {
  if (w.diff > 0.01) console.log(`   ${w.diff.toFixed(3)}px  ${w.font}  "${w.text}…"`);
}
console.log(`   worst: ${worst.diff.toFixed(4)}px (${worst.font})`);

console.log('\n2. BREAKING AGREEMENT (greedy vs greedy)');
for (const b of results.breaks) {
  console.log(`   ${b.same ? 'same ' : 'DIFF '} ${String(b.w).padStart(3)}px  ${b.font}  ours=${b.oursN} theirs=${b.theirsN}${b.firstDiff !== null && b.firstDiff >= 0 ? ' first diff at line ' + b.firstDiff : ''}`);
}

console.log(`\n3. SPEED — 60 layouts of a long paragraph`);
console.log(`   ours (measure per call): ${results.oursMs}ms`);
console.log(`   pretext (prepare once):  ${results.theirsMs}ms   (${(results.oursMs / results.theirsMs).toFixed(1)}x)`);
