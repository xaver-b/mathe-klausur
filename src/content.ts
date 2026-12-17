// Typen und Zugriff auf die Inhalte aus content/ (siehe plugins/content.ts).
import raw from 'virtual:content';

export interface Param { name: string; min: number; max: number; step: number; value: number }
export interface PlotFn { f: string; color?: string; dash?: boolean; label?: string; domain?: [number, number] }
export interface PlotPt { x: string; y: string; color?: string; label?: string }
export interface Plot {
  titel: string;
  type?: 'function' | 'circle';
  xr: [number, number];
  yr: [number, number];
  params?: Param[];
  fns?: PlotFn[];
  pts?: PlotPt[];
  asym?: string;
  info?: string;
}
export interface Karte { frage: string; antwort: string; quelle?: string }
export interface QuizItem { typ: string; frage: string; [k: string]: any }
export interface Uebung { level: 'schwer' | 'mittel' | 'leicht'; quelle?: string; aufgabe: string; ansatz?: string; rechnung?: string; ergebnis: string }
export interface Topic {
  id: string;
  num: string | null;
  exkurs: boolean;
  chapter: string;
  title: string;
  titleText: string;
  short: string;
  heft: string;
  karten: Karte[];
  quiz: QuizItem[];
  uebungen: Uebung[];
  plots: Plot[];
}
export interface Chapter { id: string; title: string }

export interface KlausurTeil { aufgabe: string; be: number; loesung: string }
export interface KlausurAufgabe { id: string; themen: string[]; niveau: 1 | 2; minuten: number; einleitung: string; teile: KlausurTeil[]; gruppe?: string }

const data = raw as { chapters: Chapter[]; topics: Topic[]; klausur: KlausurAufgabe[] };
export const chapters = data.chapters;
export const topics = data.topics;
export const klausur = data.klausur;
export const topicById = (id: string) => topics.find((t) => t.id === id);
export const topicLabel = (t: Topic) => (t.exkurs ? 'Exkurs' : t.num ?? '');
