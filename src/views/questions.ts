// Darstellung und Auswertung der Quiz-Fragetypen.
import type { QuizItem } from '../content';
import { icons } from '../icons';

export interface Outcome {
  ok: boolean;
  given?: string;
  solution?: string;
  canOverride?: boolean;
  self?: boolean;
}

const shuffle = <T,>(a: T[]): T[] => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** Mischen, aber nie die richtige Reihenfolge zeigen. */
const shuffleNot = (n: number) => {
  const idx = [...Array(n).keys()];
  if (n < 2) return idx;
  let s = shuffle(idx);
  while (s.every((v, k) => v === k)) s = shuffle(idx);
  return s;
};

export const fillGaps = (q: QuizItem) =>
  String(q.text).replace(/\{(\d+)\}/g, (_, n) => `<b class="gap-fill">${q.luecken[+n].optionen[q.luecken[+n].richtig]}</b>`);

const HINT: Record<string, string> = {
  mc: 'Wähle eine Antwort.',
  zuordnen: 'Tippe links ein Element an und dann rechts das passende.',
  reihenfolge: 'Tippe die Schritte in der richtigen Reihenfolge an.',
  luecke: 'Tippe auf eine Lücke und wähle darunter den passenden Baustein.',
  fehler: 'Tippe die Zeile an, in der der Fehler steckt.',
  aufdecken: 'Rechne auf Papier, dann deck die Lösung auf und bewerte dich selbst.',
  eingabe: 'Gib die Antwort mit der Mathe-Tastatur ein. Gleichwertige Terme zählen als richtig.',
  wahrfalsch: 'Ist die Aussage wahr oder falsch? Danach wählst du die passende Begründung.',
};

export function renderQuestion(el: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  el.innerHTML = `${q.kontext ? `<div class="q-context">${q.kontext}</div>` : ''}${q.schaubild ? '<div class="q-plot"></div>' : ''}
    <div class="q-text">${q.typ === 'wahrfalsch' ? `<span class="claim-label">Aussage</span>` : ''}${q.frage}</div>
    <p class="q-hint">${HINT[q.typ] ?? ''}</p><div class="q-body"></div>`;
  if (q.schaubild) {
    const host = el.querySelector('.q-plot') as HTMLElement;
    import('../plot').then(({ mountPlot }) => mountPlot(host, q.schaubild));
  }
  const body = el.querySelector('.q-body') as HTMLElement;
  const fns: Record<string, (b: HTMLElement, q: QuizItem, d: (o: Outcome) => void) => void> = {
    mc,
    zuordnen,
    reihenfolge,
    luecke,
    fehler,
    aufdecken,
    eingabe,
    wahrfalsch,
  };
  (fns[q.typ] ?? mc)(body, q, done);
}

const checkBtn = (label = 'Prüfen') => `<div class="q-check"><button class="btn" type="button" data-check disabled>${label}</button></div>`;

// ===== Multiple Choice =====
function mc(b: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  const order: number[] = shuffle(q.optionen.map((_: string, k: number) => k));
  b.innerHTML = `<div class="options">${order.map((k) => `<button class="opt" type="button" data-k="${k}">${q.optionen[k]}</button>`).join('')}</div>`;
  b.querySelectorAll<HTMLButtonElement>('.opt').forEach((btn) =>
    btn.addEventListener('click', () => {
      const k = +btn.dataset.k!;
      const ok = k === q.richtig;
      b.querySelectorAll<HTMLButtonElement>('.opt').forEach((o) => {
        o.disabled = true;
        if (+o.dataset.k! === q.richtig) o.classList.add('good');
        else if (o === btn) o.classList.add('bad');
      });
      done({ ok, given: q.optionen[k] });
    }),
  );
}

