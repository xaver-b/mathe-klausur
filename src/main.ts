import 'katex/dist/katex.min.css';
import '@fontsource/atkinson-hyperlegible-next/400.css';
import '@fontsource/atkinson-hyperlegible-next/600.css';
import '@fontsource/atkinson-hyperlegible-next/700.css';
import '@fontsource-variable/source-serif-4/index.css';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import './styles/base.css';
import './styles/pages.css';
import './styles/learn.css';
import './styles/exam.css';
import { icons } from './icons';
import { THEMES, mastery, save, state, type Theme } from './store';
import { chapters, topics, topicLabel } from './content';
import { viewHome } from './views/home';
import { viewTopic } from './views/topic';
import { viewUeben } from './views/ueben';
import { startRoute } from './views/session';
import { viewKlausur } from './views/klausur';
import { leave } from './nav';

const app = document.getElementById('app')!;
app.innerHTML = `
  <aside class="sidebar" aria-label="Navigation">
    <a class="brand" href="#/">Mathe-Klausur</a>
    <nav class="side-nav">
      <a href="#/" data-r="home">${icons.home}<span>Start</span></a>
      <a href="#/ueben" data-r="ueben">${icons.cards}<span>Üben</span></a>
      <a href="#/klausur" data-r="klausur">${icons.sheet}<span>Klausur</span></a>
    </nav>
    <div class="side-topics"></div>
    <div class="side-theme"></div>
  </aside>
  <div class="frame">
    <header class="appbar">
      <a class="appbar-back icon-btn" href="#/" aria-label="Zurück" hidden>${icons.back}</a>
      <a class="brand" href="#/">Mathe-Klausur</a>
      <nav class="top-nav" aria-label="Hauptnavigation">
        <a href="#/" data-r="home">Start</a>
        <a href="#/ueben" data-r="ueben">Üben</a>
        <a href="#/klausur" data-r="klausur">Klausur</a>
      </nav>
      <div class="theme-menu">
        <button class="icon-btn theme-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Darstellung wählen">${icons.palette}</button>
        <div class="theme-pop" role="menu" hidden></div>
      </div>
    </header>
    <main id="view"></main>
  </div>
  <nav class="tabbar" aria-label="Hauptnavigation">
    <a href="#/" data-r="home">${icons.home}<span>Start</span></a>
    <a href="#/ueben" data-r="ueben">${icons.cards}<span>Üben</span></a>
    <a href="#/klausur" data-r="klausur">${icons.sheet}<span>Klausur</span></a>
  </nav>`;

const view = document.getElementById('view')!;
const back = app.querySelector('.appbar-back') as HTMLAnchorElement;
const themeBtn = app.querySelector('.theme-btn') as HTMLButtonElement;
const themePop = app.querySelector('.theme-pop') as HTMLElement;

// ===== Darstellung =====
const themeOptions = () =>
  THEMES.map(
    (t) => `<button type="button" role="menuitemradio" aria-checked="${state.theme === t.id}" data-theme="${t.id}" class="theme-opt">
      <span class="swatch" style="background:${t.color}"></span>${t.label}</button>`,
  ).join('');

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
  meta.content = THEMES.find((t) => t.id === state.theme)!.color;
  themePop.innerHTML = themeOptions();
  const side = app.querySelector('.side-theme') as HTMLElement;
  side.innerHTML = `<span class="side-label">Darstellung</span><div class="seg">${themeOptions()}</div>`;
}
function setTheme(t: Theme) {
  state.theme = t;
  save();
  applyTheme();
}
app.addEventListener('click', (e) => {
  const opt = (e.target as HTMLElement).closest<HTMLElement>('.theme-opt');
  if (opt) {
    setTheme(opt.dataset.theme as Theme);
    closeThemePop();
  }
});
function closeThemePop() {
  themePop.hidden = true;
  themeBtn.setAttribute('aria-expanded', 'false');
}
themeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  themePop.hidden = !themePop.hidden;
  themeBtn.setAttribute('aria-expanded', String(!themePop.hidden));
});
document.addEventListener('click', (e) => {
  if (!themePop.hidden && !(e.target as HTMLElement).closest('.theme-menu')) closeThemePop();
});

// ===== Seitenleiste mit Themen =====
function renderSideTopics(activeId?: string) {
  const box = app.querySelector('.side-topics') as HTMLElement;
  box.innerHTML = chapters
    .map(
      (ch) => `<p class="side-chapter"><span>${ch.id}</span>${ch.title}</p><ul>${topics
        .filter((t) => t.chapter === ch.id)
        .map((t) => {
          const m = mastery(t);
          return `<li><a href="#/thema/${t.id}" class="${t.exkurs ? 'is-exkurs' : ''}${t.id === activeId ? ' on' : ''}">
            <span class="st-num">${topicLabel(t)}</span><span class="st-title">${t.title}</span>
            <span class="st-ring" style="--p:${m}" title="${m} % gelernt"></span></a></li>`;
        })
        .join('')}</ul>`,
    )
    .join('');
}

// ===== Router =====
function route() {
  leave();
  closeThemePop();
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [page, a, b] = parts;
  const section =
    page === 'thema' ? 'thema'
    : ['heute', 'karten', 'quiz', 'ueben'].includes(page) ? 'ueben'
    : page === 'klausur' ? 'klausur'
    : 'home';
  document.body.dataset.page = page === 'thema' ? 'thema' : page || 'home';
  app.querySelectorAll<HTMLAnchorElement>('[data-r]').forEach((l) => l.classList.toggle('on', l.dataset.r === section));
  back.hidden = section === 'home' || page === 'ueben' || (page === 'klausur' && !a);
  back.href = page === 'thema' ? '#/' : ['karten', 'quiz', 'heute'].includes(page) ? (a && a !== 'mix' ? `#/thema/${a}/${page === 'karten' ? 'karten' : 'quiz'}` : '#/ueben') : '#/';
  renderSideTopics(page === 'thema' ? a : undefined);

  if (page === 'thema') viewTopic(view, a, b || 'heft');
  else if (page === 'ueben') viewUeben(view);
  else if (page === 'heute' || page === 'karten' || page === 'quiz') startRoute(view, page, a, b);
  else if (page === 'klausur') viewKlausur(view, a);
  else viewHome(view);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
applyTheme();
route();
