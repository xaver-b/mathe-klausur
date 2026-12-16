// Screenshot des Wahr/Falsch-Fragetyps: node tests/shot-wf.mjs
import { chromium } from 'playwright';
import * as yaml from 'js-yaml';
import fs from 'node:fs';
const quiz = yaml.load(fs.readFileSync('content/themen/ii2.yaml', 'utf8')).quiz;
const n = quiz.findIndex((q) => q.schaubild && q.typ === 'wahrfalsch' && q.frage.includes("f''"));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2 });
await page.goto(`http://localhost:5173/#/quiz/ii2/${n}`);
await page.waitForSelector('.q-plot svg path.curve');
await page.click('.tf-btn[data-v="0"]');
await page.waitForTimeout(300);
fs.mkdirSync('screenshots', { recursive: true });
await page.screenshot({ path: 'screenshots/ipad-wahrfalsch-1.png' });
await page.click(`.reason[data-k="${quiz[n].grund}"]`);
await page.waitForSelector('.fb');
await page.waitForTimeout(500);
await page.screenshot({ path: 'screenshots/ipad-wahrfalsch-2.png', fullPage: true });
await browser.close();