// ===== Zuordnen =====
function zuordnen(b: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  const pairs: string[][] = q.paare;
  const right = shuffleNot(pairs.length);
  const map = new Map<number, number>(); // links -> rechts
  let active: number | null = null;
  b.innerHTML = `<div class="match">
      <div class="match-col">${pairs.map((p, k) => `<button class="m-item left" type="button" data-l="${k}"><span class="m-badge"></span><span class="btn-t">${p[0]}</span></button>`).join('')}</div>
      <div class="match-col">${right.map((k) => `<button class="m-item right" type="button" data-r="${k}"><span class="m-badge"></span><span class="btn-t">${pairs[k][1]}</span></button>`).join('')}</div>
    </div>${checkBtn()}`;
  const lefts = [...b.querySelectorAll<HTMLButtonElement>('.left')];
  const rights = [...b.querySelectorAll<HTMLButtonElement>('.right')];
  const check = b.querySelector<HTMLButtonElement>('[data-check]')!;
  const paint = () => {
    lefts.forEach((l) => {
      const k = +l.dataset.l!;
      l.classList.toggle('active', active === k);
      l.classList.toggle('paired', map.has(k));
      l.querySelector('.m-badge')!.textContent = map.has(k) ? String(k + 1) : '';
      l.style.setProperty('--hue', String(k));
    });
    rights.forEach((r) => {
      const k = +r.dataset.r!;
      const owner = [...map.entries()].find(([, v]) => v === k)?.[0];
      r.classList.toggle('paired', owner !== undefined);
      r.querySelector('.m-badge')!.textContent = owner !== undefined ? String(owner + 1) : '';
      if (owner !== undefined) r.style.setProperty('--hue', String(owner));
    });
    check.disabled = map.size !== pairs.length;
  };
  lefts.forEach((l) =>
    l.addEventListener('click', () => {
      const k = +l.dataset.l!;
      if (map.has(k)) map.delete(k);
      active = active === k ? null : k;
      paint();
    }),
  );
  rights.forEach((r) =>
    r.addEventListener('click', () => {
      const k = +r.dataset.r!;
      for (const [l, v] of map) if (v === k) map.delete(l);
      if (active === null) {
        const free = pairs.findIndex((_, x) => !map.has(x));
        if (free < 0) return paint();
        active = free;
      }
      map.set(active, k);
      active = pairs.findIndex((_, x) => !map.has(x));
      if (active < 0) active = null;
      paint();
    }),
  );
  check.addEventListener('click', () => {
    let ok = true;
    lefts.forEach((l) => {
      const k = +l.dataset.l!;
      const good = map.get(k) === k;
      if (!good) ok = false;
      l.classList.add(good ? 'good' : 'bad');
      l.disabled = true;
    });
    rights.forEach((r) => {
      const k = +r.dataset.r!;
      const owner = [...map.entries()].find(([, v]) => v === k)?.[0];
      r.classList.add(owner === k ? 'good' : 'bad');
      r.disabled = true;
    });
    check.parentElement!.remove();
    done({ ok, solution: ok ? undefined : `<ul class="sol-list">${pairs.map((p) => `<li>${p[0]} <span class="arrow">→</span> ${p[1]}</li>`).join('')}</ul>` });
  });
  paint();
}

// ===== Reihenfolge =====
function reihenfolge(b: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  const steps: string[] = q.schritte;
  const pool = shuffleNot(steps.length);
  const chosen: number[] = [];
  b.innerHTML = `<ol class="order-answer"></ol><div class="order-pool"></div>${checkBtn()}`;
  const ans = b.querySelector('.order-answer') as HTMLElement;
  const poolEl = b.querySelector('.order-pool') as HTMLElement;
  const check = b.querySelector<HTMLButtonElement>('[data-check]')!;
  const paint = () => {
    ans.innerHTML = chosen.length
      ? chosen.map((k, n) => `<li><button class="step-btn placed" type="button" data-k="${k}"><span class="step-n">${n + 1}</span><span class="btn-t">${steps[k]}</span></button></li>`).join('')
      : '<li class="order-empty">Hier entsteht deine Reihenfolge.</li>';
    poolEl.innerHTML = pool
      .filter((k) => !chosen.includes(k))
      .map((k) => `<button class="step-btn" type="button" data-k="${k}"><span class="btn-t">${steps[k]}</span></button>`)
      .join('');
    ans.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((x) =>
      x.addEventListener('click', () => {
        chosen.splice(chosen.indexOf(+x.dataset.k!), 1);
        paint();
      }),
    );
    poolEl.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((x) =>
      x.addEventListener('click', () => {
        chosen.push(+x.dataset.k!);
        paint();
      }),
    );
    check.disabled = chosen.length !== steps.length;
  };
  check.addEventListener('click', () => {
    const ok = chosen.every((k, n) => k === n);
    ans.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((x, n) => {
      x.classList.add(+x.dataset.k! === n ? 'good' : 'bad');
      x.disabled = true;
    });
    check.parentElement!.remove();
    done({ ok, solution: ok ? undefined : `<ol class="sol-list">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>` });
  });
  paint();
}

