// Mathe-Eingabe: MathLive-Feld mit eigener Bildschirmtastatur und mathematischem
// Vergleich über die Compute Engine. Wird nur bei Eingabeaufgaben nachgeladen.
import { MathfieldElement } from 'mathlive';
import { ComputeEngine } from '@cortex-js/compute-engine';
import 'mathlive/static.css';

const ce = new ComputeEngine();
let ready = false;

function setup() {
  if (ready) return;
  ready = true;
  MathfieldElement.decimalSeparator = ',';
  MathfieldElement.fontsDirectory = null; // KaTeX-Schriften kommen schon aus dem Bundle
  MathfieldElement.soundsDirectory = null;
  const kb = window.mathVirtualKeyboard;
  kb.layouts = [
    {
      label: 'Mathe',
      tooltip: 'Mathe',
      rows: [
        [
          { latex: '\\frac{#@}{#?}', class: 'small', aside: 'Bruch' },
          { latex: '#@^{#?}', class: 'small', aside: 'Hochzahl' },
          { latex: '\\sqrt{#0}', class: 'small' },
          { latex: 'e' },
          { latex: '\\ln(#0)', label: 'ln' },
          { latex: '\\pi' },
          { latex: '\\sin(#0)', label: 'sin' },
          { latex: '\\cos(#0)', label: 'cos' },
        ],
        ['7', '8', '9', 'x', 't', 'a', { label: '(', latex: '(' }, { label: ')', latex: ')' }, '[backspace]'],
        ['4', '5', '6', { latex: '\\cdot' }, 'k', 'z', '=', '[left]', '[right]'],
        ['1', '2', '3', '0', { label: ',', insert: '{,}' }, '-', '+', '[hide-keyboard]', { label: 'OK', class: 'action', command: 'commit', aside: 'Prüfen' }],
      ],
    },
  ];
  kb.editToolbar = 'none';
  // Platz schaffen, damit die Tastatur den Prüfen-Knopf nicht verdeckt
  let lastH = 0;
  kb.addEventListener('geometrychange', () => {
    const h = Math.round(kb.visible ? kb.boundingRect.height : 0);
    if (h === lastH) return;
    const opened = h > lastH;
    lastH = h;
    document.body.style.setProperty('--kb-h', `${h}px`);
    document.body.classList.toggle('kb-open', h > 0);
    if (opened) {
      const target = document.querySelector('.q-check') ?? document.querySelector('.math-row');
      if (target) {
        const r = target.getBoundingClientRect();
        const limit = window.innerHeight - h - 12;
        if (r.bottom > limit) requestAnimationFrame(() => window.scrollBy({ top: r.bottom - limit }));
      }
    }
  });
}

export function createMathField(host: HTMLElement, onEnter: () => void): MathfieldElement {
  setup();
  const mf = new MathfieldElement();
  mf.mathVirtualKeyboardPolicy = 'auto';
  mf.smartFence = true;
  mf.smartSuperscript = true;
  mf.setAttribute('aria-label', 'Antwort eingeben');
  mf.addEventListener('keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Enter') {
      e.preventDefault();
      onEnter();
    }
  });
  // "Prüfen" auf der Bildschirmtastatur löst "commit" aus. Ein "change" beim
  // Verlassen des Feldes (Fokus woanders) zählt dagegen nicht als Abgabe.
  mf.addEventListener('change', () => {
    if (mf.hasFocus()) onEnter();
  });
  host.appendChild(mf);
  // Eigene Menüs von MathLive ausblenden, sie verwirren am iPad (erst nach dem Einhängen möglich)
  try {
    mf.menuItems = [];
  } catch {
    /* ältere Versionen ohne Menü */
  }
  return mf;
}

export function showKeyboard(mf: MathfieldElement) {
  mf.focus();
  window.mathVirtualKeyboard.show();
}
export function hideKeyboard() {
  window.mathVirtualKeyboard?.hide();
  document.body.classList.remove('kb-open');
  document.body.style.removeProperty('--kb-h');
}

const clean = (s: string) =>
  s
    .replace(/\{,\}/g, '.')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\\left|\\right/g, '')
    .replace(/\\mathrm\{e\}/g, 'e')
    .trim();

/** Entfernt ein führendes "y=", "x=", "k=", "f'(x)=" usw., falls die erwartete Antwort keines hat. */
function stripLhs(latex: string, expected: string) {
  if (expected.includes('=')) return latex;
  const i = latex.indexOf('=');
  return i > 0 && i < 14 ? latex.slice(i + 1) : latex;
}

/** Vergleicht zwei Terme mathematisch: erst symbolisch, sonst an Zufallsstellen numerisch. */
export function sameValue(student: string, expected: string, vars: string[] = []): boolean {
  const s = clean(stripLhs(student, expected));
  const x = clean(expected);
  if (!s) return false;
  let A, B;
  try {
    A = ce.parse(s);
    B = ce.parse(x);
  } catch {
    return false;
  }
  if (!A.isValid) return false;
  const sym = A.isEqual(B);
  if (sym === true) return true;
  const names = Array.from(new Set([...vars, 'x', 't', 'a', 'k', 'z', 'b', 'u']));
  let checked = 0;
  for (let i = 0; i < 7; i++) {
    const scope: Record<string, number> = {};
    for (const n of names) scope[n] = 0.37 + Math.random() * 2.1 + i * 0.11;
    const ra = A.subs(scope).N().re;
    const rb = B.subs(scope).N().re;
    if (!isFinite(ra) || !isFinite(rb)) continue;
    checked++;
    if (Math.abs(ra - rb) > 1e-7 * Math.max(1, Math.abs(rb))) return false;
  }
  return checked >= 3;
}
