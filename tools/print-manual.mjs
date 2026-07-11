import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => p && existsSync(p));
const browser = await puppeteer.launch({ headless: 'new', executablePath: CHROME });
const page = await browser.newPage();
await page.goto(pathToFileURL(process.cwd() + '/examples/out/manual/_print.html').href, { waitUntil: 'networkidle0' });
await page.waitForFunction(() => document.title === 'READY', { timeout: 120000 });
await new Promise((r) => setTimeout(r, 3000));
await page.pdf({ path: 'examples/out/manual/THE-GEVIERT-MANUAL.pdf', width: '210mm', height: '297mm', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
const first = await page.$('.pg');
await first.screenshot({ path: 'site/public/plates/manual.jpg', type: 'jpeg', quality: 80 });
// a verso/recto spread from the body of the book, for the overview page:
// pick the facing pair with the most pictures on it
const spread = await page.evaluate(() => {
  const pgs = [...document.querySelectorAll('.pg')];
  let best = 4, score = -1;
  const rate = (pg) => {
    const imgs = pg.querySelectorAll('image').length;
    const texts = pg.querySelectorAll('text').length;
    return Math.min(imgs, 2) * 2 + (texts > 80 ? 3 : 0);   // plates AND prose
  };
  for (let i = 4; i + 1 < Math.min(pgs.length, 40); i += 2) {
    const s = rate(pgs[i]) + rate(pgs[i + 1]);
    if (s > score) { score = s; best = i; }
  }
  const wrap = document.createElement('div');
  wrap.id = 'spread'; wrap.style.cssText = 'display:flex;background:#fff;width:420mm';
  wrap.append(pgs[best].cloneNode(true), pgs[best + 1].cloneNode(true));
  document.body.prepend(wrap);
  return best;
});
console.log('spread pages', spread, spread + 1);
const el = await page.$('#spread');
await el.screenshot({ path: 'site/public/plates/manual-spread.jpg', type: 'jpeg', quality: 80 });
await browser.close();
console.log('examples/out/manual/THE-GEVIERT-MANUAL.pdf');
