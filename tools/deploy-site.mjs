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
execFileSync('node', ['tools/build-artifact.mjs', 'site/public/book.html', '--embed'], { stdio: 'inherit' });
// THE FIELD, both editions. Plates are served as files here, not inlined.
execFileSync('node', ['tools/build-field.mjs', 'site/public/field-a.html', '--edition=A', '--embed'], { stdio: 'inherit' });
execFileSync('node', ['tools/build-field.mjs', 'site/public/field-b.html', '--edition=B', '--embed'], { stdio: 'inherit' });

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
  ['/field-a.html', 'text/html'],
  ['/field-b.html', 'text/html'],
  ['/field-plates/plate-03.jpg', 'image/jpeg'],
  ['/plates/stilleven-a.jpg', 'image/jpeg'],
  ['/pdf/stilleven.pdf', 'application/pdf'],
];
let failed = 0;
for (const [path, type] of checks) {
  const res = await fetch(BASE + path, { cache: 'no-store', redirect: 'follow' });
  const ct = res.headers.get('content-type') ?? '';
  const ok = res.ok && ct.startsWith(type);
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${path}  ${res.status}  ${ct}`);
}
if (failed) { console.error(`${failed} live check(s) failed`); process.exit(1); }
console.log(`\n${BASE} — live`);
