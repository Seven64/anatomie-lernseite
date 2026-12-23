# FORTSCHRITT.md – Stand der Phasen (MASTERPROMPT)

Zuletzt aktualisiert am 22.12.2026. Alle Zahlen unten stammen aus den Läufen
`node scripts/pruefen.mjs`, `node scripts/count-missing.mjs`, `npm test`,
`npm run check` und `npm run build` in diesem Stand.

## Phase A: Deutsche Begriffe – technisch abgeschlossen

- 5.456 Strukturen, 3.028 eindeutige Basisnamen, `nameDe`/`nameEn` vollständig gesetzt.
- Fehlende Übersetzungen: **0** – `pruefen.mjs`, `count-missing.mjs` und
  `tests/germanNames.test.ts` nennen übereinstimmend 0 (vorher zählten die
  Skripte unterschiedlich: 75 bzw. 569 u. a. durch fehlende Allowlist und
  abweichende Basisnamen-Regex).
- Allowlist: 76 Begriffe mit Begründung (`{"term": …, "grund": …}`) in
  `data/terms-de/allowlist.json` – nur Begriffe, die im Deutschen identisch sind.
- Die früheren Lücken aus `data/fehlend-geprueft.json` (629 Basen) sind über
  `data/terms-de/nachtrag.json` eingearbeitet; `????????` und `?x` erhielten
  Bezeichnungen („Unbenannte Vene am Sinus coronarius“,
  „Unbenannter Ast der Arteria canalis pterygoidei“).
- Einheitliche Basisnamen-Logik: `structureBaseName`/`SUFFIX_PATTERN` aus
  `src/utils/text.ts` (inkl. Leerzeichen vor der Kennung und Trimmen am Ende)
  ist jetzt die einzige Definition – verwendet in `tests/germanNames.test.ts`
  (direkter Import), `scripts/apply-german.js`, `scripts/count-missing.mjs`,
  `scripts/pruefen.mjs` und `scripts/extract-terms.js`. Damit waren z. B.
  `Pterygoid process .j` und ` Posterior transverse collateral sulcus.l/.r`
  zuvor falsch bzw. gar nicht zugeordnet (2 verwaiste Übersetzungsschlüssel).
- `scripts/apply-german.js` (einziges ESM-Skript) liest nur `batch-*.json`
  (sortiert) und `nachtrag.json` (Vorrang), ohne englischen Fallback für
  `nameDe`; `nameEn` wird weiterhin aus dem Basisnamen gesetzt.
- `scripts/count-missing.mjs` respektiert die Allowlist, nutzt relative Pfade
  (kein hartkodierter `C:\…`-Pfad mehr) und schreibt `data/fehlend.json`.
- `scripts/konflikte.mjs` dokumentiert doppelte Schlüssel in
  `data/konflikte.json`: **667 Konflikte** (gleicher Schlüssel, verschiedene
  Werte), davon **109 ohne Nachtrag-Eintrag** (dort entscheidet die letzte
  sortierte Batch-Datei). Die 109 Entscheidungen sind noch vom Nutzer zu
  prüfen; an den Werten wurde nichts geändert.
- Tests: 79 bestanden (`npm test`), `npm run check` und `npm run build` grün.

### Offen (Qualität, kein Code-Fehler)

- Die Übersetzungen (Batches und Nachtrag) sind nicht gegen die Terminologia
  Anatomica / Prometheus / Sobotta geprüft. Stichproben werden empfohlen,
  vor allem bei Lymphknoten, Schleimbeuteln und Hirnwindungen.
  Unsichere Begriffe gehören in `data/offen.json` (aktuell nicht angelegt,
  da noch keine strukturiert gesammelt wurden) sowie die 109 Konflikte oben.

## Phase B: Sprache – teilweise abgeschlossen

- Erledigt: Standard-Beschriftungssprache ist Deutsch
  (`labelLanguage: "de"` in `src/utils/settingsData.ts`).
- Erledigt: Das Beschriftungs-Quiz akzeptiert Deutsch, Latein und Englisch
  (inkl. ae/ä- und ss/ß-Normalisierung über `normalizeAnswer`/`fuzzyMatch`
  in `src/utils/text.ts`, getestet in `tests/text.test.ts`).
- Erledigt: Die Suche findet alle drei Sprachen – Strukturbaum
  (`src/ui/StructureTree.ts`) und globale Suche (`src/utils/UIManager.ts`)
  durchsuchen Latein, Deutsch und Englisch.
- Erledigt: Info-Panel und Karteikarten zeigen Deutsch, Latein und Englisch.
- Offen: `src/i18n/de.ts` existiert (offensichtliche Fehler darin wurden
  korrigiert), ist aber **nicht verdrahtet**. Die UI-Texte stehen weiterhin
  direkt in den Modulen. Die Zentralisierung aller UI-Texte (Phase B.2) ist
  ein eigener Schritt und wurde hier nicht vorgetäuscht.
- Offen: Vollständige Durchsicht aller UI-Texte auf fehlerfreies Deutsch
  (Phase B.1) – bisher nur stichprobenartig geprüft.

## Phase C: Redesign – umgesetzt (23.12.2026)

- Neue Tokens, Komponenten und Handy-Layout; Regeln in `docs/DESIGN.md`.
- 3D-Ansicht und alle Lernmodi per Screenshot geprüft (Desktop hell/dunkel, Handy hell).

## Phase D: Abschluss – Version 1.3.0

- `npm run check` und `npm run build` sind grün.
- Browser-Tests: 22 Web-, 4 Handy- und 2 Desktop-Tests bestanden. Drei Atlas-Tests
  (Skelett, Schnittebene, Deckkraft) liefen im gemeinsamen Lauf in Zeitlimits und
  bestanden einzeln; die Grafikkarte stockt dabei auch mit Version 1.2.0.
- Offen: fachliche Gegenprüfung der deutschen Begriffe anhand von Stichproben.
