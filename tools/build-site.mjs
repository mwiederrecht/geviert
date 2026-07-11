// Assemble the showcase from page bodies + one shared shell (rail, css, meta).
//
//   node tools/build-site.mjs        → site/public/*.html
//
// Each body lives in site/pages/<name>.html and begins with a comment line:
//   <!-- title: The canon | nav: canon -->
// The shell provides the sidebar; `nav:` marks which entry is current. Pages
// are plain HTML fragments — scripts and all — so a concept page is just its
// own demo. The library bundle is copied to /geviert.js for the demos.

import { readFileSync, writeFileSync, readdirSync, copyFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';

const PAGES = 'site/pages';
const OUT = 'site/public';
const css = readFileSync('site/assets/site.css', 'utf8');

// The rail. Order is the reading order; groups are the site's argument.
const NAV = [
  ['The library', [
    ['index', 'Overview', '/'],
    ['canon', 'The canon, as code', '/canon'],
    ['books', 'Books it has made', '/books'],
    ['colophon', 'Colophon', '/colophon'],
  ]],
  ['Live books', [
    ['the-field', 'The Field · dark', '/the-field'],
    ['edition-b', 'The Field · light', '/edition-b'],
    ['das-programm', 'Das Programm · all type', '/das-programm'],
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
<title>${title} — Geviert</title>
<meta name="description" content="Parameterized graphic design on Swiss grids: Gerstner's programmes and Müller-Brockmann's modular grid as a constraint system.">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23111'/><rect x='18' y='18' width='64' height='64' fill='none' stroke='%23c8102e' stroke-width='7'/></svg>">
<style>${css}</style>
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
  <p style="max-width:none"><b>Geviert</b> — <i>das Geviert</i>, the em quad: typography's square module,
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
