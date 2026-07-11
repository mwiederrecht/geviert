// Build and deploy the showcase to geviert.melissawiederrecht.com.
//
//   npm run site        (build only, serve site/public yourself)
//   npm run deploy      (build + push to Cloudflare Pages)
//
// The Pages project is `geviert`; the custom domain and its CNAME already exist.
// Token: C:\Development\.cf_token_melissawiederrecht.com.txt
//
// Assets here are content-addressed by nothing at all — book.html, the plates
// and the PDFs are stable names. That is safe because index.html references
// them by path and Pages serves them with correct content types; the versioned
// staging dance qurtuba needs is for ES module imports, which this site has none of.

import { execFileSync, execSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const TOKEN_PATH = 'C:/Development/.cf_token_melissawiederrecht.com.txt';
const BASE = 'https://geviert.melissawiederrecht.com';

const run = (cmd) => execSync(cmd, { stdio: 'inherit' });

run('npm run build');
// THE FIELD, both editions. Plates are served as files here, not inlined.
execFileSync('node', ['tools/build-field.mjs', 'site/public/field-a.html', '--edition=A', '--embed'], { stdio: 'inherit' });
execFileSync('node', ['tools/build-field.mjs', 'site/public/field-b.html', '--edition=B', '--embed'], { stdio: 'inherit' });
execFileSync('node', ['tools/build-site.mjs'], { stdio: 'inherit' });

// ── the em-dash gate ──
// House rule: no em dashes anywhere a visitor can read. The gate scans every
// built page and refuses to deploy if one slipped in, with file and context.
{
  const { readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const offenders = [];
  const walk = (dir) => {
    for (const f of readdirSync(dir)) {
      const full = join(dir, f);
      if (statSync(full).isDirectory()) { walk(full); continue; }
      if (!/\.(html|css|js|svg)$/.test(f)) continue;
      const text = readFileSync(full, 'utf8');
      let i = text.indexOf('—');
      while (i !== -1) {
        offenders.push(`${full}: …${text.slice(Math.max(0, i - 40), i + 40).replace(/\s+/g, ' ')}…`);
        i = text.indexOf('—', i + 1);
      }
    }
  };
  walk('site/public');
  if (offenders.length) {
    console.error(`EM-DASH GATE: ${offenders.length} found, deploy refused:`);
    for (const o of offenders.slice(0, 20)) console.error('  ' + o);
    process.exit(1);
  }
  console.log('em-dash gate: clean');
}

if (process.argv.includes('--build-only')) process.exit(0);

if (!existsSync(TOKEN_PATH)) {
  console.error(`No Cloudflare token at ${TOKEN_PATH}`);
  process.exit(1);
}
execSync('npx wrangler pages deploy site/public --project-name geviert --branch main --commit-dirty=true', {
  stdio: 'inherit',
  env: { ...process.env, CLOUDFLARE_API_TOKEN: readFileSync(TOKEN_PATH, 'utf8').trim() },
});

// Verify the LIVE custom domain, not the *.pages.dev deployment URL: the
// domain is what anyone will actually visit, and it can lag or misroute.
const checks = [
  ['/', 'text/html'],
  ['/canon', 'text/html'],
  ['/concepts/taste', 'text/html'],
  ['/the-field', 'text/html'],
  ['/geviert.js', 'javascript'],
  ['/field-a.html', 'text/html'],
  ['/field-b.html', 'text/html'],
  ['/field-plates/plate-03.jpg', 'image/jpeg'],
  ['/plates/stilleven-a.jpg', 'image/jpeg'],
  ['/pdf/stilleven.pdf', 'application/pdf'],
];
// Pages serves its HTML fallback for fresh assets during a short warm-up
// window after each deploy (the bug that once bit the qurtuba site). A wrong
// content type right after deploying is usually that window, so retry with
// backoff before calling it a failure.
let failed = 0;
for (const [path, type] of checks) {
  let ok = false, res, ct = '';
  for (let attempt = 0; attempt < 5 && !ok; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 4000 * attempt));
    res = await fetch(BASE + path, { cache: 'no-store', redirect: 'follow' });
    ct = res.headers.get('content-type') ?? '';
    ok = res.ok && ct.includes(type);
  }
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${path}  ${res.status}  ${ct}`);
}
if (failed) { console.error(`${failed} live check(s) failed`); process.exit(1); }
console.log(`\n${BASE} — live`);
