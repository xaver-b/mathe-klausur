// Vite-Plugin: liest content/ (YAML + Markdown mit LaTeX) und liefert es als
// virtuelles Modul "virtual:content". Formeln werden schon beim Bauen mit KaTeX
// gesetzt, die App braucht zur Laufzeit nur noch das KaTeX-CSS.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import MarkdownIt from 'markdown-it';
import container from 'markdown-it-container';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import type { Plugin } from 'vite';

const VIRTUAL = 'virtual:content';
const RESOLVED = '\0' + VIRTUAL;

// Kästen, die immer sichtbar sind (Hefteintrag) und solche, die man aufklappt.
const OPEN_BOXES: Record<string, string> = {
  definition: 'Definition',
  satz: 'Satz',
  merke: 'Merke',
  regel: 'Regel',
};
const FOLD_BOXES: Record<string, string> = {
  beispiel: 'Beispiel',
  herleitung: 'Herleitung',
  beweis: 'Beweis',
  fehler: 'Typische Fehler',
};

function makeMd() {
  const md = new MarkdownIt({ html: true, typographer: false, breaks: false });
  md.use(texmath, {
    engine: katex,
    delimiters: 'dollars',
    katexOptions: { throwOnError: true, strict: 'ignore', output: 'html' },
  });
  for (const [name, label] of Object.entries(OPEN_BOXES)) {
    md.use(container, name, {
      render(tokens: any[], idx: number) {
        const t = tokens[idx];
        if (t.nesting === 1) {
          const title = t.info.trim().slice(name.length).trim();
          const head = title ? `${label}: ${md.renderInline(title)}` : label;
          return `<section class="box box-${name}"><h4 class="box-label">${head}</h4>\n`;
        }
        return '</section>\n';
      },
    });
  }
  for (const [name, label] of Object.entries(FOLD_BOXES)) {
    md.use(container, name, {
      render(tokens: any[], idx: number) {
        const t = tokens[idx];
        if (t.nesting === 1) {
          const title = t.info.trim().slice(name.length).trim();
          const head = title ? `<span class="fold-kind">${label}</span> ${md.renderInline(title)}` : `<span class="fold-kind">${label}</span>`;
          return `<details class="fold fold-${name}"><summary>${head}</summary><div class="fold-body">\n`;
        }
        return '</div></details>\n';
      },
    });
  }
  // Tabellen scrollbar machen
  md.renderer.rules.table_open = () => '<div class="table-wrap"><table>';
  md.renderer.rules.table_close = () => '</table></div>';
  return md;
}

type Dict = Record<string, any>;

// Alle Textfelder mit $…$ in HTML umwandeln. Felder, die Rohdaten sind
// (Ausdrücke für Schaubilder, Antworten für den Vergleich), bleiben unverändert.
const RAW_KEYS = new Set(['id', 'f', 'expr', 'x', 'y', 'answer', 'accept', 'vars', 'wahr', 'grund', 'info', 'color', 'dash', 'typ', 'type', 'name', 'min', 'max', 'step', 'value', 'xr', 'yr', 'level', 'be', 'minuten', 'themen', 'niveau', 'kind', 'richtig', 'asym', 'domain', 'when', 'sicher']);

function renderDeep(md: ReturnType<typeof makeMd>, v: any, key = ''): any {
  if (typeof v === 'string') {
    if (RAW_KEYS.has(key)) return v;
    const block = v.includes('\n\n') || /^\s*[-*] /m.test(v);
    return block ? md.render(v) : md.renderInline(v);
  }
  if (Array.isArray(v)) return v.map((x) => renderDeep(md, x, key));
  if (v && typeof v === 'object') {
    const out: Dict = {};
    for (const [k, x] of Object.entries(v)) out[k] = renderDeep(md, x, k);
    return out;
  }
  return v;
}

