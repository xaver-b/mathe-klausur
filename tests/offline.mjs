// Prüft die PWA: Service Worker, Manifest und Offline-Betrieb.
// Erst bauen und "npx vite preview --port 4173" starten, dann: node tests/offline.mjs
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:4173/';
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(base);
await page.waitForSelector('.hero');
const manifest = await page.evaluate(async () => {
  const href = document.querySelector('link[rel="manifest"]')?.getAttribute('href');
  return href ? (await fetch(href)).json() : null;
});
console.log('Manifest:', manifest ? `${manifest.name}, ${manifest.display}, ${manifest.icons.length} Icons` : 'FEHLT');
await page.evaluate(() => navigator.serviceWorker.ready);
// warten, bis alle Dateien im Cache liegen
await page.waitForFunction(async () => {
  const keys = await caches.keys();
  for (const k of keys) {
    const c = await caches.open(k);
    if ((await c.keys()).length > 40) return true;
  }
  return false;
}, null, { timeout: 60000 });
await page.reload();
await page.waitForSelector('.hero');
await ctx.setOffline(true);
let ok = true;
for (const hash of ['#/', '#/thema/ii3', '#/quiz/i1/5', '#/klausur']) {
  await page.goto(base + hash).catch(() => {});
  await page.reload();
  const sel = hash.startsWith('#/quiz') ? 'math-field' : hash === '#/klausur' ? '.setup' : hash === '#/' ? '.hero' : '.sheet';
  const found = await page.waitForSelector(sel, { timeout: 15000 }).then(() => true).catch(() => false);
  console.log(`offline ${hash}: ${found ? 'ok' : 'FEHLER'}`);
  ok &&= found;
}
await browser.close();
console.log(errors.length ? 'Fehler: ' + errors.join('; ') : 'Keine Seitenfehler.');
process.exit(ok && manifest && !errors.length ? 0 : 1);
