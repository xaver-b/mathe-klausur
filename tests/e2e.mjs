// Ende-zu-Ende-Test mit Playwright: node tests/e2e.mjs [baseUrl]
// Prüft Navigation, Designs, Formel-Layout, Karteikarten, jeden Quiztyp,
// die Mathe-Tastatur und den Klausurmodus mit Timer. Keine Konsolenfehler erlaubt.
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import * as yaml from 'js-yaml';

const base = process.argv[2] ?? 'http://localhost:5173/';
const errors = [];
const results = [];
const ok = (name) => results.push(['ok', name]);
const fail = (name, why) => results.push(['FEHLER', `${name}: ${why}`]);
async function step(name, fn) {
  try {
    await fn();
    ok(name);
  } catch (e) {
    const lines = e.message.split('\n');
    const key = lines.filter((l) => /intercept|Timeout|waiting|not stable/i.test(l)).slice(0, 4);
    fail(name, (key.length ? key : lines.slice(0, 2)).join(' / '));
  }
}
const expect = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

const topicIds = yaml.load(fs.readFileSync('content/kapitel.yaml', 'utf8')).kapitel.flatMap((k) => k.themen.map((t) => t.id));
const quiz = Object.fromEntries(topicIds.map((id) => [id, yaml.load(fs.readFileSync(`content/themen/${id}.yaml`, 'utf8')).quiz]));

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
async function context(opts) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return { ctx, page };
}