// ===== Lückentext mit Auswahl =====
function luecke(b: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  const gaps: { optionen: string[]; richtig: number }[] = q.luecken;
  const pick: (number | null)[] = gaps.map(() => null);
  const orders = gaps.map((g) => shuffle(g.optionen.map((_, k) => k)));
  let active = 0;
  b.innerHTML = `<div class="cloze">${String(q.text).replace(/\{(\d+)\}/g, (_, n) => `<button class="gap" type="button" data-g="${n}">…</button>`)}</div>
    <div class="chips" aria-label="Bausteine"></div>${checkBtn()}`;
  const chips = b.querySelector('.chips') as HTMLElement;
  const check = b.querySelector<HTMLButtonElement>('[data-check]')!;
  const gapEls = [...b.querySelectorAll<HTMLButtonElement>('.gap')];
  const paint = () => {
    gapEls.forEach((g) => {
      const n = +g.dataset.g!;
      g.classList.toggle('active', n === active);
      g.classList.toggle('filled', pick[n] !== null);
      g.innerHTML = pick[n] === null ? '…' : gaps[n].optionen[pick[n]!];
    });
    chips.innerHTML =
      active < 0
        ? ''
        : `<p class="chips-label">Lücke ${active + 1}</p>` +
          orders[active].map((k) => `<button class="chip${pick[active] === k ? ' on' : ''}" type="button" data-k="${k}">${gaps[active].optionen[k]}</button>`).join('');
    chips.querySelectorAll<HTMLButtonElement>('.chip').forEach((c) =>
      c.addEventListener('click', () => {
        pick[active] = +c.dataset.k!;
        const nextGap = pick.findIndex((p) => p === null);
        active = nextGap;
        paint();
      }),
    );
    check.disabled = pick.some((p) => p === null);
  };
  gapEls.forEach((g) =>
    g.addEventListener('click', () => {
      active = +g.dataset.g!;
      paint();
    }),
  );
  check.addEventListener('click', () => {
    let ok = true;
    gapEls.forEach((g) => {
      const n = +g.dataset.g!;
      const good = pick[n] === gaps[n].richtig;
      if (!good) ok = false;
      g.classList.add(good ? 'good' : 'bad');
      g.classList.remove('active');
      g.disabled = true;
    });
    chips.remove();
    check.parentElement!.remove();
    done({ ok, solution: ok ? undefined : `<div class="cloze">${fillGaps(q)}</div>` });
  });
  paint();
}

// ===== Fehler finden =====
function fehler(b: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  const steps: string[] = q.schritte;
  b.innerHTML = `<ol class="worked">${steps.map((s, k) => `<li><button class="line-btn" type="button" data-k="${k}"><span class="line-n">${k + 1}</span><span>${s}</span></button></li>`).join('')}</ol>`;
  b.querySelectorAll<HTMLButtonElement>('.line-btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      const k = +btn.dataset.k!;
      const ok = k === q.fehler;
      b.querySelectorAll<HTMLButtonElement>('.line-btn').forEach((x) => {
        x.disabled = true;
        if (+x.dataset.k! === q.fehler) x.classList.add('culprit');
        else if (x === btn) x.classList.add('bad');
      });
      done({ ok, solution: ok ? undefined : `Der Fehler steckt in Zeile ${q.fehler + 1}.` });
    }),
  );
}

// ===== Aufdecken und selbst bewerten =====
function aufdecken(b: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  b.innerHTML = `<div class="paper-note">${icons.sheet}<span>Nimm Papier und rechne. Dann deck auf.</span></div>
    <div class="q-check"><button class="btn" type="button" data-reveal>Lösung aufdecken</button></div>
    <div class="revealed" hidden><h4>Lösung</h4><div class="rev-text">${q.loesung}</div>
      <p class="q-hint">Wie lief es?</p>
      <div class="self-rate"><button class="btn bad" type="button" data-ok="0">${icons.cross} Falsch</button><button class="btn ok" type="button" data-ok="1">${icons.check} Richtig</button></div></div>`;
  const rev = b.querySelector('.revealed') as HTMLElement;
  b.querySelector('[data-reveal]')!.addEventListener('click', (e) => {
    (e.currentTarget as HTMLElement).parentElement!.remove();
    rev.hidden = false;
    rev.classList.add('appear');
  });
  rev.querySelectorAll<HTMLButtonElement>('[data-ok]').forEach((x) =>
    x.addEventListener('click', () => {
      rev.querySelector('.self-rate')!.remove();
      rev.querySelector('.q-hint')!.remove();
      done({ ok: x.dataset.ok === '1', self: true });
    }),
  );
}

