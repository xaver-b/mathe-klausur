import { chapters, topics, topicLabel } from '../content';
import { daysLeft, mastery, save, state } from '../store';
import { icons } from '../icons';

const longDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
function heroHtml(): string {
  const d = daysLeft();
  if (d === null) {
    return `<section class="hero">
      <p class="hero-line">Wann schreibst du die Klausur?</p>
      <label class="date-field"><span>Datum eintragen, dann siehst du den Countdown</span><input type="date" id="exam-date"></label>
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
  root.innerHTML = `
    <div class="home">
      ${heroHtml()}
      <div class="tiles">
        <a class="tile primary" href="#/ueben" id="learn-btn">
          <span class="tile-top"><span class="tile-title">Lernen</span>${icons.next}</span>
          <span class="tile-sub">Karteikarten und Quiz, du wählst Themen und Fragetypen selbst.</span>
        </a>
        <a class="tile" href="#/klausur">
          <span class="tile-top"><span class="tile-title">Probeklausur</span>${icons.sheet}</span>
          <span class="tile-sub">2 bis 4 Aufgaben mit Zeitlimit, danach bewertest du dich mit dem Erwartungshorizont.</span>
        </a>
      </div>
      ${overviewHtml()}
      ${historyHtml()}
    </div>`;

  const input = root.querySelector<HTMLInputElement>('#exam-date');
  input?.addEventListener('change', () => {
    state.examDate = input.value;
    save();
    viewHome(root);
  });
}
