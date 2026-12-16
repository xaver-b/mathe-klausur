import { topicById, topics, topicLabel, type Topic } from '../content';
import { cardIds, itemState, mastery, save, state } from '../store';
import { icons } from '../icons';

const TABS = [
  ['heft', 'Heft'],
  ['karten', 'Karten'],
  ['quiz', 'Quiz'],
  ['uebungen', 'Übungen'],
] as const;

export function viewTopic(root: HTMLElement, id: string, tab: string) {
  const t = topicById(id);
  if (!t) {
    location.hash = '#/';
    return;
  }
  const i = topics.indexOf(t);
  const prev = topics[i - 1];
  const next = topics[i + 1];
  const m = mastery(t);

  root.innerHTML = `
    <article class="topic${t.exkurs ? ' is-exkurs' : ''}">
      <header class="topic-head">
        <p class="topic-num">${t.exkurs ? '<span class="exkurs-tag">Exkurs</span>' : t.num}</p>
        <h1 class="topic-title">${t.title}</h1>
        <p class="topic-short">${t.short}</p>
        <div class="topic-progress"><span class="bar"><i style="width:${m}%"></i></span><span>${m} % gelernt</span></div>
      </header>
      <nav class="tabs" role="tablist">
        ${TABS.map(([k, l]) => `<a role="tab" href="#/thema/${t.id}/${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${l}${count(t, k)}</a>`).join('')}
      </nav>
      <div class="tab-body"></div>
      <nav class="pager">
        ${prev ? `<a href="#/thema/${prev.id}" class="pager-prev">${icons.back}<span><small>${topicLabel(prev)}</small>${prev.title}</span></a>` : '<span></span>'}
        ${next ? `<a href="#/thema/${next.id}" class="pager-next"><span><small>${topicLabel(next)}</small>${next.title}</span>${icons.next}</a>` : '<span></span>'}
      </nav>
    </article>`;

  const body = root.querySelector('.tab-body') as HTMLElement;
  if (tab === 'heft') renderHeft(body, t);
  else if (tab === 'uebungen') renderUebungen(body, t);
  else renderLaunch(body, t, tab);
}

function count(t: Topic, k: string) {
  const n = k === 'karten' ? t.karten.length : k === 'quiz' ? t.quiz.length : k === 'uebungen' ? t.uebungen.length : 0;
  return n ? ` <span class="tab-count">${n}</span>` : '';
}

async function renderHeft(body: HTMLElement, t: Topic) {
  body.innerHTML = `
    <div class="sheet">${t.heft || '<p>Der Hefteintrag folgt.</p>'}</div>
    ${t.plots.length ? `<section class="explore"><h2 class="block-title">Ausprobieren</h2><div class="plots"></div></section>` : ''}`;
  if (t.plots.length) {
    const { mountPlot } = await import('../plot');
    const box = body.querySelector('.plots') as HTMLElement;
    for (const sp of t.plots) {
      const d = document.createElement('div');
      box.appendChild(d);
      mountPlot(d, sp);
    }
  }
}

function renderUebungen(body: HTMLElement, t: Topic) {
  const order = { schwer: 0, mittel: 1, leicht: 2 } as const;
  const list = t.uebungen.map((u, i) => ({ u, i })).sort((a, b) => order[a.u.level] - order[b.u.level]);
  body.innerHTML = `<p class="block-note">Von schwer nach leicht. Erst auf Papier rechnen, dann Schritt für Schritt aufdecken.</p>
    <ol class="exercises">${list
      .map(({ u, i }) => {
        const key = `${t.id}:u${i}`;
        const steps = [
          u.ansatz ? ['Ansatz', u.ansatz] : null,
          u.rechnung ? ['Rechnung', u.rechnung] : null,
          ['Ergebnis', u.ergebnis],
        ].filter(Boolean) as [string, string][];
        return `<li class="exercise" data-key="${key}">
          <div class="ex-meta"><span class="level level-${u.level}">${u.level}</span>${u.quelle ? `<span class="src">${u.quelle}</span>` : ''}
            <label class="done-toggle"><input type="checkbox" ${state.done[key] ? 'checked' : ''}> geschafft</label></div>
          <div class="ex-task">${u.aufgabe}</div>
          <div class="steps" data-shown="0">
            ${steps.map(([k, v], j) => `<div class="step step-${k.toLowerCase()}" hidden data-i="${j}"><h4>${k}</h4><div>${v}</div></div>`).join('')}
            <button class="btn ghost reveal" type="button">${steps[0][0]} zeigen</button>
          </div>
        </li>`;
      })
      .join('')}</ol>`;
  body.querySelectorAll<HTMLElement>('.exercise').forEach((li) => {
    const key = li.dataset.key!;
    li.querySelector<HTMLInputElement>('.done-toggle input')!.addEventListener('change', (e) => {
      state.done[key] = (e.target as HTMLInputElement).checked;
      save();
    });
    const steps = li.querySelector('.steps') as HTMLElement;
    const btn = li.querySelector('.reveal') as HTMLButtonElement;
    const all = [...steps.querySelectorAll<HTMLElement>('.step')];
    btn.addEventListener('click', () => {
      const n = +steps.dataset.shown!;
      all[n].hidden = false;
      all[n].classList.add('appear');
      steps.dataset.shown = String(n + 1);
      if (n + 1 >= all.length) btn.remove();
      else btn.textContent = `${all[n + 1].querySelector('h4')!.textContent} zeigen`;
    });
  });
}

const TYPE_NAMES: Record<string, string> = {
  mc: 'Auswahl',
  zuordnen: 'Zuordnen',
  reihenfolge: 'Reihenfolge',
  luecke: 'Lückentext',
  fehler: 'Fehler finden',
  aufdecken: 'Aufdecken',
  eingabe: 'Mathe-Tastatur',
  wahrfalsch: 'Wahr oder falsch',
};

function renderLaunch(body: HTMLElement, t: Topic, tab: string) {
  if (tab === 'karten') {
    const ids = cardIds(t);
    const now = Date.now();
    const fresh = ids.filter((id) => itemState(id).box === 0).length;
    const due = ids.filter((id) => itemState(id).box > 0 && itemState(id).due <= now).length;
    const known = ids.length - fresh - due;
    body.innerHTML = `<div class="launch">
      <div class="stat-row"><span><b>${ids.length}</b>Karten</span><span><b>${due}</b>fällig</span><span><b>${fresh}</b>neu</span><span><b>${known}</b>sitzen gerade</span></div>
      <p>Erst im Kopf oder auf Papier lösen, dann umdrehen. Wische nach rechts, wenn du es wusstest, nach links, wenn nicht. Gewusste Karten kommen nach 1, 2, 4, 8 und 16 Tagen wieder.</p>
      <div class="row"><a class="btn" href="#/karten/${t.id}/faellig">Fällige und neue lernen</a><a class="btn ghost" href="#/karten/${t.id}">Alle Karten</a></div>
    </div>`;
  } else {
    const types = Array.from(new Set(t.quiz.map((q) => TYPE_NAMES[q.typ] ?? q.typ)));
    body.innerHTML = `<div class="launch">
      <div class="stat-row"><span><b>${t.quiz.length}</b>Fragen</span></div>
      <p>Fragetypen: ${types.join(', ')}. Nach jeder Antwort bekommst du eine kurze Erklärung.</p>
      <div class="row"><a class="btn" href="#/quiz/${t.id}">Quiz starten</a></div>
    </div>`;
  }
}