// ===== Wahr oder falsch, mit Begründung =====
export const wfSolution = (q: QuizItem) => `<b>${q.wahr ? 'Wahr' : 'Falsch'}</b>, denn ${q.gruende[q.grund]}`;

function wahrfalsch(b: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  const order: number[] = shuffle(q.gruende.map((_: string, k: number) => k));
  b.innerHTML = `<div class="tf" role="group" aria-label="Wahr oder falsch">
      <button class="tf-btn" type="button" data-v="1">${icons.check} Wahr</button>
      <button class="tf-btn" type="button" data-v="0">${icons.cross} Falsch</button>
    </div>
    <div class="reasons" hidden><p class="reasons-label">Warum?</p>
      <div class="options">${order.map((k) => `<button class="opt reason" type="button" data-k="${k}">${q.gruende[k]}</button>`).join('')}</div>
    </div>`;
  let pick: boolean | null = null;
  const reasons = b.querySelector('.reasons') as HTMLElement;
  b.querySelectorAll<HTMLButtonElement>('.tf-btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      pick = btn.dataset.v === '1';
      b.querySelectorAll('.tf-btn').forEach((x) => x.classList.toggle('on', x === btn));
      if (reasons.hidden) {
        reasons.hidden = false;
        reasons.classList.add('appear');
        reasons.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }),
  );
  b.querySelectorAll<HTMLButtonElement>('.reason').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (pick === null) return;
      const k = +btn.dataset.k!;
      const tfOk = pick === q.wahr;
      const ok = tfOk && k === q.grund;
      b.querySelectorAll<HTMLButtonElement>('.tf-btn').forEach((x) => {
        x.disabled = true;
        const v = x.dataset.v === '1';
        if (v === q.wahr) x.classList.add('good');
        else if (x.classList.contains('on')) x.classList.add('bad');
      });
      b.querySelectorAll<HTMLButtonElement>('.reason').forEach((x) => {
        x.disabled = true;
        if (+x.dataset.k! === q.grund) x.classList.add('good');
        else if (x === btn) x.classList.add('bad');
      });
      done({
        ok,
        given: `${pick ? 'wahr' : 'falsch'}: ${q.gruende[k]}`,
        solution: ok ? undefined : (tfOk ? 'Wahr/Falsch stimmt, aber die Begründung passt nicht. ' : '') + wfSolution(q),
      });
    }),
  );
}

// ===== Eingabe mit Mathe-Tastatur =====
function eingabe(b: HTMLElement, q: QuizItem, done: (o: Outcome) => void) {
  b.innerHTML = `<div class="math-row">${q.prefix ? `<span class="math-prefix">${q.prefix}</span>` : ''}<div class="math-host"><span class="loading">Tastatur wird geladen …</span></div>
      <button class="icon-btn kb-btn" type="button" aria-label="Mathe-Tastatur zeigen">${icons.keyboard}</button></div>
    ${checkBtn()}`;
  const host = b.querySelector('.math-host') as HTMLElement;
  const check = b.querySelector<HTMLButtonElement>('[data-check]')!;
  import('../mathinput').then(({ createMathField, showKeyboard, hideKeyboard, sameValue }) => {
    host.innerHTML = '';
    let finished = false;
    const submit = () => {
      if (finished || !mf.value.trim()) return;
      finished = true;
      const ok = sameValue(mf.value, String(q.answer), q.vars ?? []);
      mf.mathVirtualKeyboardPolicy = 'manual';
      mf.readOnly = true;
      mf.blur();
      b.querySelector('.math-row')!.classList.add(ok ? 'good' : 'bad');
      hideKeyboard();
      check.parentElement!.remove();
      b.querySelector('.kb-btn')?.remove();
      done({ ok, given: mf.value, solution: ok ? undefined : q.loesung, canOverride: !ok });
    };
    const mf = createMathField(host, submit);
    mf.addEventListener('input', () => {
      check.disabled = !mf.value.trim();
      // Prüfen-Knopf sichtbar halten, falls die Tastatur ihn verdeckt
      const kbH = document.body.classList.contains('kb-open') ? parseInt(document.body.style.getPropertyValue('--kb-h')) || 0 : 0;
      const r = check.getBoundingClientRect();
      const limit = window.innerHeight - kbH - 12;
      if (kbH && r.bottom > limit) window.scrollBy({ top: r.bottom - limit });
    });
    check.addEventListener('click', submit);
    b.querySelector('.kb-btn')!.addEventListener('click', () => showKeyboard(mf));
    setTimeout(() => showKeyboard(mf), 50);
  });
}
