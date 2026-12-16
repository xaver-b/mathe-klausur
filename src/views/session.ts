// Lern-Sitzung: Karteikarten (umdrehen, wischen) und Quiz (alle Fragetypen).
import { topicById, topics, type Karte, type QuizItem, type Topic } from '../content';
import { cardIds, cardQueues, itemState, NEW_PER_DAY, quizIds, record, save, state } from '../store';
import { icons } from '../icons';
import { onLeave } from '../nav';
import { fillGaps, renderQuestion, wfSolution, type Outcome } from './questions';

interface Item {
  id: string;
  kind: 'card' | 'quiz';
  topic: Topic;
  card?: Karte;
  quiz?: QuizItem;
}
interface Result {
  item: Item;
  ok: boolean;
  given?: string;
}

const shuffle = <T,>(a: T[]): T[] => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function itemFromId(id: string): Item | null {
  const [tid, key] = id.split(':');
  const t = topicById(tid);
  if (!t) return null;
  const n = +key.slice(1);
  if (key[0] === 'k' && t.karten[n]) return { id, kind: 'card', topic: t, card: t.karten[n] };
  if (key[0] === 'q' && t.quiz[n]) return { id, kind: 'quiz', topic: t, quiz: t.quiz[n] };
  return null;
}

export const TEST_SCOPE = ['e1', 'i1', 'i2', 'e2', 'i3', 'i4'];

/** Routen: #/heute, #/karten/<thema>[/faellig], #/quiz/<thema>, #/quiz/mix/<test|alle> */
export function startRoute(root: HTMLElement, page: string, a?: string, b?: string) {
  let ids: string[] = [];
  let title = '';
  let back = '#/ueben';
  if (page === 'heute') {
    const { due, fresh } = cardQueues();
    ids = [...shuffle(due), ...fresh.slice(0, NEW_PER_DAY)];
    title = 'Heute lernen';
    back = '#/';
  } else if (page === 'karten' && a) {
    const t = topicById(a);
    if (!t) return void (location.hash = '#/');
    const all = cardIds(t);
    ids =
      b !== undefined && /^\d+$/.test(b) ? [`${t.id}:k${b}`]
      : b === 'faellig' ? all.filter((id) => itemState(id).box === 0 || itemState(id).due <= Date.now())
      : all;
    if (!ids.length) ids = all;
    ids = shuffle(ids);
    title = `Karteikarten: ${t.titleText}`;
    back = `#/thema/${t.id}/karten`;
  } else if (page === 'quiz' && a === 'eigen') {
    const tSel = state.quizTopics ?? topics.map((t) => t.id);
    const qSel = state.quizTypes;
    const pool = topics
      .filter((t) => tSel.includes(t.id))
      .flatMap((t) => t.quiz.map((q, i) => ({ id: `${t.id}:q${i}`, typ: q.typ })))
      .filter((x) => !qSel || qSel.includes(x.typ))
      .map((x) => x.id);
    ids = shuffle(pool).slice(0, state.quizCount > 0 ? state.quizCount : pool.length);
    title = 'Eigenes Quiz';
  } else if (page === 'quiz' && a === 'mix') {
    const scope = b === 'test' ? topics.filter((t) => TEST_SCOPE.includes(t.id)) : topics;
    ids = shuffle(scope.flatMap(quizIds)).slice(0, 15);
    title = b === 'test' ? 'Gemischtes Quiz: Test-Stoff' : 'Gemischtes Quiz: alle Themen';
  } else if (page === 'quiz' && a) {
    const t = topicById(a);
    if (!t) return void (location.hash = '#/');
    // #/quiz/<thema>/<nr> öffnet genau eine Frage (zum Teilen und für Tests)
    ids = b !== undefined && /^\d+$/.test(b) ? [`${t.id}:q${b}`] : shuffle(quizIds(t));
    title = `Quiz: ${t.titleText}`;
    back = `#/thema/${t.id}/quiz`;
  }
  const items = ids.map(itemFromId).filter(Boolean) as Item[];
  runSession(root, items, title, back);
}

const PRAISE = ['Richtig.', 'Genau.', 'Stimmt.', 'Sehr gut.', 'Richtig, weiter so.'];
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

