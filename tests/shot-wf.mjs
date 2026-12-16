// Screenshot der Grenzwert-Regel in II.2 am iPad: node tests/shot-wf.mjs [baseUrl]
import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.argv[2] ?? 'http://localhost:5173/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2 });
fs.mkdirSync('screenshots', { recursive: true });
await page.goto(base + '#/thema/ii2');
await page.waitForSelector('.sheet');
await page.evaluate(() => {
  const box = [...document.querySelectorAll('.box-regel')].find((b) => b.textContent.includes('aufschreiben'));
  window.scrollTo(0, box.getBoundingClientRect().top + scrollY - 140);
});
await page.waitForTimeout(300);
await page.screenshot({ path: 'screenshots/ipad-grenzwerte-regel.png' });
await page.goto(base + '#/karten/ii2/9');
await page.waitForSelector('.flashcard');
await page.click('.flashcard');
await page.waitForTimeout(800);
await page.screenshot({ path: 'screenshots/ipad-grenzwerte-karte.png' });
await browser.close();
