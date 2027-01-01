# DESIGN.md – Designsystem der Anatomie-Lernseite

Seit Version 2.0 folgt die Oberfläche der Designsprache von [Talvix](https://github.com/Seven64/talvix):
ein ruhiges Werkzeug, in dem das 3D-Modell und der Lerninhalt die Hauptrolle spielen.
Alle Werte stehen in `src/styles/theme.css`; dieses Dokument beschreibt die Regeln dazu.

## Grundsätze

- **Der Akzent markiert nur, wo man gerade ist:** Auswahl, Fokus, aktiver Reiter und die eine Hauptaktion (Teal, `--accent`).
- **Linien statt Karten.** Bereiche trennt `--line`; Schatten haben nur schwebende Elemente (Dialog, Meldung, Hinweis).
- **Rahmen und Arbeitsfläche:** Kopf, Seitenleiste und Statuszeile liegen auf `--bg`, der Inhalt samt 3D-Ansicht auf `--surface`.
- **Bedeutungsfarben** (`--ok`, `--warn`, `--error`) nur für Rückmeldungen und zerstörende Aktionen, immer mit Symbol und Text.
- **Keine CDNs und Webfonts:** Systemschriften, CSP-konform.

## Tokens

| Gruppe | Variablen |
|--------|-----------|
| Flächen, Linien | `--bg`, `--surface`, `--sunken` (Überfahren), `--line`, `--line-strong` (Feldränder, mind. 3:1), `--scrim` |
| Text | `--ink`, `--ink-muted` |
| Akzent | `--accent`, `--accent-hover`, `--accent-soft` (Auswahl), `--on-accent` |
| Körpersysteme | `--system-*`: ruhige Töne für die Kennmarke `.system-dot`, immer neben dem Namen, nie als Textfarbe |
| Schrift | `--text-sm` 12, `--text-md` 13 (Basis), `--text-lg` 16, `--text-xl` 24 px; `--mono` für Zähler und Tasten |
| Raum, Form | `--space-1…5` (4, 8, 16, 24, 32 px), `--control` 28 px (Touch 44 px), `--radius` 6 px |
| Bewegung | `--time-fast` 120 ms, `--time` 320 ms mit `--settle`; aus bei `prefers-reduced-motion` |

Hell und Dunkel stehen gemeinsam in `light-dark(hell, dunkel)`. `data-theme` am `<html>` legt `color-scheme` fest,
ohne Attribut entscheidet das Betriebssystem. Three.js liest Farben über `readCssColor()`.

Die Markierung im 3D-Modell bleibt violett (`HIGHLIGHT_COLOR` in `utils/three.ts`): Teal wäre neben Venen, Nerven und
Lymphgefäßen schlecht zu unterscheiden.

## Zeichen

Ein Brustkorb: Bogen mit zwei Rippenpaaren, in der Mitte die Wirbelsäule. In der Oberfläche einfarbig (`renderLogoMark()`), als
Programmsymbol weiß auf Teal mit korallroter Wirbelsäule. Korall kommt nur dort vor. Dateien und Erzeugung: [assets/README.md](assets/README.md).

## Aufbau

- **Titelzeile:** Programmzeichen (einfarbig), Suche (Strg+K), Thema, Einstellungen. Darunter die Lernmodi als Unterstrich-Reiter.
- **Seitenleiste:** Strukturen, Suche, Über. 28-px-Zeilen, Pfeil links; der Schalter „Strukturen“ blendet sie ganz aus.
- **Arbeitsbereich:** Überschrift oben links, Funktionen unten links (`.quiz-answer-row`), höchstens eine Hauptaktion.
- **Strukturdetails** rechts, auf dem Handy als Bogen von unten.
- **Statuszeile:** links Auswahl oder Ladevorgang, rechts Strukturanzahl, Sprache, Version. Auf dem Handy ausgeblendet.

## Bausteine

`src/styles/components.css`: `.btn` (+ `-primary`, `-quiet`, `-danger`), `.btn-icon`, `.select`, `.search-input`, `.textarea`,
`.segmented`, `.facts` (Bezeichnung und Wert), `.stat-row` (Kennzahlen), `.empty-state`; Tabellen als `.data-table` in `pages.css`.
Icons kommen nur aus `src/ui/icons.ts` (24er-Raster, 1,75 px, keine Emojis), Rückmeldungen über `renderBadge()`.

## Barrierefreiheit

- Sichtbarer Fokus (`:focus-visible`, 2 px Akzent); Namen über Text oder `aria-label`.
- Richtig/Falsch immer mit Farbe, Zeichen und Text.
- Bis 768 px einspaltig, alle Lernmodi in einer Zeile. Bei Touch-Bedienung Ziele mindestens 44 px, Felder mindestens 16 px Schrift.
