// Klausurmodus: Aufgaben ziehen, mit Zeit auf Papier rechnen, abgeben, selbst bewerten.
import { klausur, topicById, topics, type KlausurAufgabe } from '../content';
import { save, state, type RunningExam } from '../store';
import { icons } from '../icons';
import { onLeave } from '../nav';
import { TEST_SCOPE } from './session';

/** Üblicher Oberstufen-Schlüssel: ab … Prozent gibt es … Notenpunkte. */
const NP: [number, number][] = [
  [95, 15], [90, 14], [85, 13], [80, 12], [75, 11], [70, 10], [65, 9], [60, 8],
  [55, 7], [50, 6], [45, 5], [40, 4], [33, 3], [27, 2], [20, 1], [0, 0],
];
export const notenpunkte = (pct: number) => NP.find(([p]) => pct >= p)![1];
const NOTE = (np: number) => (np >= 13 ? 'sehr gut' : np >= 10 ? 'gut' : np >= 7 ? 'befriedigend' : np >= 4 ? 'ausreichend' : np >= 1 ? 'mangelhaft' : 'ungenügend');

const byId = (id: string) => klausur.find((k) => k.id === id)!;
const beOf = (k: KlausurAufgabe) => k.teile.reduce((s, p) => s + p.be, 0);
const topicOrder = (k: KlausurAufgabe) => topics.findIndex((t) => t.id === k.themen[0]);
const shuffle = <T,>(a: T[]): T[] => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const fmtClock = (s: number) => {
  const neg = s < 0;
  s = Math.abs(Math.round(s));
  return `${neg ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const topicNames = (k: KlausurAufgabe) =>
  k.themen.map((id) => {
    const t = topicById(id)!;
    return t.exkurs ? 'Exkurs ' + t.titleText : `${t.num} ${t.titleText}`;
  });

/** Wahrscheinlichkeit, dass eine Aufgabe dieser Gruppe in einer Klausur über den ganzen Stoff vorkommt. */
const GRUPPEN: Record<string, number> = { fieber: 0.85, spiegelung: 0.7 };

export function pickExam(scope: string, n: number, level: string): KlausurAufgabe[] {
  let pool = klausur.filter((k) => scope === 'alle' || k.themen.every((t) => TEST_SCOPE.includes(t)));
  if (level === 'schwer') {
    const hard = shuffle(pool.filter((k) => k.niveau === 2));
    pool = hard.length >= n ? hard : [...hard, ...shuffle(pool.filter((k) => k.niveau === 1))];
  } else pool = shuffle(pool);
  const out: KlausurAufgabe[] = [];
  const used = new Set<string>();
  // Häufig geprüfte Aufgabentypen (Anwendungsaufgabe, Spiegelung) kommen mit erhöhter Wahrscheinlichkeit vor.
  for (const [g, p] of Object.entries(GRUPPEN)) {
    const k = pool.find((k) => k.gruppe === g);
    if (k && out.length < n && Math.random() < p) (out.push(k), k.themen.forEach((t) => used.add(t)));
  }
  pool = pool.filter((k) => !k.gruppe || out.includes(k));
  for (const k of pool) if (out.length < n && !out.includes(k) && !k.themen.some((t) => used.has(t))) (out.push(k), k.themen.forEach((t) => used.add(t)));
  for (const k of pool) if (out.length < n && !out.includes(k)) out.push(k);
  return out.sort((a, b) => topicOrder(a) - topicOrder(b));
}

export const suggestMinutes = (sel: KlausurAufgabe[]) =>
  Math.min(60, Math.max(20, Math.round(sel.reduce((s, k) => s + k.minuten, 0) / 5) * 5));

export function viewKlausur(root: HTMLElement, sub?: string) {
  if (sub === 'blatt' && state.exam) return renderSheet(root);
  if (sub === 'blatt') return void (location.hash = '#/klausur');
  renderSetup(root);
}

// ===== Einstellungen =====
function renderSetup(root: HTMLElement) {
  const ex = state.exam;
  const opts = { scope: 'alle', n: 3, level: 'gemischt' };
  let sel: KlausurAufgabe[] = [];
  let minutes = 30;

  root.innerHTML = `
    <header class="page-head"><h1 class="topic-title">Probeklausur</h1>
      <p class="topic-short">Wie in der echten Klausur: Aufgaben aus verschiedenen Themen, Zeitlimit, du rechnest auf Papier. Danach bewertest du dich mit dem Erwartungshorizont.</p></header>
    ${ex && !ex.done ? `<a class="resume" href="#/klausur/blatt">${icons.clock}<span><b>Laufende Klausur fortsetzen</b><br>Die Zeit läuft weiter.</span>${icons.next}</a>` : ''}
    ${ex && ex.done && !ex.saved ? `<a class="resume" href="#/klausur/blatt">${icons.sheet}<span><b>Bewertung abschließen</b><br>Deine letzte Klausur ist noch nicht ganz bewertet.</span>${icons.next}</a>` : ''}
    <section class="setup">
      <fieldset><legend>Stoff</legend><div class="choice" data-opt="scope">
        <button type="button" data-v="test">Test-Stoff <small>bis Produktregel</small></button>
        <button type="button" data-v="alle">Ganze Klausur <small>Kapitel I und II</small></button></div></fieldset>
      <fieldset><legend>Anzahl Aufgaben</legend><div class="choice" data-opt="n">
        <button type="button" data-v="2">2</button><button type="button" data-v="3">3</button><button type="button" data-v="4">4</button></div></fieldset>
      <fieldset><legend>Niveau</legend><div class="choice" data-opt="level">
        <button type="button" data-v="gemischt">Gemischt <small>wie im Test</small></button>
        <button type="button" data-v="schwer">Schwer <small>Klausurniveau</small></button></div></fieldset>
      <div class="preview"></div>
    </section>
    ${historyHtml()}`;

  const preview = root.querySelector('.preview') as HTMLElement;
  const paintChoices = () =>
    root.querySelectorAll<HTMLElement>('.choice').forEach((c) => {
      const key = c.dataset.opt as keyof typeof opts;
      c.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(String(opts[key]) === b.dataset.v)));
    });
  const draw = () => {
    sel = pickExam(opts.scope, opts.n, opts.level);
    (window as any).__lastDraw = sel;
    minutes = suggestMinutes(sel);
    paintPreview();
  };
  const paintPreview = () => {
    const be = sel.reduce((s, k) => s + beOf(k), 0);
    preview.innerHTML = `
      <ol class="draw">${sel.map((k, i) => `<li><span class="draw-n">Aufgabe ${i + 1}</span><span class="draw-t">${topicNames(k).join(', ')}</span><span class="draw-be">${beOf(k)} BE</span></li>`).join('')}</ol>
      <div class="draw-sum"><span>${be} BE insgesamt</span>
        <span class="stepper"><button type="button" class="icon-btn" data-m="-5" aria-label="5 Minuten weniger">−</button><b>${minutes} min</b><button type="button" class="icon-btn" data-m="5" aria-label="5 Minuten mehr">+</button></span></div>
      <p class="block-note">Die Zeit ist aus den Aufgaben vorgeschlagen. Du kannst sie anpassen und während der Klausur verlängern.</p>
      <div class="row"><button class="btn" type="button" id="start">${icons.clock} Klausur starten</button><button class="btn ghost" type="button" id="reroll">Andere Aufgaben</button></div>`;
    preview.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) =>
      b.addEventListener('click', () => {
        minutes = Math.max(5, Math.min(180, minutes + +b.dataset.m!));
        paintPreview();
      }),
    );
    preview.querySelector('#reroll')!.addEventListener('click', draw);
    preview.querySelector('#start')!.addEventListener('click', () => {
      if (state.exam && !state.exam.done && !confirm('Die laufende Klausur wird verworfen. Neue Klausur starten?')) return;
      const now = Date.now();
      state.exam = { ids: sel.map((k) => k.id), scope: opts.scope, level: opts.level, total: minutes * 60, end: now + minutes * 60000, done: false, grades: {}, started: now };
      save();
      location.hash = '#/klausur/blatt';
    });
  };
  root.querySelectorAll<HTMLElement>('.choice').forEach((c) =>
    c.querySelectorAll<HTMLButtonElement>('button').forEach((b) =>
      b.addEventListener('click', () => {
        const key = c.dataset.opt as keyof typeof opts;
        (opts as any)[key] = key === 'n' ? +b.dataset.v! : b.dataset.v!;
        paintChoices();
        draw();
      }),
    ),
  );
  paintChoices();
  draw();
}

function historyHtml(): string {
  if (!state.results.length) return '';
  return `<section class="block"><h2 class="block-title">Verlauf</h2><ul class="history">${state.results
    .slice()
    .reverse()
    .map((r) => `<li><span>${r.date}<br><span class="muted">${r.scope === 'test' ? 'Test-Stoff' : 'Ganze Klausur'}, ${r.minutes} min</span></span><span class="muted">${r.pts} von ${r.max} BE</span><span class="np">${r.np} ${r.np === 1 ? 'Punkt' : 'Punkte'}</span></li>`)
    .join('')}</ul></section>`;
}

// ===== Klausurblatt =====
function renderSheet(root: HTMLElement) {
  const X = state.exam as RunningExam;
  const sel = X.ids.map(byId).filter(Boolean);
  const be = sel.reduce((s, k) => s + beOf(k), 0);
  const date = new Date(X.started).toLocaleDateString('de-DE');
  document.body.classList.add('exam-mode');
  onLeave(() => document.body.classList.remove('exam-mode'));

  root.innerHTML = `
    <div class="timerbar${X.done ? ' is-done' : ''}">
      <span class="clock" aria-live="off"></span>
      <span class="tprog"><i></i></span>
      ${X.done ? '' : '<button class="btn quiet" type="button" id="plus5">+5 min</button><button class="btn" type="button" id="submit">Abgeben</button>'}
      <button class="icon-btn" type="button" id="print" aria-label="Drucken">${icons.print}</button>
    </div>
    <div class="toast" role="status" aria-live="assertive"></div>
    <article class="paper">
      <header class="paper-head">
        <div><b>Leistungsnachweis Mathematik</b><br>Jahrgangsstufe Q12, Analysis</div>
        <div class="paper-name">Name: <span class="line"></span><br>Datum: ${date}</div>
      </header>
      <table class="paper-info"><tr><td>Arbeitszeit: <span id="az">${Math.round(X.total / 60)}</span> Minuten</td><td>Hilfsmittel: WTR, Merkhilfe</td><td>Gesamt: ${be} BE</td></tr></table>
      <p class="paper-hint">Bearbeite die Aufgaben auf deinem Papier. Alle Lösungswege müssen nachvollziehbar sein. Gib Ergebnisse exakt an, sofern nicht anders verlangt.</p>
      ${sel
        .map(
          (k, i) => `<section class="task">
          <h2 class="task-head"><span>Aufgabe ${i + 1}</span><span>${beOf(k)} BE</span></h2>
          <div class="task-intro">${k.einleitung}</div>
          <ol class="parts" type="a">${k.teile
            .map((p, j) => {
              const key = `${k.id}:${j}`;
              const g = X.grades[key];
              return `<li><div class="part"><div class="part-q">${p.aufgabe}</div><span class="be">${p.be} BE</span></div>
                ${
                  X.done
                    ? `<details class="eh"${g === undefined ? ' open' : ''}><summary>Erwartungshorizont${g !== undefined ? ` <span class="eh-got">${g} von ${p.be} BE</span>` : ''}</summary>
                        <div class="eh-body">${p.loesung}</div>
                        <div class="grade" role="group" aria-label="Erreichte BE">${Array.from({ length: p.be + 1 }, (_, v) => `<button type="button" class="gb${g === v ? ' on' : ''}" data-k="${key}" data-v="${v}">${v}</button>`).join('')}<span class="grade-of">von ${p.be} BE</span></div>
                      </details>`
                    : ''
                }</li>`;
            })
            .join('')}</ol></section>`,
        )
        .join('')}
      ${X.done ? '<section class="result" id="result"></section>' : ''}
    </article>`;

  const clock = root.querySelector('.clock') as HTMLElement;
  const bar = root.querySelector('.timerbar') as HTMLElement;
  const fill = root.querySelector('.tprog i') as HTMLElement;
  const toast = root.querySelector('.toast') as HTMLElement;
  let warned = (X.end - Date.now()) / 1000 < 300;
  let overShown = (X.end - Date.now()) / 1000 <= 0;

  const say = (msg: string) => {
    toast.textContent = msg;
    toast.classList.remove('show');
    void toast.offsetWidth;
    toast.classList.add('show');
  };

  const tick = () => {
    const left = X.done ? X.left ?? 0 : (X.end - Date.now()) / 1000;
    if (X.done) clock.textContent = `Abgegeben nach ${fmtClock(X.total - left)} min`;
    else clock.textContent = left > 0 ? fmtClock(left) : `Zeit um ${fmtClock(left)}`;
    bar.classList.toggle('low', !X.done && left < 300 && left > 0);
    bar.classList.toggle('over', !X.done && left <= 0);
    fill.style.width = `${Math.max(0, Math.min(100, (100 * left) / X.total))}%`;
    (root.querySelector('#az') as HTMLElement).textContent = String(Math.round(X.total / 60));
    if (!X.done && !warned && left < 300 && left > 0) {
      warned = true;
      say('Noch 5 Minuten.');
      navigator.vibrate?.(200);
    }
    if (!X.done && !overShown && left <= 0) {
      overShown = true;
      say('Die Zeit ist um. Rechne den Gedanken zu Ende und gib dann ab.');
      navigator.vibrate?.([200, 100, 200]);
    }
  };
  tick();
  if (!X.done) {
    const timer = setInterval(tick, 500);
    onLeave(() => clearInterval(timer));
  }

  root.querySelector('#print')!.addEventListener('click', () => window.print());
  root.querySelector('#plus5')?.addEventListener('click', () => {
    X.end += 300000;
    X.total += 300;
    if ((X.end - Date.now()) / 1000 >= 300) warned = false;
    overShown = (X.end - Date.now()) / 1000 <= 0;
    save();
    tick();
    say('5 Minuten mehr.');
  });
  const submit = root.querySelector<HTMLButtonElement>('#submit');
  let armed = false;
  submit?.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      submit.textContent = 'Wirklich abgeben?';
      submit.classList.add('armed');
      setTimeout(() => {
        armed = false;
        if (submit.isConnected) {
          submit.textContent = 'Abgeben';
          submit.classList.remove('armed');
        }
      }, 3500);
      return;
    }
    X.done = true;
    X.left = Math.max(-36000, (X.end - Date.now()) / 1000);
    save();
    renderSheet(root);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  if (X.done) {
    root.querySelectorAll<HTMLButtonElement>('.gb').forEach((b) =>
      b.addEventListener('click', () => {
        X.grades[b.dataset.k!] = +b.dataset.v!;
        save();
        const details = b.closest('details')!;
        details.querySelectorAll('.gb').forEach((x) => x.classList.toggle('on', x === b));
        const max = details.querySelectorAll('.gb').length - 1;
        let got = details.querySelector('.eh-got');
        if (!got) {
          got = document.createElement('span');
          got.className = 'eh-got';
          details.querySelector('summary')!.append(' ', got);
        }
        got.textContent = `${b.dataset.v} von ${max} BE`;
        showResult(root, sel, be);
      }),
    );
    showResult(root, sel, be);
  }
}

function showResult(root: HTMLElement, sel: KlausurAufgabe[], be: number) {
  const X = state.exam as RunningExam;
  const keys = sel.flatMap((k) => k.teile.map((_, j) => `${k.id}:${j}`));
  const open = keys.filter((k) => X.grades[k] === undefined).length;
  const pts = keys.reduce((s, k) => s + (X.grades[k] ?? 0), 0);
  const pct = Math.round((100 * pts) / be);
  const np = notenpunkte(pct);
  const box = root.querySelector('#result') as HTMLElement;
  if (open) {
    box.innerHTML = `<p><b>Bewerte jede Teilaufgabe</b> mit dem Erwartungshorizont. Noch ${open} offen.</p><p class="muted">Bisher ${pts} von ${be} BE.</p>`;
    return;
  }
  box.innerHTML = `
    <div class="result-row">
      <div><div class="result-pts">${pts} <small>von ${be} BE</small></div><div class="muted">${pct} %</div></div>
      <div class="result-np"><span>${np}</span><small>${np === 1 ? 'Punkt' : 'Punkte'}, ${NOTE(np)}</small></div>
    </div>
    <p class="muted note-small">Notenpunkte nach dem üblichen Oberstufen-Schlüssel (z. B. ab 50 % 6 Punkte, ab 85 % 13 Punkte). Deine Lehrkraft kann anders bewerten.</p>
    <div class="row">${X.saved ? '<span class="saved">Im Verlauf gespeichert</span>' : '<button class="btn" type="button" id="save">Ergebnis speichern</button>'}<a class="btn ghost" href="#/klausur">Neue Klausur</a></div>`;
  box.querySelector('#save')?.addEventListener('click', () => {
    state.results.push({
      date: new Date(X.started).toLocaleDateString('de-DE'),
      pts,
      max: be,
      np,
      scope: X.scope,
      tasks: X.ids,
      minutes: Math.round((X.total - (X.left ?? 0)) / 60),
    });
    X.saved = true;
    save();
    showResult(root, sel, be);
  });
}
