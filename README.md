# Mathe-Klausur

Lern-App für Analysis in der Q12 (bayerisches Gymnasium): Hefteinträge, Karteikarten, Quiz und Probeklausuren.
Läuft im Browser, lässt sich auf iPad und Handy zum Home-Bildschirm hinzufügen und funktioniert danach offline.
Fortschritt, Klausurdatum und Ergebnisse bleiben nur auf dem eigenen Gerät (`localStorage`).

## Starten

```powershell
npm install
npm run dev
```

Dann <http://localhost:5173> öffnen. `npm run build` baut die fertige Seite nach `dist/`.

## Inhalte ergänzen

Alle Inhalte stehen in `content/`, getrennt vom Code. Formeln schreibst du in LaTeX zwischen `$…$` (im Text) oder `$$…$$` (abgesetzt), Brüche immer mit `\frac{…}{…}`.

### Neues Thema

1. In `content/kapitel.yaml` an der richtigen Stelle eintragen:
   ```yaml
   - id: ii4
     num: II.4
     titel: Modellieren von Wachstum
     kurz: Ein kurzer Satz, worum es geht.
   ```
   Für einen Exkurs statt `num` die Zeile `exkurs: true` schreiben.
2. `content/themen/ii4.md` anlegen: der Hefteintrag in Markdown. Kästen:
   ```markdown
   ::: definition Titel        (auch: satz, merke, regel; immer sichtbar)
   Text mit $f(x) = e^x$.
   :::

   ::: beispiel Titel           (auch: herleitung, beweis, fehler; zum Aufklappen)
   …
   :::
   ```
3. `content/themen/ii4.yaml` anlegen mit `karten`, `quiz`, `uebungen` und optional `schaubilder`. Am einfachsten eine vorhandene Datei kopieren, zum Beispiel `ii3.yaml`.

### Karteikarte

```yaml
karten:
  - frage: Leite ab, $f(x) = e^{3x}$.
    antwort: $f'(x) = 3e^{3x}$
    quelle: Buch S. 44/3
```

### Quizfragen (Typen)

```yaml
quiz:
  - typ: mc                     # Auswahl
    frage: Wie lautet $(e^{2x})'$?
    optionen: ['$e^{2x}$', '$2e^{2x}$', '$2xe^{2x}$']
    richtig: 1                  # gezählt ab 0
    erklaerung: Innere Ableitung $2$.
  - typ: eingabe                # Mathe-Tastatur, mathematischer Vergleich
    frage: Leite ab, $f(x) = x^2 \cdot e^x$.
    prefix: "$f'(x) =$"
    answer: e^x(x^2+2x)         # LaTeX, gleichwertige Terme zählen als richtig
    vars: [x]
    loesung: $f'(x) = e^x(x^2 + 2x)$
  - typ: zuordnen
    frage: Ordne zu.
    paare:
      - ['$\sin x$', '$\cos x$']
      - ['$\cos x$', '$-\sin x$']
  - typ: reihenfolge            # Schritte in der richtigen Reihenfolge angeben
    frage: …
    schritte: [Erster Schritt, Zweiter Schritt, Dritter Schritt]
  - typ: luecke
    frage: Ergänze.
    text: Für $k > 1$ ist $k^x$ {0}.
    luecken:
      - { optionen: [steigend, fallend], richtig: 0 }
  - typ: fehler                 # Zeile mit dem Fehler, gezählt ab 0
    frage: Wo ist der Fehler?
    schritte: [Zeile 1, Zeile 2, Zeile 3]
    fehler: 1
  - typ: aufdecken              # auf Papier rechnen, dann selbst bewerten
    frage: …
    loesung: …
```

Tipps zur Schreibweise in YAML: Texte mit einem Doppelpunkt und Leerzeichen (`: `) als Block schreiben (`frage: >-` und den Text in der nächsten Zeile eingerückt). In Listen in eckigen Klammern Formeln in einfache Anführungszeichen setzen.

### Übung

```yaml
uebungen:
  - level: schwer               # schwer, mittel oder leicht
    quelle: Buch S. 48/6
    aufgabe: …
    ansatz: …
    rechnung: …
    ergebnis: …
```

### Klausuraufgabe

In `content/klausur.yaml` unter `aufgaben` eintragen: `themen` (IDs aus `kapitel.yaml`), `niveau` (1 = Test, 2 = schwer), `minuten`, `einleitung` und `teile` mit `aufgabe`, `be` und `loesung` (Erwartungshorizont).

Beim Bauen prüft die App die Struktur. Ein Tippfehler, eine fehlende Angabe oder fehlerhaftes LaTeX bricht den Build mit einer Meldung ab, die Datei und Frage nennt.

## Prüfen

```powershell
python tests/verify.py          # rechnet Ergebnisse mit sympy nach
node tests/e2e.mjs              # Playwright-Test gegen npm run dev
```

## Veröffentlichen

Jeder Push auf `main` baut die Seite über GitHub Actions und veröffentlicht sie auf GitHub Pages (`.github/workflows/deploy.yml`).
