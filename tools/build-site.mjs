// Assemble the showcase from page bodies + one shared shell (rail, css, meta).
//
//   node tools/build-site.mjs        → site/public/*.html
//
// Each body lives in site/pages/<name>.html and begins with a comment line:
//   <!-- title: The canon | nav: canon -->
// The shell provides the sidebar; `nav:` marks which entry is current. Pages
// are plain HTML fragments, scripts and all, so a concept page is just its
// own demo. The library bundle is copied to /geviert.js for the demos.

import { readFileSync, writeFileSync, readdirSync, copyFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import '../examples/fonts/georgia.js';
import { style, measure, sizeForMeasure } from '../src/index.js';

// ── the site's own typography, computed by the library it presents ──
// The prose face is Georgia at 17px. The library decides the rest:
//   line   whole pixels, no fractional leading (no half lines, MB pp.58-59)
//   measure the width at which 17px Georgia carries ~11 words a line
//           (long-text norm, MB pp.30-31), measured from the font's own
//           metrics rather than guessed in ch units
//   rhythm  section spacing in whole lines of that leading
// One measure, everywhere: every paragraph on the site shares it.
const BODY = style(17, 11, { font: 'georgia' });          // 28px line
// the probe is the site's own register of prose, so the average word is honest
const PROBE = 'Swiss grid systems compiled into executable rules, so that layouts can be counted, scored, sampled, and rerolled against the canon';
const avgWord = (measure(PROBE, BODY) + measure(' ', BODY)) / PROBE.split(' ').length;
const MEASURE = Math.round(avgWord * 10);                  // the 10-word norm, MB pp.30-31
const TOKENS = `:root {
  --lh: ${BODY.lineHeight}px;
  --measure: ${MEASURE}px;
  --m1: ${BODY.lineHeight}px; --m2: ${BODY.lineHeight * 2}px; --m3: ${BODY.lineHeight * 3}px;
}
body { font-size: ${BODY.size}px; line-height: ${BODY.lineHeight}px; }
p, .lede { max-width: var(--measure); }
section { padding-block: var(--m3); }
h1, h2 { margin-bottom: var(--m1); }
`;

const PAGES = 'site/pages';

// ── the documentation page is generated from types/index.d.ts, the same file
// npm ships: the reference cannot drift from the code because it IS the
// declaration of the code, split at its section rules and set verbatim ──
{
  const dts = readFileSync('types/index.d.ts', 'utf8');
  const parts = dts.split(/^\/\/ ── (.+?) ─+$/m);
  let sections = '';
  for (let i = 1; i < parts.length; i += 2) {
    const title = parts[i].trim();
    const code = parts[i + 1].trim()
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const id = title.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
    sections += `
  <section id="${id}">
    <h2>${title[0].toUpperCase() + title.slice(1)}</h2>
    <pre><code>${code}</code></pre>
  </section>`;
  }
  const toc = [...dts.matchAll(/^\/\/ ── (.+?) ─+$/gm)]
    .map((m) => { const t = m[1].trim(); const id = t.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
      return `<a href="#${id}">${t}</a>`; }).join(' · ');
  const body = `<!-- title: Documentation | nav: docs -->
<section style="padding-bottom: var(--m1)">
  <p class="label">Documentation</p>
  <h1>The interface, in full.</h1>
  <p>This page is generated from <code>types/index.d.ts</code>, the declaration file the
    package ships. Every function, option and figure field below is the one the compiler
    checks, so this reference and the code agree by construction. Doc comments carry the
    page citations. For worked examples, read the books; for the rules behind the options,
    <a href="/canon">the canon</a>; for the whole account,
    <a href="/manual">the manual</a>.</p>
  <p style="font: 500 12px/1.7 var(--sans); color: var(--quiet)">${toc}</p>
</section>` + sections;
  writeFileSync(join(PAGES, 'docs.html'), body);
}
const OUT = 'site/public';
const css = readFileSync('site/assets/site.css', 'utf8');

// The rail. Order is the reading order; groups are the site's argument.
const NAV = [
  ['The library', [
    ['index', 'Overview', '/'],
    ['docs', 'Documentation', '/docs'],
    ['canon', 'The canon, as code', '/canon'],
    ['books', 'Books it has made', '/books'],
  ]],
  ['The live book', [
    ['manual', 'The Geviert Manual', '/manual-page'],
  ]],
  ['One idea at a time', [
    ['c-measure', 'The column decides the face', '/concepts/measure'],
    ['c-breaking', 'Greedy vs Knuth–Plass', '/concepts/line-breaking'],
    ['c-baseline', 'The baseline is measured', '/concepts/baseline'],
    ['c-taste', 'Taste is a number', '/concepts/taste'],
    ['c-charts', 'The data holds the register', '/concepts/charts'],
  ]],
];

const rail = (current) => `
<aside class="rail">
  <a class="wordmark" href="/">Geviert<span class="quad" aria-hidden="true"></span></a>
  <div class="tag">a page is a constraint</div>
  <nav>
  ${NAV.map(([group, items]) => `<h5>${group}</h5>
  ${items.map(([id, label, href]) =>
    `<a class="nav" href="${href}"${id === current ? ' aria-current="page"' : ''}>${label}</a>`).join('\n  ')}`).join('\n  ')}
  </nav>
  <div class="foot">
    <a href="https://github.com/mwiederrecht/geviert">GitHub</a>
    <a href="https://melissawiederrecht.com">Melissa Wiederrecht</a>
  </div>
</aside>`;

const shell = (title, current, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Geviert</title>
<meta name="description" content="Parameterized graphic design on Swiss grids: Gerstner's programmes and Müller-Brockmann's modular grid as a constraint system.">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect x='9' y='9' width='82' height='82' fill='none' stroke='%23c8102e' stroke-width='11'/></svg>">
<!-- Cloudflare Web Analytics --><script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "d43081c60240487c8d722ad2110480f3"}'></script>
<style>${css}</style>
<style>/* tokens computed by geviert itself: ${MEASURE}px measure ≈ 11 words of Georgia 17/${BODY.lineHeight} */
${TOKENS}</style>
</head>
<body>
${rail(current)}
<main><div class="content">
${body}
<script>
// live-book iframes report their true height; fit them to it
addEventListener('message', (e) => {
  if (e.data?.geviert !== 'h') return;
  for (const f of document.querySelectorAll('.stage iframe')) {
    if (f.contentWindow === e.source) f.style.height = Math.min(Math.max(e.data.h, 320), 1500) + 'px';
  }
});
</script>
<footer class="page-foot">
  <div class="rule-red"></div>
  <p style="max-width:none"><b>Geviert</b>: <i>das Geviert</i>, the em quad, typography's square module,
  from the old German <i>vieren</i>, “to make four.” MIT. Every rule cites its page.</p>
</footer>
</div></main>
</body>
</html>`;

mkdirSync(OUT, { recursive: true });
copyFileSync('dist/geviert.min.js', join(OUT, 'geviert.js'));

let n = 0;
for (const f of readdirSync(PAGES).filter((f) => f.endsWith('.html'))) {
  const src = readFileSync(join(PAGES, f), 'utf8');
  const head = src.match(/<!--\s*title:\s*(.+?)\s*\|\s*nav:\s*(\S+)\s*-->/);
  if (!head) { console.warn(`skip ${f}: no title/nav header`); continue; }
  const body = src.slice(src.indexOf('-->') + 3).trim();
  const name = basename(f, '.html');
  const outPath = name.startsWith('concepts-')
    ? join(OUT, 'concepts', name.replace('concepts-', '') + '.html')
    : join(OUT, name + '.html');
  mkdirSync(join(OUT, 'concepts'), { recursive: true });
  writeFileSync(outPath, shell(head[1], head[2], body));
  n++;
}
console.log(`${n} pages built into ${OUT}`);
