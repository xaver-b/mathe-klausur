import { chapters, topics, topicLabel } from '../content';
import { counts, mastery, NEW_PER_DAY, save, state } from '../store';
import { icons } from '../icons';
import { TEST_SCOPE } from './session';

export const TYPE_NAMES: Record<string, string> = {
  mc: 'Auswahl',
  wahrfalsch: 'Wahr oder falsch',
  zuordnen: 'Zuordnen',
  reihenfolge: 'Reihenfolge',
  luecke: 'Lückentext',
  fehler: 'Fehler finden',
  eingabe: 'Mathe-Tastatur',
  aufdecken: 'Aufdecken',
};
const ALL_TYPES = Object.keys(TYPE_NAMES);
const COUNTS = [10, 15, 25, 0]; // 0 = alle

export function viewUeben(root: HTMLElement) {
  const { due, fresh } = counts();
  const n = due + Math.min(fresh, NEW_PER_DAY);

  root.innerHTML = `
    <header class="page-head"><h1 class="topic-title">Üben</h1>
      <p class="topic-short">Stell dir ein Quiz zusammen oder wiederhole Karteikarten.${state.bestStreak ? ` Deine längste Serie: ${state.bestStreak} richtig in Folge.` : ''}</p></header>

    <section class="builder" aria-label="Quiz zusammenstellen">
      <h2 class="block-title">Quiz zusammenstellen</h2>

      <div class="b-group">
        <div class="b-head"><h3>Themen</h3>
          <span class="b-quick"><button type="button" class="text-btn" data-tq="alle">Alle</button><button type="button" class="text-btn" data-tq="test">Test-Stoff</button><button type="button" class="text-btn" data-tq="keine">Keine</button></span></div>
        <div class="b-chips" id="b-topics">${topics
          .map((t) => `<button type="button" class="b-chip${t.exkurs ? ' is-exkurs' : ''}" data-t="${t.id}" aria-pressed="false"><span class="b-num">${topicLabel(t)}</span>${t.title}</button>`)
          .join('')}</div>
      </div>

      <div class="b-group">
        <div class="b-head"><h3>Fragetypen</h3>
          <span class="b-quick"><button type="button" class="text-btn" data-yq="alle">Alle</button><button type="button" class="text-btn" data-yq="keine">Keine</button></span></div>
        <div class="b-chips" id="b-types">${ALL_TYPES.map((k) => `<button type="button" class="b-chip" data-y="${k}" aria-pressed="false">${TYPE_NAMES[k]}<span class="b-count"></span></button>`).join('')}</div>
      </div>

      <div class="b-group">
        <div class="b-head"><h3>Anzahl Fragen</h3></div>
        <div class="b-chips" id="b-count">${COUNTS.map((c) => `<button type="button" class="b-chip" data-c="${c}" aria-pressed="false">${c || 'Alle'}</button>`).join('')}</div>
      </div>

      <div class="b-start">
        <p class="b-summary" aria-live="polite"></p>
        <a class="btn" id="b-go" href="#/quiz/eigen">Quiz starten ${icons.next}</a>
      </div>
    </section>

    <a class="tile cards-tile" href="#/heute">
      <span class="tile-top"><span class="tile-title">Karteikarten wiederholen</span>${icons.cards}</span>
      <span class="tile-sub">${n ? `${n} Karten: fällige Wiederholungen und bis zu ${NEW_PER_DAY} neue` : 'Gerade ist nichts fällig.'}</span>
    </a>

    <section class="block">
      <h2 class="block-title">Nach Thema</h2>
      ${chapters
        .map(
          (ch) => `<div class="ov-chapter"><h3><span>${ch.id}</span>${ch.title}</h3><ul class="practice-list">${topics
            .filter((t) => t.chapter === ch.id)
            .map(
              (t) => `<li class="${t.exkurs ? 'is-exkurs' : ''}">
                <span class="pl-name"><span class="ov-num">${t.exkurs ? '<span class="ov-tag">Exkurs</span>' : topicLabel(t)}</span><span class="ov-title">${t.title}</span></span>
                <span class="pl-bar"><span class="bar"><i style="width:${mastery(t)}%"></i></span></span>
                <span class="pl-actions"><a class="btn quiet" href="#/karten/${t.id}/faellig">Karten</a><a class="btn quiet" href="#/quiz/${t.id}">Quiz</a></span>
              </li>`,
            )
            .join('')}</ul></div>`,
        )
        .join('')}
    </section>`;

  let tSel = new Set(state.quizTopics ?? topics.map((t) => t.id));
  let ySel = new Set(state.quizTypes ?? ALL_TYPES);
  let count = state.quizCount ?? 15;

  const go = root.querySelector('#b-go') as HTMLAnchorElement;
  const summary = root.querySelector('.b-summary') as HTMLElement;

  const paint = () => {
    root.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((b) => b.setAttribute('aria-pressed', String(tSel.has(b.dataset.t!))));
    root.querySelectorAll<HTMLButtonElement>('[data-y]').forEach((b) => {
      b.setAttribute('aria-pressed', String(ySel.has(b.dataset.y!)));
      const avail = topics.filter((t) => tSel.has(t.id)).reduce((s, t) => s + t.quiz.filter((q) => q.typ === b.dataset.y).length, 0);
      b.querySelector('.b-count')!.textContent = String(avail);
    });
    root.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.c! === count)));
    const pool = topics.filter((t) => tSel.has(t.id)).reduce((s, t) => s + t.quiz.filter((q) => ySel.has(q.typ)).length, 0);
    const n = count ? Math.min(count, pool) : pool;
    summary.textContent = pool ? `${n} von ${pool} passenden Fragen` : 'Wähle mindestens ein Thema und einen Fragetyp.';
    go.classList.toggle('disabled', !pool);
    go.setAttribute('aria-disabled', String(!pool));
    // Auswahl merken (null = alle, damit neue Themen später automatisch dabei sind)
    state.quizTopics = tSel.size === topics.length ? null : [...tSel];
    state.quizTypes = ySel.size === ALL_TYPES.length ? null : [...ySel];
    state.quizCount = count;
    save();
  };

  const toggle = (set: Set<string>, v: string) => (set.has(v) ? set.delete(v) : set.add(v));
  root.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((b) => b.addEventListener('click', () => (toggle(tSel, b.dataset.t!), paint())));
  root.querySelectorAll<HTMLButtonElement>('[data-y]').forEach((b) => b.addEventListener('click', () => (toggle(ySel, b.dataset.y!), paint())));
  root.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) => b.addEventListener('click', () => ((count = +b.dataset.c!), paint())));
  root.querySelectorAll<HTMLButtonElement>('[data-tq]').forEach((b) =>
    b.addEventListener('click', () => {
      const v = b.dataset.tq;
      tSel = new Set(v === 'alle' ? topics.map((t) => t.id) : v === 'test' ? TEST_SCOPE : []);
      paint();
    }),
  );
  root.querySelectorAll<HTMLButtonElement>('[data-yq]').forEach((b) =>
    b.addEventListener('click', () => {
      ySel = new Set(b.dataset.yq === 'alle' ? ALL_TYPES : []);
      paint();
    }),
  );
  go.addEventListener('click', (e) => {
    if (go.classList.contains('disabled')) e.preventDefault();
  });
  paint();
}
