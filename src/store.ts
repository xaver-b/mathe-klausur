// Lokaler Speicher: Fortschritt, Klausurdatum und Ergebnisse bleiben auf dem Gerät.
import { topics, type Topic } from './content';

const KEY = 'mathe-klausur-v1';
export const DAY = 86_400_000;
/** Wiederholungsabstände in Tagen je Stufe (Stufe 0 = neu). */
export const INTERVALS = [0, 1, 2, 4, 8, 16];

export type Theme = 'tafel' | 'schwarz' | 'hell';
export const THEMES: { id: Theme; label: string; color: string }[] = [
  { id: 'tafel', label: 'Tafel', color: '#1c2724' },
  { id: 'schwarz', label: 'Schwarz', color: '#000000' },
  { id: 'hell', label: 'Hell', color: '#f6f8fb' },
];

export interface ItemState { box: number; due: number }
export interface ExamResult { date: string; pts: number; max: number; np: number; scope: string; tasks: string[]; minutes: number }
export interface RunningExam {
  ids: string[];
  scope: string;
  level: string;
  total: number; // Sekunden
  end: number; // Zeitstempel
  done: boolean;
  left?: number;
  grades: Record<string, number>;
  started: number;
  saved?: boolean;
}
interface State {
  theme: Theme;
  examDate: string;
  items: Record<string, ItemState>;
  done: Record<string, boolean>;
  results: ExamResult[];
  exam: RunningExam | null;
  bestStreak: number;
  /** Auswahl im Quiz-Baukasten (null = alle) */
  quizTopics: string[] | null;
  quizTypes: string[] | null;
  quizCount: number;
}

const fresh = (): State => ({ theme: 'tafel', examDate: '', items: {}, done: {}, results: [], exam: null, bestStreak: 0, quizTopics: null, quizTypes: null, quizCount: 15 });

export const state: State = (() => {
  try {
    const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    if (!THEMES.some((t) => t.id === s.theme)) s.theme = 'tafel';
    return s;
  } catch {
    return fresh();
  }
})();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* Speicher voll oder privat: still weiter */
  }
}

export const itemState = (id: string): ItemState => state.items[id] ?? { box: 0, due: 0 };

export function record(id: string, ok: boolean) {
  const s = itemState(id);
  const box = ok ? Math.min(5, s.box + 1) : 1;
  state.items[id] = { box, due: ok ? Date.now() + INTERVALS[box] * DAY : Date.now() };
  save();
}

/** Alle lernbaren Elemente eines Themas (Karteikarten und Quizfragen). */
export function itemIds(t: Topic): string[] {
  return [...t.karten.map((_, i) => `${t.id}:k${i}`), ...t.quiz.map((_, i) => `${t.id}:q${i}`)];
}

export function mastery(t: Topic): number {
  const ids = itemIds(t);
  if (!ids.length) return 0;
  return Math.round((100 * ids.reduce((s, id) => s + itemState(id).box, 0)) / (5 * ids.length));
}

export const cardIds = (t: Topic) => t.karten.map((_, i) => `${t.id}:k${i}`);
export const quizIds = (t: Topic) => t.quiz.map((_, i) => `${t.id}:q${i}`);

/** Fällige und neue Karteikarten über alle Themen. */
export function cardQueues() {
  const now = Date.now();
  const due: string[] = [];
  const fresh: string[] = [];
  for (const t of topics)
    for (const id of cardIds(t)) {
      const s = itemState(id);
      if (s.box === 0) fresh.push(id);
      else if (s.due <= now) due.push(id);
    }
  return { due, fresh };
}

export const NEW_PER_DAY = 10;

export function counts() {
  const { due, fresh } = cardQueues();
  return { due: due.length, fresh: fresh.length };
}

export function daysLeft(): number | null {
  if (!state.examDate) return null;
  const d = new Date(state.examDate + 'T00:00:00');
  const n = new Date();
  n.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - n.getTime()) / DAY);
}
