import { chapters, topics, topicLabel } from '../content';
import { counts, mastery, NEW_PER_DAY, state } from '../store';
import { icons } from '../icons';

export function viewUeben(root: HTMLElement) {
  const { due, fresh } = counts();
  const n = due + Math.min(fresh, NEW_PER_DAY);
  root.innerHTML = `
    <header class="page-head"><h1 class="topic-title">Üben</h1>
      <p class="topic-short">Karteikarten nach Lernkurve und Quizfragen mit sofortiger Rückmeldung.${state.bestStreak ? ` Deine längste Serie: ${state.bestStreak} richtig in Folge.` : ''}</p></header>
    <div class="tiles">
      <a class="tile primary" href="#/heute">
        <span class="tile-top"><span class="tile-title">Heute lernen</span>${icons.next}</span>
        <span><span class="tile-big">${n}<small>Karten</small></span><br><span class="tile-sub">fällige Wiederholungen und bis zu ${NEW_PER_DAY} neue</span></span>
      </a>
      <div class="tile">
        <span class="tile-top"><span class="tile-title">Gemischtes Quiz</span></span>
        <span class="tile-sub">15 zufällige Fragen aus mehreren Themen</span>
        <span class="mix-row"><a class="btn" href="#/quiz/mix/test">Test-Stoff</a><a class="btn ghost" href="#/quiz/mix/alle">Alle Themen</a></span>
      </div>
    </div>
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
}
