# Changelog

Alle nennenswerten Änderungen an diesem Projekt. Format nach
[Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionierung nach
[Semantic Versioning](https://semver.org/lang/de/).

## [2.0.1] – 2027-01-01

### Hinzugefügt
- Seitenbild im Windows-Installer mit dem neuen Zeichen.
- Repository: englische README, Entwicklerdoku, Social Preview, Schaubilder, Vorlagen für Issues und Pull Requests, Hinweise zu
  Sicherheitsmeldungen.
- `npm run brand` und `npm run brand:images` erzeugen Logo, Symbole und README-Bilder ohne weitere Grafikprogramme
  (ersetzt `scripts/make-icon.sh`).

### Geändert
- Neues Zeichen, ein Brustkorb mit Wirbelsäule, in App, Website, Installer und Store-Kacheln.
- README neu gegliedert, ausführliche Entwicklerteile stehen in `docs/ENTWICKLUNG.md`.

## [2.0.0] – 2026-12-31

### Hinzugefügt
- Statuszeile mit gewählter Struktur, Ladevorgang, Strukturanzahl, Beschriftungssprache und Version.
- Strg+K springt in die Struktursuche.

### Geändert
- Oberfläche vollständig neu in der Designsprache von Talvix: neue Farb-, Schrift- und Abstandswerte
  (`src/styles/theme.css`), Unterstrich-Reiter, Linien statt Karten, ein Icon-Set, Dialoge mit Bezeichnung links.
- Der Schalter „Strukturen“ blendet die Seitenleiste ganz aus; eine Suche blendet sie wieder ein.
- Fortschritt nach System als Tabelle. Der Balken zeigt nur noch den Anteil gelernter Karten, vorher den höheren
  Wert aus Quiz-Genauigkeit und Kartenanteil.
- Handy: alle Lernmodi in einer Zeile, Meldungen erscheinen oben statt über den Antwortknöpfen.
- Neues Programmsymbol (App, Installer, Store).

### Behoben
- Suche bei eingeklappter Seitenleiste zeigte keine Treffer.

## [1.4.1] – 2026-12-24

### Behoben
- Arterien und Venen (654 Modellteile) waren reinweiß und auf hellem Grund kaum zu sehen; sie sind jetzt rot und blau.
  Auch Magenschleimhaut, einige Lymphknoten und Siebbeinzellen haben wieder ihre Farbe.
- Falsche Schatten im Atlas nach einem Grafik-Reset (z. B. nach Standby, Treiberneustart oder Speichermangel).

### Geändert
- In Bewegung sinkt die Auflösung auf schwachen Rechnern höchstens auf drei Viertel statt auf die Hälfte.

## [1.4.0] – 2026-12-23

### Hinzugefügt
- Körperregionen für alle Strukturen, neu „Schulter und Arm“ und „Hüfte und Bein“. Vorher waren 3.818 von
  5.456 Strukturen nicht zugeordnet; jetzt stehen nur noch übergreifende Strukturen (z. B. Vagusnerv)
  unter „Mehrere Regionen“. Zuordnung über die Lage im 3D-Modell und Namensregeln
  (`scripts/assign-regions.mjs`, `npm run data:regions`).
- Paket für den Microsoft Store (`npm run desktop:store`) und optionale Signatur des Installers.

### Geändert
- 3D-Ansichten laufen auf schwachen Rechnern deutlich flüssiger, ohne Details wegzulassen:
  Es wird nur bei Änderungen gezeichnet, Schatten werden nicht mehr in jedem Bild neu berechnet,
  Strukturen mit gleichem Material werden gesammelt gezeichnet und die Trefferprüfung entsteht erst bei Bedarf.
  Nur in Bewegung sinkt bei zu wenig Leistung kurz die Auflösung, im Stillstand ist das Bild immer voll scharf.

### Behoben
- Falsch zugeordnete Strukturen, z. B. Kreuzbein unter „Bauch“ und ein Fußnerv unter „Brustkorb“.
- Auto-Update der Windows-App: Releases enthalten jetzt `latest.yml`, ohne die keine Updates gefunden wurden.

## [1.3.0] – 2026-12-23

### Hinzugefügt
- Deutsche Fachbegriffe (`nameDe`) für alle 5.456 Strukturen (3.028 Basisnamen), Termlisten in
  `data/terms-de/`, Übernahme mit `scripts/apply-german.js`; Deutsch ist die Standardsprache.
- Deutsche Namen für die Gruppen im Strukturbaum (`src/ui/groupNames.ts`).
- Suche und Freitext-Antworten berücksichtigen Deutsch, Latein und Englisch.
- Einheitliche Linien-Icons und Leerzustände (`src/ui/icons.ts`), Designregeln in `docs/DESIGN.md`.
- Tests gegen englische Reste in deutschen Namen sowie Browser-Tests für die Handy-Ansicht.

### Geändert
- Überarbeitete Oberfläche in Hell und Dunkel: eine Akzentfarbe, Textkontrast mindestens 4,5:1,
  kompaktere Statistik, zentrierte Karteikarten, Ergebnisse mit Farbe, Zeichen und Text.
- Handy-Layout: alle Lernmodi in der Kopfzeile, Seitenleiste startet eingeklappt,
  Tippflächen in der Kopfzeile mindestens 44 px.
- Info-Panel und Karteikarten zeigen zuerst den deutschen Namen.
- UI-Texte zentral in `src/i18n/de.ts`, durchgängig in Du-Anrede.

### Behoben
- Fehler beim Verlassen eines Quiz oder schnellen Moduswechsel, während noch geladen wird.
- „links/rechts“ sowie Ursprung/Ansatz fehlten bei deutschen Namen.
- Zu kleine Symbole für Thema und Einstellungen in der Kopfzeile.
- Zerdrückte Kopfzeile auf schmalen Geräten.

## [1.2.0] – 2026-11-27

### Hinzugefügt
- Freie Kamerasteuerung für Maus, Touchpad und Touchscreen.
- 291 bisher fehlende Strukturen in Strukturbaum, Suche und Quiz.
- Automatische Updates in der Windows-App.

### Behoben
- Desktop-App: Lernfortschritt, Notizen und Einstellungen bleiben nach einem Neustart erhalten.
- Quiz und Kopfzeile sind auch in kleinen Fenstern vollständig sichtbar.

## [1.1.0] – 2026-11-26

### Hinzugefügt
- Schicht-Slider für die Muskulatur: geometrische Schichtberechnung per BVH-Raycasting
  (`src/modules/atlas/MuscleLayers.ts`), Ergebnis im IndexedDB-Store `cache`;
  optional transparente Darstellung abgetragener Schichten.
- ViewCube mit Klick auf Flächen/Kanten/Ecken, Gesamtansicht, 90°-Drehung und
  Zahlenblock-Kürzeln (`src/modules/atlas/ViewCube.ts`).
- Feinsteuerung der Schnittebenen: 0,1-/0,01-%-Schritte, Umschalt-Ziehen, −/+,
  Zahleneingabe, Ebenen-Vorschau; Grenzen beziehen sich auf sichtbare Strukturen.
- Ladefortschritt im Atlas.
- Vitest-Unit-Tests (`tests/`), Skripte `typecheck`, `test`, `check`, `icon`.
- GitHub Actions: `ci.yml` (Typecheck, Tests, Daten-Check, Build, Docker-Smoke-Test,
  Windows-Installer-Probe) und `release.yml` (erkennt neue Versionen auf `main`,
  baut Windows-Installer und Web-ZIP, legt Tag und GitHub-Release an).
- Lesbare Strukturnamen (`formatStructureName()`), Seite und Ursprung/Ansatz ausgeschrieben.
- Dokumentation: `docs/ARCHITECTURE.md`, `docs/RELEASE.md`, dieses Changelog.
- Neues Logo (`public/logo.svg`) und Programmsymbol (`build/icon.ico`).

### Geändert
- `UIManager.ts` (1225 Zeilen) in Module unter `src/ui/` aufgeteilt; `AtlasMode.ts`
  in `src/modules/atlas/` (Szene, Modelle, Schnitt, Schichten, ViewCube) zerlegt;
  `main.css` in thematische Teildateien aufgeteilt, ungenutzte Utility-Klassen entfernt.
- Zentrales Sichtbarkeitsmodell im Atlas; Auswahl hebt alle Meshes einer Struktur hervor.
- Gemeinsamer `PreviewViewer` für Quiz und Beschriftungs-Quiz mit Modell-Cache.
- `DataManager`: O(1)-Zugriff per ID/System, kein `any`, gemeinsame
  `createEmptyProgress()`/`isLearnableStructure()`.
- Gemeinsame Helfer `utils/text.ts` (Escaping, Fuzzy-Match, Mischen) und `utils/sm2.ts`.
- Installer-Dateiname ohne Leerzeichen: `Anatomie-Lernseite-Setup-<version>.exe`.
- Hervorhebungsfarbe auf kontrastreiches Violett geändert.

### Behoben
- „Wo ist …?“ verriet die Antwort durch Hervorhebung; Beschriftungs-Quiz zeigte den Namen in der Frage.
- Zielstruktur im Quiz wurde wegen bereinigter glTF-Knotennamen oft nicht gefunden.
- Pro Quizfrage entstand ein neuer WebGL-Renderer mit eigener Renderschleife (Speicherleck).
- Karteikarten: quadratische Laufzeit beim Sortieren fälliger Karten.
- Einstellungsdialog zeigte gespeicherte Auswahl nicht an; „Alle Daten löschen“ wartete nicht auf das Löschen.
- Thema-Symbol wechselte nie; fehlerhaftes SVG im Sidebar-Symbol; ungültige CSS-Farbe im Ladeoverlay.
- Klick nach dem Drehen der Ansicht wählte versehentlich Strukturen aus.
- Gleichzeitige Ladeanfragen desselben Systems luden das Modell doppelt.
- Fehlende HTML-Maskierung von Strukturnamen in mehreren Ansichten.

- Leerer Atlas, wenn ein Tab mit älterer Version das Datenbank-Upgrade blockierte
  (Fallback auf `structures.json`, Hinweis-Toast, Startanzeige).
- Fortschritt/Lesezeichen/Notizen überschrieben sich gegenseitig (atomares `updateProgress()`).
- Notizen wurden als HTML gerendert; Klick auf Notiz/Lesezeichen schloss das Info-Panel sofort.
- Globale Suche lieferte Beschriftungsknoten ohne Geometrie.
- Quiz-Punktestand aktualisierte sich verspätet; Modusknöpfe falsch markiert;
  Beschriftungs-Quiz speicherte keine Ergebnisse; Antwortzeit immer 0.
- Fortschrittsansicht mit internen Systemnamen und doppeltem Prozentzeichen.

### Entfernt
- Ungenutzte Abhängigkeit Fuse.js.

## [1.0.0]

Erste veröffentlichte Version mit Atlas, Quiz-Modi, Karteikarten, Fortschritt,
Notizen sowie Windows-Installer und GitHub-Pages-Deployment.

[1.4.1]: https://github.com/Seven64/anatomie-lernseite/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/Seven64/anatomie-lernseite/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/Seven64/anatomie-lernseite/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/Seven64/anatomie-lernseite/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/Seven64/anatomie-lernseite/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Seven64/anatomie-lernseite/releases/tag/v1.0.0
