// Kurztest für die Inhalte vom 17.12. (II.1 Spiegelung, II.2 Fieberkurve, II.3 S. 49) und die Gewichtung im Klausurmodus.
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

// Klausur: Fieber- und Spiegelungsaufgaben kommen häufiger, aber unmarkiert und höchstens eine pro Gruppe
const gruppe = Object.fromEntries(yaml.load(fs.readFileSync('content/klausur.yaml', 'utf8')).aufgaben.filter((k) => k.gruppe).map((k) => [k.einleitung.slice(0, 25), k.gruppe]));
await page.goto(base + '#/klausur');
await page.waitForSelector('.draw');
await page.click('[data-opt="n"] [data-v="3"]');
const hits = { fieber: 0, spiegelung: 0 };
const ZIEH = 100;
for (let r = 0; r < ZIEH; r++) {
  const sel = await page.evaluate(() => JSON.parse(JSON.stringify(window.__lastDraw ?? null)));
  if (!sel) { bad.push('Ziehung nicht auslesbar'); break; }
  const g = sel.map((k) => k.gruppe).filter(Boolean);
  if (new Set(g).size !== g.length) bad.push(`Ziehung ${r}: zwei Aufgaben derselben Gruppe`);
  g.forEach((x) => hits[x]++);
  if (sel.length !== 3) bad.push(`Ziehung ${r}: ${sel.length} Aufgaben`);
  await page.click('#reroll');
}
if (/sicher/i.test(await page.locator('main').innerText())) bad.push('Markierung "sicher" sichtbar');
if (hits.fieber < 70 || hits.fieber > 97) bad.push(`Fieber in ${hits.fieber} von ${ZIEH} Ziehungen`);
if (hits.spiegelung < 50 || hits.spiegelung > 88) bad.push(`Spiegelung in ${hits.spiegelung} von ${ZIEH} Ziehungen`);
console.log(`Klausur: ${ZIEH} Ziehungen, Fieber ${hits.fieber}x, Spiegelung ${hits.spiegelung}x`);
await page.click('[data-opt="level"] [data-v="schwer"]');
await page.click('#start');
await page.waitForSelector('.paper .task');
if (await katexErr()) bad.push('Klausurblatt: KaTeX-Fehler');

await browser.close();
console.log(errors.length ? 'Konsolenfehler: ' + errors.slice(0, 3).join(' | ') : 'Keine Konsolenfehler');
console.log(bad.length ? 'FEHLER:\n' + bad.join('\n') : 'Alles ok');
process.exit(bad.length || errors.length ? 1 : 0);
