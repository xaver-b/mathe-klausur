// Kurztest nur für die Inhalte vom 17.12. (II.1 Spiegelung, II.2 Fieberkurve, II.3 S. 49) und "kommt sicher dran".
// Aufruf: node tests/neu.mjs [baseUrl]
import { chromium } from 'playwright';
import fs from 'node:fs';
import * as yaml from 'js-yaml';

const base = process.argv[2] ?? 'http://localhost:4173/';
const errors = [], bad = [];
const ids = ['ii1', 'ii2', 'ii3'];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
const wide = () => page.evaluate(() => [...document.querySelectorAll('main *')]
  .filter((e) => e.getBoundingClientRect().right > 391 && !e.closest('.katex-display, .table-wrap, .tabs, svg')).map((e) => (e.textContent || '').slice(0, 40)));
const katexErr = () => page.locator('.katex-error').count();

for (const id of ids) {
  const y = yaml.load(fs.readFileSync(`content/themen/${id}.yaml`, 'utf8'));
  await page.goto(base + `#/thema/${id}`);
  await page.waitForSelector('.sheet');
  await page.evaluate(() => document.querySelectorAll('.fold').forEach((d) => (d.open = true)));
  if ((await wide()).length) bad.push(`${id} Heft zu breit: ${(await wide())[0]}`);
  if (await katexErr()) bad.push(`${id} Heft: KaTeX-Fehler`);
  const over = await page.evaluate(() => [...document.querySelectorAll('.katex-display')].filter((e) => e.scrollWidth > e.clientWidth + 2).map((e) => e.textContent.slice(0, 40)));
  if (over.length) bad.push(`${id} Formel zu breit (scrollbar): ${over.join(' | ')}`);
  for (let n = 0; n < y.quiz.length; n++) {
    await page.goto(base + '#/ueben'); await page.goto(base + `#/quiz/${id}/${n}`);
    await page.waitForSelector('.q-body');
    const q = y.quiz[n];
    if ((await wide()).length) bad.push(`${id} Quiz ${n} zu breit`);
    if (q.typ === 'eingabe') {
      await page.waitForSelector('math-field');
      await page.evaluate((a) => { const mf = document.querySelector('math-field'); mf.value = a; mf.dispatchEvent(new Event('input', { bubbles: true })); }, String(q.answer));
      await page.evaluate(() => document.querySelector('[data-check]').click());
      await page.waitForSelector('.fb');
      if (!(await page.locator('.fb.good').count())) bad.push(`${id} Quiz ${n}: Lösung ${q.answer} nicht erkannt`);
    }
  }
  for (let k = 0; k < y.karten.length; k++) {
    await page.goto(base + '#/ueben'); await page.goto(base + `#/karten/${id}/${k}`);
    await page.waitForSelector('.flashcard'); await page.click('.flashcard'); await page.waitForTimeout(60);
    const o = await page.evaluate(() => [...document.querySelectorAll('.fc-face')].filter((f) => f.scrollHeight > f.clientHeight + 2 || f.scrollWidth > f.clientWidth + 2).length);
    if (o) bad.push(`${id} Karte ${k} zu voll`);
  }
  await page.goto(base + `#/thema/${id}/uebungen`);
  await page.waitForSelector('.exercise');
  const n = await page.locator('.exercise').count();
  if (n !== y.uebungen.length) bad.push(`${id}: ${n} statt ${y.uebungen.length} Übungen`);
  for (let i = 0; i < n; i++) { const ex = page.locator('.exercise').nth(i); for (let s = 0; s < 3; s++) await ex.locator('.reveal').click(); }
  if ((await wide()).length) bad.push(`${id} Übungen zu breit: ${(await wide())[0]}`);
  if (await katexErr()) bad.push(`${id} Übungen: KaTeX-Fehler`);
  console.log(`${id}: ${y.quiz.length} Quiz, ${y.karten.length} Karten, ${n} Übungen geprüft`);
}

// Klausur: "Ganze Klausur" muss immer eine Fieber- und eine Spiegelungsaufgabe enthalten
await page.goto(base + '#/klausur');
await page.waitForSelector('.draw');
for (const nAuf of ['2', '3', '4']) {
  await page.click(`[data-opt="n"] [data-v="${nAuf}"]`);
  for (let r = 0; r < 12; r++) {
    const t = await page.locator('.draw li').allTextContents();
    const badges = await page.locator('.draw-sicher').count();
    if (t.length !== +nAuf || badges !== 2) bad.push(`Ziehung n=${nAuf}: ${t.length} Aufgaben, ${badges} sichere`);
    await page.click('#reroll');
  }
}
await page.click('[data-opt="level"] [data-v="schwer"]');
if ((await page.locator('.draw-sicher').count()) !== 2) bad.push('Schwer: sichere Aufgaben fehlen');
await page.click('#start');
await page.waitForSelector('.paper .task');
if (await katexErr()) bad.push('Klausurblatt: KaTeX-Fehler');
console.log('Klausur: 36 Ziehungen geprüft');

await browser.close();
console.log(errors.length ? 'Konsolenfehler: ' + errors.slice(0, 3).join(' | ') : 'Keine Konsolenfehler');
console.log(bad.length ? 'FEHLER:\n' + bad.join('\n') : 'Alles ok');
process.exit(bad.length || errors.length ? 1 : 0);
