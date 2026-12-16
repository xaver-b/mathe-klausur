// Screenshots: node tests/screens.mjs [baseUrl] [ausgabeordner]
import { chromium, devices } from 'playwright';
import fs from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4173/';
const out = process.argv[3] ?? 'screenshots';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const now = Date.now();
const day = 86400000;
const items = {};
['e1:k0', 'e1:k1', 'e1:k2', 'e1:q0', 'e1:q1', 'i1:k0', 'i1:k1', 'i1:k2', 'i1:k3', 'i1:q0', 'i1:q1', 'i1:q2', 'i2:k0', 'i3:k0', 'i3:k1'].forEach((id, i) => (items[id] = { box: 1 + (i % 4), due: i % 3 ? now + 2 * day : now - day }));
const seed = (theme, extra = {}) => ({
  theme,
  examDate: new Date(now + 9 * day).toISOString().slice(0, 10),
  items,
  done: {},
  results: [
    { date: '09.12.2026', pts: 24, max: 33, np: 9, scope: 'test', tasks: ['K2', 'K5', 'K8'], minutes: 38 },
    { date: '13.12.2026', pts: 29, max: 34, np: 12, scope: 'alle', tasks: ['K3', 'K11', 'K16'], minutes: 41 },
  ],
  exam: null,
  bestStreak: 7,
  ...extra,
});
const exam = (done) => ({
  ids: ['K2', 'K5', 'K8'],
  scope: 'test',
  level: 'gemischt',
  total: 35 * 60,
  end: now + 27 * 60000 + 14000,
  done,
  left: done ? 7 * 60 : undefined,
  grades: done ? { 'K2:0': 4, 'K2:1': 3, 'K2:2': 3, 'K5:0': 4, 'K5:1': 2 } : {},
  started: now - 8 * 60000,
});

const browser = await chromium.launch();
const errors = [];

async function shoot(prefix, ctxOpts, state, steps) {
  const ctx = await browser.newContext(ctxOpts);
  await ctx.addInitScript((s) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('mathe-klausur-v1', JSON.stringify(s));
      sessionStorage.setItem('seeded', '1');
    }
  }, state);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const go = async (hash, wait) => {
    await page.goto(base + '#/');
    await page.goto(base + hash);
    if (wait) await page.waitForSelector(wait);
    await page.waitForTimeout(500);
  };
  const shot = (name, opts = {}) => page.screenshot({ path: `${out}/${prefix}-${name}.png`, ...opts });
  await steps(page, go, shot, ctx);
  await ctx.close();
}

const ipad = { ...devices['iPad Air'] ?? devices['iPad (gen 7)'], viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2 };
const ipadQuer = { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const handy = { ...devices['iPhone 13'], deviceScaleFactor: 3 };
const laptop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };

const scrollTo = (page, sel, off = 140) => page.evaluate(([s, o]) => window.scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY - o), [sel, off]);

// ===== iPad hochkant =====
await shoot('ipad', ipad, seed('tafel'), async (page, go, shot) => {
  await go('#/', '.hero');
  await shot('01-start');
  await go('#/thema/i1', '.sheet');
  await shot('02-thema-heft');
  await page.click('.fold-beispiel summary');
  await page.waitForTimeout(500);
  await scrollTo(page, '.fold-beispiel');
  await shot('03-thema-beispiel');
  await scrollTo(page, '.explore', 90);
  await page.locator('.param input').fill('-1.2');
  await page.waitForTimeout(200);
  await shot('04-schaubild');
  await go('#/karten/i3/10', '.flashcard');
  await page.click('.flashcard');
  await page.waitForTimeout(700);
  await shot('05-karteikarte');
  await go('#/quiz/i3/7', '.match');
  await page.click('.m-item.left[data-l="0"]');
  await page.click('.m-item.right[data-r="0"]');
  await page.click('.m-item.left[data-l="1"]');
  await shot('06-quiz-zuordnen');
  await go('#/quiz/i6/10', 'math-field');
  await page.waitForTimeout(800);
  await page.keyboard.type('20(5x-2)^3');
  await page.waitForTimeout(300);
  await shot('07-quiz-mathe-tastatur');
  await page.locator('.ML__keyboard .action', { hasText: 'OK' }).first().click();
  await page.waitForSelector('.fb');
  await page.waitForTimeout(400);
  await shot('08-quiz-rueckmeldung');
  await go('#/quiz/i2/6', '.cloze');
  await page.click('.gap[data-g="0"]');
  await page.click('.chips .chip[data-k="1"]');
  await shot('09-quiz-lueckentext');
  await go('#/klausur', '.setup');
  await shot('10-klausur-einstellungen');
});
await shoot('ipad', ipad, seed('tafel', { exam: exam(false) }), async (page, go, shot) => {
  await go('#/klausur/blatt', '.paper');
  await shot('11-klausurblatt');
});
await shoot('ipad', ipad, seed('tafel', { exam: exam(true) }), async (page, go, shot) => {
  await go('#/klausur/blatt', '.paper');
  await scrollTo(page, '.task:nth-of-type(2)', 160);
  await shot('12-klausur-bewerten');
});
for (const theme of ['schwarz', 'hell']) {
  await shoot('ipad', ipad, seed(theme), async (page, go, shot) => {
    await go('#/', '.hero');
    await shot(`13-start-${theme}`);
    await go('#/thema/ii2', '.sheet');
    await shot(`14-thema-${theme}`);
  });
}

// ===== iPad quer =====
await shoot('ipad-quer', ipadQuer, seed('tafel'), async (page, go, shot) => {
  await go('#/', '.hero');
  await shot('01-start');
  await go('#/thema/ii1', '.sheet');
  await shot('02-thema');
  await go('#/quiz/e1/5', '.match');
  await shot('03-quiz');
});
await shoot('ipad-quer', ipadQuer, seed('tafel', { exam: exam(false) }), async (page, go, shot) => {
  await go('#/klausur/blatt', '.paper');
  await shot('04-klausurblatt');
});

// ===== Handy =====
await shoot('handy', handy, seed('tafel'), async (page, go, shot) => {
  await go('#/', '.hero');
  await shot('01-start');
  await go('#/thema/i4', '.sheet');
  await shot('02-thema');
  await go('#/quiz/i4/7', '.worked');
  await page.click('.line-btn[data-k="2"]');
  await page.waitForSelector('.fb');
  await page.waitForTimeout(400);
  await shot('03-quiz-fehler-finden');
  await go('#/karten/ii1/14', '.flashcard');
  await shot('04-karteikarte');
});
await shoot('handy', handy, seed('tafel', { exam: exam(false) }), async (page, go, shot) => {
  await go('#/klausur/blatt', '.paper');
  await shot('05-klausurblatt');
});

// ===== Laptop =====
await shoot('laptop', laptop, seed('tafel'), async (page, go, shot) => {
  await go('#/', '.hero');
  await shot('01-start');
  await go('#/thema/i3', '.sheet');
  await shot('02-thema');
  await go('#/quiz/ii3/9', '.order-pool');
  await shot('03-quiz-reihenfolge');
});
await shoot('laptop', laptop, seed('hell', { exam: exam(false) }), async (page, go, shot) => {
  await go('#/klausur/blatt', '.paper');
  await shot('04-klausurblatt');
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: `${out}/laptop-05-klausur-druck.pdf`, format: 'A4', printBackground: true });
});

await browser.close();
console.log(errors.length ? 'Seitenfehler: ' + errors.join('; ') : 'Keine Seitenfehler.');
