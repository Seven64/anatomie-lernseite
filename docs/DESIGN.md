# DESIGN.md – Designsystem der Anatomie-Lernseite

Dieses Dokument beschreibt das **tatsächliche** Designsystem, wie es in
`src/styles/base.css` (Design-Tokens) und den übrigen Stil-Dateien umgesetzt ist.
Es ersetzt einen früheren Entwurf mit erfundenen Farbwerten, die nie im Code standen.

## Philosophie

- Moderne, ruhige, lernfreundliche Optik; 3D-Viewer als Mittelpunkt.
- Keine Frameworks oder CDNs: reine CSS-Dateien, lokale Systemschriften, CSP-konform.
- Hell- und Dunkelmodus über `data-theme` („light“/„dark“), Systemvorgabe über
  `prefers-color-scheme` (siehe `src/styles/base.css`).

## Farben (CSS-Variablen, Ist-Zustand)

Hell (`:root` / `[data-theme="light"]`):

```css
--bg-primary: #f3f6f6;
--bg-secondary: #ffffff;
--bg-tertiary: #eaf0f0;
--bg-hover: #e3ebeb;
--bg-active: #d6e2e3;
--fg-primary: #16262b;
--fg-secondary: #42555b;
--fg-muted: #55666c;
--fg-inverse: #ffffff;
--accent-primary: #0d6672;
--accent-primary-hover: #0a525c;
--accent-secondary: #0d6672;
--accent-success: #1d7357;
--accent-warning: #855608;
--accent-danger: #b0374b;
--accent-info: #1f6f96;
--border: #d7e1e2;
--border-light: #b9c9cb;
--border-focus: #0d6672;
--border-control: #7a8d92;
--accent-soft: #dcebec;
```

Dunkel (`[data-theme="dark"]`, gleiche Werte bei System-Darkmode ohne gesetztes Attribut):

```css
--bg-primary: #0f1719;
--bg-secondary: #172124;
--bg-tertiary: #1f2c30;
--bg-hover: #27373b;
--bg-active: #30444a;
--fg-primary: #e8f0f1;
--fg-secondary: #c2ced1;
--fg-muted: #9aaaaf;
--fg-inverse: #0f1719;
--accent-primary: #62c3cf;
--accent-primary-hover: #82d3dc;
--accent-secondary: #62c3cf;
--accent-success: #5fc79d;
--accent-warning: #e7b662;
--accent-danger: #f28a98;
--accent-info: #6fbbe0;
--border: #2c3c41;
--border-light: #40545a;
--border-focus: #82d3dc;
--border-control: #6f858b;
--accent-soft: #1d3b41;
```

Je Körpersystem gibt es eine Farbe (`--system-*`, z. B. `--system-skeletal`,
`--system-muscular`, `--system-nervous`) für Baum, Legenden und Einfärbung.

## Typografie und Abstände

- Schriften: Systemschriften (`'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif`
  für Text, `JetBrains Mono`/`Consolas`-Familie für Code) – keine Webfont-Downloads.
- Skala: `--font-size-xs` (12px) bis `--font-size-3xl` (30px), Basis 15px,
  Zeilenhöhen `--line-height-tight/normal` (1.2/1.5).
- Radien: `--radius-sm` 4px, `--radius-md` 7px, `--radius-lg` 10px, `--radius-xl` 14px.
- Schatten: `--shadow-sm/md/lg/xl`, im Dunkelmodus dunkler dimensioniert.
- Übergänge: `--transition-fast` 120ms, `--transition-normal` 200ms.

## Layout und Komponenten

Die Stile sind nach Bereichen getrennt (`base`, `layout`, `tree`, `controls`,
`atlas`, `quiz`, `flashcards`, `progress`, `notes`, `overlays`, `components`,
`utilities`, `responsive`):

- Kopfbereich mit globaler Suche, Modus-Tabs und Theme-Schalter.
- Ein-/ausblendbare Seitenleiste: Strukturbaum (gruppiert nach System/Region,
  filterbar), Suchergebnisse und „Über“-Bereich.
- Atlas: 3D-Canvas mit Schnitt- und Muskelschicht-Steuerung, ViewCube.
- Quiz, Beschriftungs-Quiz, Karteikarten, Fortschritt, Notizen: Karten und
  Buttons mit Feedback (Farbe, Icon und Text), Ladezustände.

## Zustände und Barrierefreiheit

- Sichtbarer Fokus über `--border-focus`; Hover-/Aktiv-Zustände über
  `--bg-hover`/`--bg-active`; deaktivierte Elemente über `disabled`-Attribute.
- ARIA-Labels an der globalen Suche, am Struktur-Filter und an Icon-Buttons.
- Sprachauswahl (Deutsch/Latein/Englisch) in den Einstellungen; Standard ist Deutsch.
- Responsives Verhalten über `responsive.css` (Handy/Tablet/Desktop).

## Gestaltungsregeln

- **Eine Akzentfarbe** (Petrol, `--accent-primary`) für Auswahl, Hauptaktion und Fokus; Erfolg,
  Warnung und Fehler nur für Rückmeldungen. Text erreicht auf allen Flächen mindestens 4,5:1.
- Ränder von Eingabefeldern: `--border-control` (mindestens 3:1). Ausgewählte Listeneinträge: `--accent-soft`.
- Körpersysteme erscheinen als Farbpunkt (`.system-dot`) neben neutralem Text, nie als Textfarbe.
- Icons kommen aus `src/ui/icons.ts` (Linien, 1,75 px); keine Emojis. Leerzustände über `renderEmptyState()`.
- Richtig/Falsch immer mit Farbe, Zeichen und Text.
- Handy (bis 768 px): Kopf zweizeilig mit allen Lernmodi, Seitenleiste startet eingeklappt,
  Strukturdetails als Bogen von unten. Touch-Ziele mindestens 44 px.