// ===== Handy =====
{
  const { ctx, page } = await context({ ...devices['iPhone 13'] });
  await page.goto(base + '#/');

  await step('Startseite lädt im Design Tafel', async () => {
    await page.waitForSelector('.hero');
    expect((await page.getAttribute('html', 'data-theme')) === 'tafel', 'Standard-Design ist nicht Tafel');
  });

  await step('Klausurdatum setzen zeigt Countdown', async () => {
    const t = new Date();
    t.setDate(t.getDate() + 9);
    const d = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    await page.fill('#exam-date', d);
    await page.waitForSelector('.hero-num');
    expect((await page.textContent('.hero-num')).trim() === '9', 'Countdown stimmt nicht');
    expect(!(await page.locator('.today-list, #plan-toggle').count()), '„Heute dran“ ist noch da');
  });

  await step('Lernen-Knopf führt zum Üben', async () => {
    await page.click('#learn-btn');
    await page.waitForSelector('.builder');
  });

  await step('Quiz-Baukasten: Themen und Fragetypen wählen', async () => {
    await page.goto(base + '#/ueben');
    await page.click('[data-tq="keine"]');
    expect((await page.textContent('.b-summary')).includes('Wähle'), 'Hinweis bei leerer Auswahl fehlt');
    await page.click('[data-t="ii1"]');
    await page.click('[data-yq="keine"]');
    await page.click('[data-y="wahrfalsch"]');
    await page.click('[data-c="0"]');
    const n = quiz.ii1.filter((q) => q.typ === 'wahrfalsch').length;
    expect((await page.textContent('.b-summary')).startsWith(`${n} von ${n}`), 'Anzahl passender Fragen stimmt nicht');
    await page.click('#b-go');
    await page.waitForSelector('.tf-btn');
    expect((await page.textContent('.session-count')).trim() === `1 / ${n}`, 'Quiz hat nicht die gewählte Anzahl');
    // Auswahl bleibt gespeichert
    await page.goto(base + '#/ueben');
    expect((await page.getAttribute('[data-y="wahrfalsch"]', 'aria-pressed')) === 'true', 'Auswahl nicht gespeichert');
    expect((await page.getAttribute('[data-y="mc"]', 'aria-pressed')) === 'false', 'Auswahl nicht gespeichert');
    await page.click('[data-tq="alle"]');
    await page.click('[data-yq="alle"]');
  });

  await step('Navigation über die Tab-Leiste', async () => {
    await page.click('.tabbar a[data-r="ueben"]');
    await page.waitForSelector('.practice-list');
    await page.click('.tabbar a[data-r="klausur"]');
    await page.waitForSelector('.setup');
    await page.click('.tabbar a[data-r="home"]');
    await page.waitForSelector('.hero');
  });

  await step('Designs Schwarz und Hell umschalten', async () => {
    for (const t of ['schwarz', 'hell', 'tafel']) {
      await page.click('.theme-btn');
      await page.click(`.theme-pop .theme-opt[data-theme="${t}"]`);
      expect((await page.getAttribute('html', 'data-theme')) === t, `Design ${t} nicht aktiv`);
    }
  });

  for (const id of topicIds) {
    await step(`Thema ${id}: Heft ohne Überlauf auf 390 px`, async () => {
      await page.goto(base + `#/thema/${id}`);
      await page.waitForSelector('.sheet');
      await page.evaluate(() => document.querySelectorAll('.fold').forEach((d) => (d.open = true)));
      await page.waitForTimeout(150);
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const over = [...document.querySelectorAll('.katex-display')].filter((e) => e.scrollWidth > e.clientWidth + 2).map((e) => e.textContent.slice(0, 50));
        const inl = [...document.querySelectorAll('.sheet .katex')].filter((e) => !e.closest('.katex-display') && !e.closest('.table-wrap') && e.getBoundingClientRect().right > vw + 1).map((e) => e.textContent.slice(0, 50));
        const wide = [...document.querySelectorAll('main *')]
          .filter((e) => e.getBoundingClientRect().right > vw + 1 && !e.closest('.table-wrap, .katex-display, .tabs, svg'))
          .map((e) => e.tagName + ' ' + (e.textContent || '').slice(0, 40));
        return { wide, over, inl };
      });
      expect(!r.wide.length, 'Ragt über den Rand: ' + r.wide.slice(0, 3).join(' | '));
      expect(!r.over.length, 'Formel zu breit: ' + r.over.join(' | '));
      expect(!r.inl.length, 'Inline-Formel ragt heraus: ' + r.inl.join(' | '));
    });
  }

  const layoutCheck = () =>
    page.evaluate(() => {
      const vw = 390;
      const wide = [...document.querySelectorAll('main *')]
        .filter((e) => e.getBoundingClientRect().right > vw + 1 && !e.closest('.katex-display, svg'))
        .map((e) => (e.textContent || '').slice(0, 50));
      return { iw: innerWidth, wide: wide.slice(0, 2) };
    });

  await step('Alle Quizfragen passen auf 390 px', async () => {
    const bad = [];
    for (const id of topicIds)
      for (let n = 0; n < quiz[id].length; n++) {
        await page.goto(base + '#/ueben');
        await page.goto(base + `#/quiz/${id}/${n}`);
        await page.waitForSelector('.q-body');
        const q = quiz[id][n];
        if (q.typ === 'eingabe') await page.waitForSelector('math-field');
        const r = await layoutCheck();
        if (r.iw !== 390 || r.wide.length) bad.push(`${id}/${n} (${r.iw}px) ${r.wide.join(' | ')}`);
        if (q.typ === 'eingabe') {
          // Die hinterlegte Lösung muss als richtig erkannt werden
          await page.evaluate((ans) => {
            const mf = document.querySelector('math-field');
            mf.value = ans;
            mf.dispatchEvent(new Event('input', { bubbles: true }));
          }, String(q.answer));
          await page.evaluate(() => document.querySelector('[data-check]').click());
          await page.waitForSelector('.fb');
          if (!(await page.locator('.fb.good').count())) bad.push(`${id}/${n}: Lösung "${q.answer}" nicht erkannt`);
        }
      }
    expect(!bad.length, bad.slice(0, 4).join(' ; '));
  });

  await step('Alle Karteikarten passen auf 390 px', async () => {
    const bad = [];
    for (const id of topicIds) {
      const n = yaml.load(fs.readFileSync(`content/themen/${id}.yaml`, 'utf8')).karten.length;
      for (let k = 0; k < n; k++) {
        await page.goto(base + '#/ueben');
        await page.goto(base + `#/karten/${id}/${k}`);
        await page.waitForSelector('.flashcard');
        await page.click('.flashcard');
        await page.waitForTimeout(80);
        const r = await page.evaluate(() => {
          const over = [...document.querySelectorAll('.fc-face')].filter((f) => f.scrollHeight > f.clientHeight + 2 || f.scrollWidth > f.clientWidth + 2).length;
          return { iw: innerWidth, over };
        });
        if (r.iw !== 390 || r.over) bad.push(`${id}/${k} (${r.iw}px, ${r.over} Seite zu voll)`);
      }
    }
    expect(!bad.length, bad.slice(0, 5).join(' ; '));
  });

  await step('Schaubild reagiert auf den Schieberegler', async () => {
    await page.goto(base + '#/thema/i1');
    await page.waitForSelector('.plot svg path.curve');
    const before = await page.getAttribute('.plot svg path.curve', 'd');
    await page.locator('.param input').fill('-1.5');
    const after = await page.getAttribute('.plot svg path.curve', 'd');
    expect(before !== after, 'Kurve ändert sich nicht');
  });

  await step('Übung schrittweise aufdecken', async () => {
    await page.goto(base + '#/thema/i1/uebungen');
    const ex = page.locator('.exercise').first();
    await ex.locator('.reveal').click();
    await ex.locator('.reveal').click();
    await ex.locator('.reveal').click();
    expect((await ex.locator('.step:not([hidden])').count()) === 3, 'Nicht alle drei Schritte sichtbar');
  });

  await step('Karteikarten: umdrehen, wischen, Knöpfe', async () => {
    await page.goto(base + '#/karten/i2');
    await page.waitForSelector('.flashcard');
    const total = await page.locator('.session-count').textContent();
    expect(/1 \/ 8/.test(total), 'Zähler falsch: ' + total);
    await page.click('.flashcard');
    await page.waitForSelector('.flashcard.flipped');
    // wischen nach rechts
    const box = await page.locator('.flashcard').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 5 });
    await page.mouse.move(box.x + box.width / 2 + 170, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    await page.waitForFunction(() => document.querySelector('.session-count')?.textContent.startsWith('2 /'));
    // Knopf "Nicht gewusst"
    await page.click('.flashcard');
    await page.click('.card-actions [data-ok="0"]');
    await page.waitForFunction(() => document.querySelector('.session-count')?.textContent.startsWith('3 /'));
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('mathe-klausur-v1')).items);
    const vals = Object.values(st);
    expect(vals.some((v) => v.box === 1 && v.due > Date.now() + 80000000), 'Gewusst wurde nicht auf 1 Tag gelegt');
  });

  // Jeder Quiztyp einmal richtig beantworten
  const firstOf = (typ) => {
    for (const id of topicIds) {
      const n = quiz[id].findIndex((q) => q.typ === typ);
      if (n >= 0) return { id, n, q: quiz[id][n] };
    }
  };
  const openQ = async (typ) => {
    const { id, n, q } = firstOf(typ);
    await page.goto(base + '#/ueben');
    await page.goto(base + `#/quiz/${id}/${n}`);
    await page.waitForSelector('.q-body');
    return q;
  };
  const expectGood = async () => {
    await page.waitForSelector('.fb');
    expect(await page.locator('.fb.good').count(), 'Antwort wurde als falsch gewertet');
  };

  await step('Quiz: Multiple Choice', async () => {
    const q = await openQ('mc');
    await page.click(`.opt[data-k="${q.richtig}"]`);
    await expectGood();
  });
  await step('Quiz: Multiple Choice falsch zeigt Erklärung', async () => {
    const q = await openQ('mc');
    const wrong = q.richtig === 0 ? 1 : 0;
    await page.click(`.opt[data-k="${wrong}"]`);
    await page.waitForSelector('.fb.bad .fb-text');
  });
  await step('Quiz: Zuordnen', async () => {
    const q = await openQ('zuordnen');
    for (let k = 0; k < q.paare.length; k++) {
      await page.click(`.m-item.left[data-l="${k}"]`);
      await page.click(`.m-item.right[data-r="${k}"]`);
    }
    await page.click('[data-check]');
    await expectGood();
  });
  await step('Quiz: Reihenfolge', async () => {
    const q = await openQ('reihenfolge');
    for (let k = 0; k < q.schritte.length; k++) await page.click(`.order-pool .step-btn[data-k="${k}"]`);
    await page.click('[data-check]');
    await expectGood();
  });
  await step('Quiz: Lückentext', async () => {
    const q = await openQ('luecke');
    for (let g = 0; g < q.luecken.length; g++) {
      await page.click(`.gap[data-g="${g}"]`);
      await page.click(`.chips .chip[data-k="${q.luecken[g].richtig}"]`);
    }
    await page.click('[data-check]');
    await expectGood();
  });
  await step('Quiz: Fehler finden', async () => {
    const q = await openQ('fehler');
    await page.click(`.line-btn[data-k="${q.fehler}"]`);
    await expectGood();
  });
  await step('Quiz: Wahr/Falsch mit Begründung', async () => {
    const q = await openQ('wahrfalsch');
    await page.click(`.tf-btn[data-v="${q.wahr ? 1 : 0}"]`);
    await page.click(`.reason[data-k="${q.grund}"]`);
    await expectGood();
  });
  await step('Quiz: Wahr/Falsch mit falscher Begründung zählt als falsch', async () => {
    const q = await openQ('wahrfalsch');
    await page.click(`.tf-btn[data-v="${q.wahr ? 1 : 0}"]`);
    await page.click(`.reason[data-k="${q.grund === 0 ? 1 : 0}"]`);
    await page.waitForSelector('.fb.bad');
  });
  await step('Quiz: Wahr/Falsch mit Schaubild (Buch S. 45/13)', async () => {
    const n = quiz.ii2.findIndex((q) => q.schaubild);
    await page.goto(base + '#/ueben');
    await page.goto(base + `#/quiz/ii2/${n}`);
    await page.waitForSelector('.q-plot svg path.curve');
  });

  await step('Quiz: Aufdecken und selbst bewerten', async () => {
    await openQ('aufdecken');
    await page.click('[data-reveal]');
    await page.click('.self-rate [data-ok="1"]');
    await expectGood();
  });

  await step('Mathe-Tastatur: Bildschirmtastatur erscheint und tippt', async () => {
    await page.goto(base + '#/quiz/i2/3'); // c = 3
    await page.waitForSelector('math-field');
    await page.waitForFunction(() => window.mathVirtualKeyboard?.visible === true, null, { timeout: 5000 });
    const key = page.locator('.MLK__keycap, .MLK__keycap *', { hasText: /^3$/ }).first();
    await key.click();
    const val = await page.evaluate(() => document.querySelector('math-field').value);
    expect(val === '3', 'Taste 3 hat nicht getippt: ' + val);
    // OK-Taste der Bildschirmtastatur prüft die Antwort
    await page.locator('.ML__keyboard .action', { hasText: 'OK' }).first().click();
    await expectGood();
  });

  await step('Mathe-Tastatur: gleichwertiger Term zählt als richtig', async () => {
    const n = quiz.i1.findIndex((q) => q.answer === 't^2-2tx');
    await page.goto(base + `#/quiz/i1/${n}`);
    await page.waitForSelector('math-field');
    await page.evaluate(() => {
      const mf = document.querySelector('math-field');
      mf.value = '-2xt+t^{2}';
      mf.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.click('[data-check]');
    await expectGood();
  });

  await step('Mathe-Tastatur: Bruch mit Komma und Gleichung y = …', async () => {
    let n = quiz.e1.findIndex((q) => q.answer === '-3x-1');
    await page.goto(base + `#/quiz/e1/${n}`);
    await page.waitForSelector('math-field');
    await page.click('math-field');
    await page.keyboard.type('y=-1-3x');
    await page.click('[data-check]');
    await expectGood();
    n = quiz.e1.findIndex((q) => q.answer === '\\frac{27}{16}');
    await page.goto(base + `#/quiz/e1/${n}`);
    await page.waitForSelector('math-field');
    await page.evaluate(() => {
      const mf = document.querySelector('math-field');
      mf.value = '1{,}6875';
      mf.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.click('[data-check]');
    await expectGood();
  });

  await step('Mathe-Tastatur: falscher Term wird erkannt', async () => {
    const n = quiz.i1.findIndex((q) => q.answer === 't^2-2tx');
    await page.goto(base + `#/quiz/i1/${n}`);
    await page.waitForSelector('math-field');
    await page.evaluate(() => {
      const mf = document.querySelector('math-field');
      mf.value = 't^{2}+2tx';
      mf.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.click('[data-check]');
    await page.waitForSelector('.fb.bad');
  });

  await step('Quiz eines Themas komplett bis zur Auswertung', async () => {
    await page.goto(base + '#/quiz/e4');
    for (let i = 0; i < 30; i++) {
      if (await page.locator('.summary').count()) break;
      await page.waitForSelector('.q-body, .summary');
      if (await page.locator('.summary').count()) break;
      const typ = await page.evaluate(() => document.querySelector('.q-hint')?.textContent ?? '');
      if (await page.locator('.tf-btn').count()) {
        await page.locator('.tf-btn').first().click();
        await page.locator('.reason').first().click();
      } else if (await page.locator('.opt').count()) await page.locator('.opt').first().click();
      else if (await page.locator('.line-btn').count()) await page.locator('.line-btn').first().click();
      else if (await page.locator('[data-reveal]').count()) {
        await page.click('[data-reveal]');
        await page.click('.self-rate [data-ok="0"]');
      } else if (await page.locator('.order-pool .step-btn').count()) {
        while (await page.locator('.order-pool .step-btn').count()) await page.locator('.order-pool .step-btn').first().click();
        await page.click('[data-check]');
      } else if (await page.locator('.gap').count()) {
        for (const g of await page.locator('.gap').all()) {
          await g.click();
          await page.locator('.chips .chip').first().click();
        }
        await page.click('[data-check]');
      } else if (await page.locator('.m-item.left').count()) {
        const n = await page.locator('.m-item.left').count();
        for (let k = 0; k < n; k++) {
          await page.click(`.m-item.left[data-l="${k}"]`);
          await page.locator('.m-item.right').nth(k).click();
        }
        await page.click('[data-check]');
      } else if (await page.locator('math-field').count()) {
        await page.evaluate(() => {
          const mf = document.querySelector('math-field');
          mf.value = '1';
          mf.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await page.click('[data-check]');
      } else throw new Error('Unbekannter Fragetyp: ' + typ);
      try {
        await page.click('[data-next]', { timeout: 6000 });
      } catch (e) {
        throw new Error(`Weiter-Knopf nicht klickbar nach Frage "${typ}": ${e.message.split('\n').slice(-2).join(' ')}`);
      }
    }
    await page.waitForSelector('.summary .ring');
  });

  await ctx.close();
}

// ===== iPad: Klausur mit Timer =====
{
  const { ctx, page } = await context({ ...devices['iPad (gen 7)'] });
  await page.clock.install();
  await page.goto(base + '#/klausur');

  await step('iPad: Navigation oben statt unten', async () => {
    expect(await page.locator('.top-nav').isVisible(), 'Obere Navigation fehlt');
    expect(!(await page.locator('.tabbar').isVisible()), 'Untere Leiste sichtbar');
  });

  await step('Klausur: Einstellungen und Zeitvorschlag', async () => {
    await page.click('.choice[data-opt="scope"] [data-v="test"]');
    await page.click('.choice[data-opt="n"] [data-v="3"]');
    expect((await page.locator('.draw li').count()) === 3, 'Nicht 3 Aufgaben gezogen');
    const t1 = await page.textContent('.draw');
    await page.click('#reroll');
    const mins = await page.textContent('.stepper b');
    expect(/\d+ min/.test(mins), 'Kein Zeitvorschlag');
    await page.click('.stepper [data-m="5"]');
    expect((await page.textContent('.stepper b')) !== mins, '+5 ändert die Zeit nicht');
    expect(t1 !== undefined, '');
  });

  await step('Klausur: Blatt mit Kopfzeile, BE und Timer', async () => {
    await page.click('#start');
    await page.waitForSelector('.paper .paper-head');
    expect((await page.locator('.task').count()) === 3, 'Nicht 3 Aufgaben auf dem Blatt');
    expect((await page.locator('.be').count()) >= 6, 'BE fehlen');
    const c1 = await page.textContent('.clock');
    await page.clock.runFor(3000);
    const c2 = await page.textContent('.clock');
    expect(c1 !== c2, 'Timer läuft nicht');
  });

  await step('Klausur: +5 min und Warnung bei 5 min Restzeit', async () => {
    const before = await page.textContent('#az');
    await page.click('#plus5');
    expect(+(await page.textContent('#az')) === +before + 5, 'Arbeitszeit nicht verlängert');
    const total = (await page.evaluate(() => JSON.parse(localStorage.getItem('mathe-klausur-v1')).exam.total)) / 60;
    await page.clock.runFor((total - 4.9) * 60000);
    await page.waitForSelector('.timerbar.low');
    expect((await page.textContent('.toast')).includes('5 Minuten'), 'Keine Warnung');
  });

  await step('Klausur: Druckansicht ohne Timer', async () => {
    await page.emulateMedia({ media: 'print' });
    expect(!(await page.locator('.timerbar').isVisible()), 'Timer im Druck sichtbar');
    await page.emulateMedia({ media: 'screen' });
  });

  await step('Klausur: Abgeben, bewerten, Notenpunkte, Verlauf', async () => {
    await page.click('#submit');
    await page.click('#submit');
    await page.waitForSelector('.eh');
    const groups = await page.locator('.grade').count();
    for (let i = 0; i < groups; i++) await page.locator('.grade').nth(i).locator('.gb').last().click();
    await page.waitForSelector('.result-np');
    expect((await page.textContent('.result-np span')).trim() === '15', 'Volle Punktzahl ergibt nicht 15 NP');
    await page.click('#save');
    await page.waitForSelector('.saved');
    await page.goto(base + '#/klausur');
    await page.waitForSelector('.history li');
    await page.goto(base + '#/');
    await page.waitForSelector('.history li');
  });

  await ctx.close();
}

// ===== iPad quer: Seitenleiste =====
{
  const { ctx, page } = await context({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  await page.goto(base + '#/thema/ii2');
  await step('iPad quer: Seitenleiste mit Themen und Design-Wahl', async () => {
    expect(await page.locator('.sidebar').isVisible(), 'Seitenleiste fehlt');
    expect((await page.locator('.side-topics a').count()) === topicIds.length, 'Nicht alle Themen in der Leiste');
    expect(await page.locator('.side-topics a.on').count(), 'Aktives Thema nicht markiert');
    await page.click('.side-theme .theme-opt[data-theme="schwarz"]');
    expect((await page.getAttribute('html', 'data-theme')) === 'schwarz', 'Design-Wahl in der Leiste geht nicht');
  });
  await ctx.close();
}

await browser.close();
for (const [s, n] of results) console.log(s === 'ok' ? '  ok   ' : '  FEHLER', s === 'ok' ? n : n);
const failed = results.filter((r) => r[0] !== 'ok').length;
console.log(`\n${results.length - failed} von ${results.length} Prüfungen bestanden.`);
console.log(errors.length ? `Konsolenfehler (${errors.length}):\n` + [...new Set(errors)].join('\n') : 'Keine Konsolenfehler.');
process.exit(failed || errors.length ? 1 : 0);