function runSession(root: HTMLElement, items: Item[], title: string, back: string) {
  document.body.classList.add('in-session');
  onLeave(() => {
    document.body.classList.remove('in-session');
    import('../mathinput').then((m) => m.hideKeyboard()).catch(() => {});
  });

  if (!items.length) {
    root.innerHTML = `<div class="session-empty"><h1 class="topic-title">Alles erledigt.</h1>
      <p>Gerade ist nichts fällig. Neue Karten kommen morgen dazu, oder du übst ein Thema frei.</p>
      <a class="btn" href="#/ueben">Zum Üben</a></div>`;
    return;
  }

  let i = 0;
  let streak = 0;
  const results: Result[] = [];

  root.innerHTML = `
    <section class="session">
      <header class="session-head">
        <a class="icon-btn" href="${back}" aria-label="Beenden">${icons.close}</a>
        <div class="session-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${items.length}"><i></i></div>
        <span class="session-count"></span>
      </header>
      <p class="session-title">${title}</p>
      <div class="stage"></div>
      <div class="streak" aria-live="polite"></div>
    </section>`;
  const stage = root.querySelector('.stage') as HTMLElement;
  const bar = root.querySelector('.session-progress') as HTMLElement;
  const count = root.querySelector('.session-count') as HTMLElement;
  const streakEl = root.querySelector('.streak') as HTMLElement;

  function progress() {
    bar.querySelector('i')!.style.width = `${(100 * i) / items.length}%`;
    bar.setAttribute('aria-valuenow', String(i));
    count.textContent = `${Math.min(i + 1, items.length)} / ${items.length}`;
  }

  function showStreak() {
    if (![3, 5, 10, 15, 20].includes(streak)) return;
    streakEl.innerHTML = `<span><b>${streak}</b> richtig in Folge</span>`;
    streakEl.classList.remove('pop');
    void streakEl.offsetWidth;
    streakEl.classList.add('pop');
    if (streak > (state.bestStreak ?? 0)) {
      state.bestStreak = streak;
      save();
    }
  }

  function done(item: Item, ok: boolean, given?: string) {
    results.push({ item, ok, given });
    record(item.id, ok);
    streak = ok ? streak + 1 : 0;
    if (ok) showStreak();
  }

  function next() {
    i++;
    if (i >= items.length) return finish();
    show();
  }

  function show() {
    progress();
    const it = items[i];
    const label = `<p class="q-topic">${it.topic.exkurs ? 'Exkurs' : it.topic.num}: ${it.topic.title}${it.card?.quelle ? ` <span class="src">${it.card.quelle}</span>` : ''}</p>`;
    if (it.kind === 'card') showCard(it, label);
    else showQuiz(it, label);
  }

  // ===== Karteikarte =====
  function showCard(it: Item, label: string) {
    stage.innerHTML = `${label}
      <div class="card-zone">
        <div class="flashcard" tabindex="0" role="button" aria-label="Karte umdrehen">
          <div class="fc-inner">
            <div class="fc-face fc-front"><span class="fc-kind">Frage</span><div class="fc-text"><div>${it.card!.frage}</div></div><span class="fc-hint">${icons.flip} Tippen zum Umdrehen</span></div>
            <div class="fc-face fc-back"><span class="fc-kind">Lösung</span><div class="fc-text"><div>${it.card!.antwort}</div></div></div>
          </div>
          <span class="swipe-tag no">Nicht gewusst</span><span class="swipe-tag yes">Gewusst</span>
        </div>
      </div>
      <div class="card-actions" hidden>
        <button class="btn bad" type="button" data-ok="0">${icons.cross} Nicht gewusst</button>
        <button class="btn ok" type="button" data-ok="1">${icons.check} Gewusst</button>
      </div>
      <p class="swipe-note" hidden>Oder wischen: links nicht gewusst, rechts gewusst</p>`;
    const card = stage.querySelector('.flashcard') as HTMLElement;
    const actions = stage.querySelector('.card-actions') as HTMLElement;
    const note = stage.querySelector('.swipe-note') as HTMLElement;
    let flipped = false;
    let decided = false;

    const flip = () => {
      if (flipped) return;
      flipped = true;
      card.classList.add('flipped');
      actions.hidden = false;
      note.hidden = false;
    };
    const decide = (ok: boolean) => {
      if (decided) return;
      decided = true;
      card.classList.add(ok ? 'fly-right' : 'fly-left');
      done(it, ok);
      setTimeout(next, 260);
    };
    actions.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => decide(b.dataset.ok === '1')));
    card.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        flip();
      } else if (flipped && e.key === 'ArrowRight') decide(true);
      else if (flipped && e.key === 'ArrowLeft') decide(false);
    });

    // Wischen
    let x0 = 0;
    let y0 = 0;
    let dx = 0;
    let dragging = false;
    let moved = false;
    card.addEventListener('pointerdown', (e) => {
      x0 = e.clientX;
      y0 = e.clientY;
      dx = 0;
      dragging = true;
      moved = false;
      card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (!moved && Math.abs(dx) < 8) return;
      if (!moved && Math.abs(dy) > Math.abs(dx)) {
        dragging = false;
        return;
      }
      moved = true;
      if (!flipped) return;
      card.style.transition = 'none';
      card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
      card.style.setProperty('--yes', String(Math.max(0, Math.min(1, dx / 110))));
      card.style.setProperty('--no', String(Math.max(0, Math.min(1, -dx / 110))));
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      card.style.transition = '';
      if (!moved) return flip();
      if (!flipped) return flip();
      if (Math.abs(dx) > 100) decide(dx > 0);
      else {
        card.style.transform = '';
        card.style.setProperty('--yes', '0');
        card.style.setProperty('--no', '0');
      }
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
    card.focus({ preventScroll: true });
  }

  // ===== Quizfrage =====
  function showQuiz(it: Item, label: string) {
    stage.innerHTML = `${label}<div class="question"></div><div class="feedback" aria-live="polite"></div>`;
    const qEl = stage.querySelector('.question') as HTMLElement;
    const fb = stage.querySelector('.feedback') as HTMLElement;
    renderQuestion(qEl, it.quiz!, (o: Outcome) => {
      done(it, o.ok, o.given);
      const q = it.quiz!;
      const head = o.self ? (o.ok ? 'Gut gemacht.' : 'Schau dir die Lösung noch einmal an.') : o.ok ? pick(PRAISE) : 'Nicht ganz.';
      fb.innerHTML = `<div class="fb ${o.ok ? 'good' : 'bad'}">
          <div class="fb-head">${o.ok ? icons.check : icons.cross}<b>${head}</b></div>
          ${!o.ok && o.solution ? `<div class="fb-solution">Richtig ist: ${o.solution}</div>` : ''}
          ${q.erklaerung ? `<div class="fb-text">${q.erklaerung}</div>` : ''}
          <div class="fb-actions">
            ${o.canOverride ? '<button class="btn quiet" type="button" data-override>War doch richtig</button>' : ''}
            <button class="btn" type="button" data-next>${i + 1 < items.length ? 'Weiter' : 'Auswerten'}</button>
          </div>
        </div>`;
      fb.classList.add('show');
      const nextBtn = fb.querySelector<HTMLButtonElement>('[data-next]')!;
      nextBtn.addEventListener('click', next);
      fb.querySelector<HTMLButtonElement>('[data-override]')?.addEventListener('click', (e) => {
        const r = results[results.length - 1];
        r.ok = true;
        record(it.id, true);
        record(it.id, true);
        (e.currentTarget as HTMLElement).remove();
        fb.querySelector('.fb')!.className = 'fb good';
        fb.querySelector('.fb-head b')!.textContent = 'Als richtig gewertet.';
      });
      setTimeout(() => {
        nextBtn.focus({ preventScroll: true });
        fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 60);
    });
  }

  function finish() {
    progress();
    bar.querySelector('i')!.style.width = '100%';
    const ok = results.filter((r) => r.ok).length;
    const n = results.length;
    const pct = Math.round((100 * ok) / n);
    const wrong = results.filter((r) => !r.ok);
    const msg = pct === 100 ? 'Alles richtig.' : pct >= 80 ? 'Sehr gut.' : pct >= 60 ? 'Solide. Die Fehler unten lohnen sich noch.' : 'Wiederhole zuerst die Fehler.';
    stage.innerHTML = `
      <div class="summary">
        <div class="ring" style="--p:${pct}"><span>${ok}<small>von ${n}</small></span></div>
        <h2 class="summary-title">${msg}</h2>
        <div class="summary-actions">
          ${wrong.length ? `<button class="btn" type="button" id="again">Fehler wiederholen (${wrong.length})</button>` : ''}
          <a class="btn ghost" href="${back}">Fertig</a>
        </div>
      </div>
      ${
        wrong.length
          ? `<h3 class="block-title" style="margin-top:28px">Zum Nachlesen</h3><ul class="mistakes">${wrong
              .map(
                (r) => `<li><p class="q-topic">${r.item.topic.exkurs ? 'Exkurs' : r.item.topic.num}: ${r.item.topic.title}</p>
                <div class="m-q">${r.item.card?.frage ?? r.item.quiz!.frage}</div>
                <div class="m-a">${r.item.card?.antwort ?? solutionText(r.item.quiz!)}</div></li>`,
              )
              .join('')}</ul>`
          : ''
      }`;
    root.querySelector('.session-title')!.textContent = title;
    stage.querySelector('#again')?.addEventListener('click', () => runSession(root, shuffle(wrong.map((r) => r.item)), `${title}: Fehler`, back));
  }

  show();
}

/** Kurztext der Lösung für die Fehlerliste. */
function solutionText(q: QuizItem): string {
  switch (q.typ) {
    case 'mc':
      return q.optionen[q.richtig] + (q.erklaerung ? ` <span class="muted">${q.erklaerung}</span>` : '');
    case 'eingabe':
    case 'aufdecken':
      return q.loesung ?? '';
    case 'zuordnen':
      return q.paare.map((p: string[]) => `${p[0]} → ${p[1]}`).join('<br>');
    case 'reihenfolge':
      return q.schritte.map((s: string, k: number) => `${k + 1}. ${s}`).join('<br>');
    case 'luecke':
      return fillGaps(q);
    case 'wahrfalsch':
      return wfSolution(q);
    case 'fehler':
      return `Fehler in Zeile ${q.fehler + 1}: ${q.erklaerung ?? ''}`;
    default:
      return q.erklaerung ?? '';
  }
}