// Prüft die Struktur der Inhalte, damit Tippfehler beim Bauen auffallen.
const REQUIRED: Record<string, string[]> = {
  mc: ['frage', 'optionen', 'richtig'],
  eingabe: ['frage', 'answer', 'loesung'],
  zuordnen: ['frage', 'paare'],
  reihenfolge: ['frage', 'schritte'],
  luecke: ['frage', 'text', 'luecken'],
  fehler: ['frage', 'schritte', 'fehler'],
  aufdecken: ['frage', 'loesung'],
  wahrfalsch: ['frage', 'wahr', 'gruende', 'grund'],
};
function validate(id: string, d: Dict) {
  const err = (m: string) => {
    throw new Error(`content/themen/${id}.yaml: ${m}`);
  };
  (d.karten ?? []).forEach((k: Dict, i: number) => (!k.frage || !k.antwort) && err(`Karte ${i + 1} braucht frage und antwort`));
  (d.quiz ?? []).forEach((q: Dict, i: number) => {
    const req = REQUIRED[q.typ];
    if (!req) err(`Quizfrage ${i + 1}: unbekannter typ "${q.typ}"`);
    for (const f of req) if (q[f] === undefined) err(`Quizfrage ${i + 1} (${q.typ}) braucht "${f}"`);
    if (q.typ === 'mc' && !(q.richtig >= 0 && q.richtig < q.optionen.length)) err(`Quizfrage ${i + 1}: richtig zeigt auf keine Option`);
    if (q.typ === 'fehler' && !(q.fehler >= 0 && q.fehler < q.schritte.length)) err(`Quizfrage ${i + 1}: fehler zeigt auf keine Zeile`);
    if (q.typ === 'zuordnen' && q.paare.some((p: any) => !Array.isArray(p) || p.length !== 2)) err(`Quizfrage ${i + 1}: paare müssen Zweierlisten sein`);
    if (q.typ === 'wahrfalsch') {
      if (typeof q.wahr !== 'boolean') err(`Quizfrage ${i + 1}: wahr muss true oder false sein`);
      if (!(q.grund >= 0 && q.grund < q.gruende.length)) err(`Quizfrage ${i + 1}: grund zeigt auf keine Begründung`);
    }
    if (q.typ === 'luecke') {
      const n = (String(q.text).match(/\{\d+\}/g) ?? []).length;
      if (n !== q.luecken.length) err(`Quizfrage ${i + 1}: ${n} Lücken im Text, aber ${q.luecken.length} in luecken`);
      q.luecken.forEach((l: Dict, j: number) => !(l.richtig >= 0 && l.richtig < l.optionen.length) && err(`Quizfrage ${i + 1}, Lücke ${j + 1}: richtig zeigt auf keine Option`));
    }
  });
  (d.uebungen ?? []).forEach((u: Dict, i: number) => {
    if (!['schwer', 'mittel', 'leicht'].includes(u.level)) err(`Übung ${i + 1}: level muss schwer, mittel oder leicht sein`);
    if (!u.aufgabe || !u.ergebnis) err(`Übung ${i + 1} braucht aufgabe und ergebnis`);
  });
}

export function loadContent(root: string) {
  const md = makeMd();
  const dir = path.join(root, 'content');
  const index = yaml.load(fs.readFileSync(path.join(dir, 'kapitel.yaml'), 'utf8')) as Dict;
  const topics: Dict[] = [];
  for (const ch of index.kapitel) {
    for (const t of ch.themen) {
      const base = path.join(dir, 'themen', t.id);
      const ymlPath = base + '.yaml';
      const mdPath = base + '.md';
      const data = fs.existsSync(ymlPath) ? ((yaml.load(fs.readFileSync(ymlPath, 'utf8')) as Dict) ?? {}) : {};
      validate(t.id, data);
      const heft = fs.existsSync(mdPath) ? md.render(fs.readFileSync(mdPath, 'utf8')) : '';
      const rendered = renderDeep(md, data);
      topics.push({
        id: t.id,
        num: t.num ?? null,
        exkurs: !!t.exkurs,
        chapter: ch.id,
        title: md.renderInline(t.titel),
        titleText: t.titel.replace(/\$([^$]*)\$/g, (_: string, m: string) => m.replace(/\\[a-zA-Z]+\s*/g, '').replace(/[{}]/g, '')).trim(),
        short: t.kurz ? md.renderInline(t.kurz) : '',
        heft,
        karten: rendered.karten ?? [],
        quiz: rendered.quiz ?? [],
        uebungen: rendered.uebungen ?? [],
        plots: rendered.schaubilder ?? [],
      });
    }
  }
  const chapters = index.kapitel.map((c: Dict) => ({ id: c.id, title: md.renderInline(c.titel) }));
  const kPath = path.join(dir, 'klausur.yaml');
  const klausur = fs.existsSync(kPath) ? renderDeep(md, (yaml.load(fs.readFileSync(kPath, 'utf8')) as Dict).aufgaben ?? []) : [];
  return { chapters, topics, klausur };
}

export default function contentPlugin(): Plugin {
  let root = process.cwd();
  return {
    name: 'mathe-content',
    configResolved(c) {
      root = c.root;
    },
    resolveId(id) {
      if (id === VIRTUAL) return RESOLVED;
    },
    load(id) {
      if (id !== RESOLVED) return;
      const data = loadContent(root);
      this.addWatchFile(path.join(root, 'content', 'kapitel.yaml'));
      this.addWatchFile(path.join(root, 'content', 'klausur.yaml'));
      for (const t of data.topics) {
        for (const ext of ['.md', '.yaml']) {
          const f = path.join(root, 'content', 'themen', t.id + ext);
          if (fs.existsSync(f)) this.addWatchFile(f);
        }
      }
      return `export default ${JSON.stringify(data)};`;
    },
    handleHotUpdate(ctx) {
      if (ctx.file.includes(`${path.sep}content${path.sep}`) || ctx.file.includes('/content/')) {
        const mod = ctx.server.moduleGraph.getModuleById(RESOLVED);
        if (mod) {
          ctx.server.moduleGraph.invalidateModule(mod);
          ctx.server.ws.send({ type: 'full-reload' });
        }
        return [];
      }
    },
  };
}
