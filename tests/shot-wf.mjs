// Screenshots von Startseite und Quiz-Baukasten am iPad: node tests/shot-wf.mjs [baseUrl]
import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.argv[2] ?? 'http://localhost:5173/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2 });
await page.addInitScript(() => {
  if (!sessionStorage.getItem('s')) {
    const t = new Date();
    t.setDate(t.getDate() + 9);
    localStorage.setItem('mathe-klausur-v1', JSON.stringify({ theme: 'tafel', examDate: t.toISOString().slice(0, 10), quizTopics: ['ii1', 'ii2', 'ii3'], quizTypes: ['wahrfalsch', 'mc', 'eingabe'], quizCount: 15 }));
    sessionStorage.setItem('s', '1');
  }
});
fs.mkdirSync('screenshots', { recursive: true });
await page.goto(base + '#/');
await page.waitForSelector('.hero');
await page.screenshot({ path: 'screenshots/ipad-start-neu.png' });
await page.goto(base + '#/ueben');
await page.waitForSelector('.builder');
await page.waitForTimeout(300);
await page.screenshot({ path: 'screenshots/ipad-ueben-baukasten.png' });
await browser.close();
