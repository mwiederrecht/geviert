// Print THE FIELD to PDF: compose in a real browser (browser-measured fonts),
// then snapshot the print layout the page builds for itself in --print mode.
//   node tools/print-field.mjs
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => p && existsSync(p));
const src = pathToFileURL(process.cwd() + '/examples/out/field/_print.html').href;
const browser = await puppeteer.launch({ headless: 'new', executablePath: CHROME });
const page = await browser.newPage();
await page.goto(src, { waitUntil: 'networkidle0' });
await page.waitForFunction(() => document.title === 'READY', { timeout: 60000 });
await page.pdf({ path: 'examples/out/field/THE-FIELD.pdf', width: '210mm', height: '297mm', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
const first = await page.$('.pg');
await first.screenshot({ path: 'site/public/plates/field.jpg', type: 'jpeg', quality: 80 });
await browser.close();
console.log('examples/out/field/THE-FIELD.pdf');
