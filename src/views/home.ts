import { chapters, topics, topicLabel, type Topic } from '../content';
import { counts, daysLeft, mastery, NEW_PER_DAY, save, state } from '../store';
import { icons } from '../icons';

const longDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = (d: Date) => d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
const topicName = (t: Topic) => (t.exkurs ? `<span class="exkurs-tag">Exkurs</span>${t.title}` : `${t.num} ${t.title}`);

function heroHtml(): string {
  const d = daysLeft();
  if (d === null) {
    return `<section class="hero">
      <p class="hero-line">Wann schreibst du die Klausur?</p>
      <label class="date-field"><span>Datum eintragen, dann bekommst du einen Lernplan</span><input type="date" id="exam-date"></label>
    </section>`;
  }
  const line =
    d > 1 ? `Noch <span class="hero-num">${d}</span> Tage bis zur Klausur.`
    : d === 1 ? 'Morgen ist die Klausur.'
    : d === 0 ? 'Heute ist die Klausur. Viel Erfolg!'
    : 'Die Klausur ist vorbei.';
  return `<section class="hero">
    <p class="hero-line">${line}</p>
    <p class="hero-date">${longDate(state.examDate)}
      <label class="link-btn">Datum ändern<input type="date" id="exam-date" value="${state.examDate}" aria-label="Datum der Klausur"></label></p>
  </section>`;
}

export interface PlanDay { date: Date; topics: Topic[]; exam: boolean; review: boolean }

/** Lernplan bis zur Klausur: schwächste Themen zuerst, am letzten Tag eine Probeklausur. */
export function plan(): PlanDay[] {
  const d = daysLeft();
  if (d === null || d < 1) return [];
  const sorted = topics.slice().sort((a, b) => mastery(a) - mastery(b) || topics.indexOf(a) - topics.indexOf(b));
  const learnDays = Math.max(1, d - 1);
  const per = Math.ceil(sorted.length / learnDays);
  const out: PlanDay[] = [];
  for (let i = 0; i < d; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const exam = i === d - 1 && d > 1;
    const part = exam ? [] : sorted.slice(i * per, i * per + per);
    out.push({ date, topics: part, exam, review: !exam && part.length === 0 });
  }
  return out;
}

function todayHtml(): string {
  const days = plan();
  if (!days.length) return '';
  const t = days[0];
  const items = t.exam
    ? `<li><a href="#/klausur"><span class="today-num">Klausur</span>Probeklausur schreiben${icons.next}</a></li>`
    : t.review
      ? `<li><a href="#/heute"><span class="today-num">Karten</span>Fällige Karten wiederholen${icons.next}</a></li>`
      : t.topics.map((x) => `<li><a href="#/thema/${x.id}"><span class="today-num">${topicLabel(x)}</span>${x.title}${icons.next}</a></li>`).join('');
  const rows = days
    .map((p, i) => {
      const when = i === 0 ? 'Heute' : i === 1 ? 'Morgen' : shortDate(p.date);
      const what = p.exam
        ? '<a href="#/klausur">Probeklausur</a>, danach die Fehler wiederholen'
        : p.review
          ? 'Fällige Karten und eine Übung'
          : p.topics.map((x) => `<a href="#/thema/${x.id}">${topicName(x)}</a>`).join(', ');
      return `<li class="${i === 0 ? 'today' : ''}${p.exam ? ' exam' : ''}"><span class="plan-when">${when}</span><span class="plan-what">${what}</span></li>`;
    })
    .join('');
  return `<section class="block today">
    <div class="block-head"><h2 class="block-title">Heute dran</h2><button class="text-btn" type="button" id="plan-toggle" aria-expanded="false">Ganzer Plan</button></div>
    <ul class="today-list">${items}</ul>
    <div id="plan-full" hidden><p class="block-note" style="margin-top:16px">Schwächste Themen zuerst, am letzten Tag eine Probeklausur.</p><ol class="plan">${rows}</ol></div>
  </section>`;
}

function overviewHtml(): string {
  return `<section class="block home-overview"><h2 class="block-title">Themen</h2><div class="overview">${chapters
    .map(
      (ch) => `<div class="ov-chapter"><h3><span>${ch.id}</span>${ch.title}</h3><ul class="ov-list">${topics
        .filter((t) => t.chapter === ch.id)
        .map((t) => {
          const m = mastery(t);
          return `<li><a class="ov-row${t.exkurs ? ' is-exkurs' : ''}" href="#/thema/${t.id}">
            <span class="ov-num">${topicLabel(t)}</span>
            <span class="ov-title">${t.exkurs ? '<span class="ov-tag">Exkurs</span>' : ''}${t.title}</span>
            <span class="ov-bar" title="${m} % gelernt"><i style="width:${m}%"></i></span></a></li>`;
        })
        .join('')}</ul></div>`,
    )
    .join('')}</div></section>`;
}

function historyHtml(): string {
  if (!state.results.length) return '';
  return `<section class="block"><h2 class="block-title">Letzte Probeklausuren</h2><ul class="history">${state.results
    .slice(-4)
    .reverse()
    .map((r) => `<li><span>${r.date}</span><span class="muted">${r.pts} von ${r.max} BE</span><span class="np">${r.np} ${r.np === 1 ? 'Punkt' : 'Punkte'}</span></li>`)
    .join('')}</ul></section>`;
}

export function viewHome(root: HTMLElement) {
  const { due, fresh } = counts();
  const todayNew = Math.min(fresh, NEW_PER_DAY);
  const total = due + todayNew;
  const sub =
    total === 0
      ? 'Gerade ist nichts fällig. Morgen geht es weiter.'
      : [due ? `${due} zum Wiederholen` : '', todayNew ? `${todayNew} neue` : ''].filter(Boolean).join(', ');

  root.innerHTML = `
    <div class="home">
      ${heroHtml()}
      <div class="tiles">
        <a class="tile primary" href="#/heute">
          <span class="tile-top"><span class="tile-title">Heute lernen</span>${icons.next}</span>
          <span><span class="tile-big">${total}<small>Karten</small></span><br><span class="tile-sub">${sub}</span></span>
        </a>
        <a class="tile" href="#/klausur">
          <span class="tile-top"><span class="tile-title">Probeklausur</span>${icons.sheet}</span>
          <span class="tile-sub">2 bis 4 Aufgaben mit Zeitlimit, danach bewertest du dich mit dem Erwartungshorizont.</span>
        </a>
      </div>
      <div class="home-left">${todayHtml()}${overviewHtml()}</div>
      <div class="home-right">${historyHtml()}</div>
    </div>`;

  const input = root.querySelector<HTMLInputElement>('#exam-date');
  input?.addEventListener('change', () => {
    state.examDate = input.value;
    save();
    viewHome(root);
  });
  const toggle = root.querySelector<HTMLButtonElement>('#plan-toggle');
  toggle?.addEventListener('click', () => {
    const full = root.querySelector('#plan-full') as HTMLElement;
    full.hidden = !full.hidden;
    toggle.textContent = full.hidden ? 'Ganzer Plan' : 'Plan schließen';
    toggle.setAttribute('aria-expanded', String(!full.hidden));
  });
}
