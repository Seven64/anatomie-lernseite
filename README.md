<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-white.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/logo-black.svg">
    <img src="docs/assets/logo-black.svg" alt="Anatomie Lernseite" height="64">
  </picture>
</h1>

<p align="center"><b>Deutsch</b> · <a href="README.en.md">English</a></p>

<p align="center">
  Den menschlichen Körper in 3D erkunden, abfragen und behalten: 5.456 Strukturen auf Deutsch<br>
  Atlas, Quiz und Karteikarten im Browser oder als Windows-App, kostenlos und ohne Konto.
</p>

<p align="center">
  <a href="https://github.com/Seven64/anatomie-lernseite/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Seven64/anatomie-lernseite/ci.yml?branch=main&amp;label=CI&amp;labelColor=0A0A0A&amp;color=5A5A57" alt="Stand der CI"></a>
  <a href="https://github.com/Seven64/anatomie-lernseite/releases/latest"><img src="https://img.shields.io/github/v/release/Seven64/anatomie-lernseite?label=Release&amp;labelColor=0A0A0A&amp;color=5A5A57" alt="Aktuelles Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Code-MIT-5A5A57?labelColor=0A0A0A" alt="Code unter MIT-Lizenz"></a>
  <a href="https://creativecommons.org/licenses/by-sa/4.0/"><img src="https://img.shields.io/badge/Modelle-CC%20BY--SA%204.0-5A5A57?labelColor=0A0A0A" alt="3D-Modelle unter CC BY-SA 4.0"></a>
</p>

<p align="center">
  <a href="https://seven64.github.io/anatomie-lernseite/"><b>Im Browser öffnen</b></a> ·
  <a href="https://github.com/Seven64/anatomie-lernseite/releases/latest"><b>Für Windows herunterladen</b></a>
</p>

<p align="center">
  <a href="#übersicht">Übersicht</a> ·
  <a href="#lernweg">Lernweg</a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#architektur">Architektur</a> ·
  <a href="#lizenz">Lizenz</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/atlas-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/atlas-light.png">
  <img src="docs/images/atlas-light.png" alt="3D-Atlas mit Skelett und Muskulatur, die äußerste Muskelschicht ist abgetragen" width="100%">
</picture>

> [!IMPORTANT]
> Ein Lernwerkzeug, kein Medizinprodukt. Modelle und Bezeichnungen können Fehler enthalten und ersetzen weder Lehrbuch noch ärztlichen Rat.

## Übersicht

| Bereich | Was die Anatomie Lernseite kann |
|---|---|
| **Atlas** | 9 Körpersysteme ein- und ausblenden, Strukturen suchen, isolieren und durchscheinend machen, Strukturbaum nach Körperregionen |
| **Schneiden** | Drei Schnittebenen in Schritten von 0,1 %, mit <kbd>Umschalt</kbd> 0,01 % |
| **Muskelschichten** | Muskeln Schicht für Schicht von außen nach innen abtragen |
| **Beschriftungs-Quiz** | Markierte Struktur benennen; kleine Tippfehler und Umlaute sind kein Problem |
| **Quiz** | „Wo ist …?“ im Modell anklicken oder „Wie heißt …?“ mit vier Antworten, nach System und Region gefiltert |
| **Karteikarten** | Wiederholung nach dem SM-2-Verfahren, Tagesziel, fällige Karten zuerst |
| **Fortschritt** | Genauigkeit und gelernte Karten je Körpersystem, Lernserie, schwache Strukturen |
| **Notizen** | Eigene Notizen und Lesezeichen je Struktur, Export und Import |
| **Sprache** | Bezeichnungen auf Deutsch, Latein oder Englisch |
| **Oberfläche** | Hell und dunkel, Tastatur, Maus, Touchpad und Finger, auch auf dem Smartphone |

Die Schnittebenen blenden nur aus, was vor ihnen liegt. Sie erzeugen keine geschlossenen Schnittflächen.

## Lernweg

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/lernweg-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/lernweg-light.svg">
  <img src="docs/assets/lernweg-light.svg" alt="Erkunden im Atlas, Benennen im Beschriftungs-Quiz, Abfragen im Quiz, Behalten mit Karteikarten. Die letzten drei Schritte zählen für den Fortschritt." width="100%">
</picture>
</p>

Die Modi lassen sich in jeder Reihenfolge nutzen. <kbd>Strg</kbd>+<kbd>K</kbd> springt überall in die Struktursuche.

<details>
<summary><b>Tastenkürzel im Atlas</b></summary>

| Taste | Aktion |
|---|---|
| <kbd>Num 1</kbd> / <kbd>Strg</kbd>+<kbd>Num 1</kbd> | Ansicht von vorne / hinten |
| <kbd>Num 3</kbd> / <kbd>Strg</kbd>+<kbd>Num 3</kbd> | Ansicht von rechts / links (Patientensicht) |
| <kbd>Num 7</kbd> / <kbd>Strg</kbd>+<kbd>Num 7</kbd> | Ansicht von oben / unten |
| <kbd>Num 4</kbd> / <kbd>Num 6</kbd> | Um 90° nach links / rechts drehen |
| <kbd>Pos1</kbd> | Gesamtansicht |
| <kbd>←</kbd> <kbd>→</kbd> auf einem Schnittregler | ±0,1 %, mit <kbd>Umschalt</kbd> ±0,01 % |
| <kbd>Bild↑</kbd> <kbd>Bild↓</kbd> auf einem Schnittregler | ±10 %, mit <kbd>Umschalt</kbd> ±1 % |

</details>

<details>
<summary><b>Weitere Bilder der Oberfläche</b></summary>

| | |
|---|---|
| ![Herz und Gefäße im durchscheinenden Skelett](docs/images/gefaesse-light.png) | ![Gewählte Struktur mit Details](docs/images/details-light.png) |
| Herz und Gefäße im durchscheinenden Skelett | Struktur suchen, isolieren und notieren |
| ![Quizfrage zur markierten Rippe](docs/images/quiz-light.png) | ![Karteikarte mit Bewertung](docs/images/karteikarten-light.png) |
| Quiz „Wie heißt …?“ | Karteikarte mit vier Bewertungen |

</details>

## Quickstart

| Weg | So geht es |
|---|---|
| **Browser** | [Webversion öffnen](https://seven64.github.io/anatomie-lernseite/), nichts zu installieren |
| **Windows-App** | `Anatomie-Lernseite-Setup-<Version>.exe` aus dem [aktuellen Release](https://github.com/Seven64/anatomie-lernseite/releases/latest) installieren; läuft ohne Internet und aktualisiert sich selbst |
| **Eigener Server** | Repository klonen, `docker compose up -d`, dann `http://localhost:8080` |

Die Windows-App ist nicht signiert, Windows warnt deshalb beim ersten Start. Ob die Datei unverändert ist, zeigt der Vergleich mit
`SHA256SUMS.txt` aus dem Release:

```powershell
Get-FileHash .\Anatomie-Lernseite-Setup-*.exe -Algorithm SHA256
```

**Datenschutz:** Fortschritt, Notizen und Einstellungen bleiben im Browser oder in der App auf dem Gerät. Es gibt kein Konto und keine
Auswertung. Die Windows-App fragt beim Start bei GitHub nach einer neuen Version. Zum Umziehen auf ein anderes Gerät in den Einstellungen
„Daten exportieren“ und dort wieder importieren.

## Architektur

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architektur-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/architektur-light.svg">
  <img src="docs/assets/architektur-light.svg" alt="Aus dem Blender-Modell von Z-Anatomy entstehen per Blender-Export neun GLB-Modelle und structures.json. Die App in TypeScript mit Three.js lädt sie je System, speichert in IndexedDB auf dem Gerät und läuft als Website oder als Windows-App." width="100%">
</picture>
</p>

- **Kein Framework.** Die Oberfläche ist reines TypeScript, die 3D-Ansicht nutzt Three.js und gezielte Raycasts mit three-mesh-bvh.
- **Gezeichnet wird nur bei Änderungen**, gleiche Materialien werden zusammengefasst. Das hält auch schwache Rechner flüssig.
- **Nichts kommt von fremden Servern.** Modelle, Decoder und Schriften liegen bei, die Content-Security-Policy lässt sonst nichts zu.

<details>
<summary><b>Aus dem Quellcode bauen und testen</b></summary>

Voraussetzung: Node.js 20 oder neuer.

```sh
git clone https://github.com/Seven64/anatomie-lernseite.git
cd anatomie-lernseite
npm install
npm run dev            # http://localhost:5173
```

```sh
npm run check          # Typecheck, Unit-Tests und Daten-Check wie in der CI
npm run build          # Produktions-Build nach dist/
npm run test:e2e       # Browser- und Desktop-Tests, vorher bauen
npm run desktop:win    # Windows-Installer nach release/
```

Alle Befehle, Projektaufbau, Modell-Export und Fehlersuche: [Entwicklung](docs/ENTWICKLUNG.md).

</details>

## Dokumentation

| Für | Dokument |
|---|---|
| Lernende | [Neuerungen je Version](RELEASE_NOTES.md) |
| Entwicklung | [Entwicklung](docs/ENTWICKLUNG.md), [Architektur](docs/ARCHITECTURE.md), [Designsystem](docs/DESIGN.md), [Änderungen je Version](CHANGELOG.md) |
| Veröffentlichung | [Release-Prozess und Signatur](docs/RELEASE.md), [Logo und Bilder](docs/assets/README.md) |

## Hilfe und Sicherheit

Fehler, falsche Bezeichnungen und Wünsche: [Issue anlegen](https://github.com/Seven64/anatomie-lernseite/issues/new/choose). Sicherheitslücken bitte nicht öffentlich
beschreiben, sondern wie in [SECURITY.md](.github/SECURITY.md) erklärt melden.

## Lizenz

- **Programmcode:** [MIT](LICENSE).
- **3D-Modelle und Daten:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Wer die Modelle weitergibt, muss die Lizenz beibehalten und die Quellen nennen.
- **Bibliotheken:** three.js und three-mesh-bvh (MIT), idb (ISC), Draco-Decoder (Apache 2.0). Lizenztexte in [`public/licenses/`](public/licenses) und [`public/vendor/draco/`](public/vendor/draco).

Quellen der Modelle und Daten:

- [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy)
- BodyParts3D, The Database Center for Life Science (DBCLS)
- Wikipedia, Anatomie-Artikel (CC BY-SA 3.0)
- Universität Basel, anatomische Präparate
- Universität Tokio, digitale Anatomie-Modelle
- Universität Zürich, medizinische Bilddaten

Dieselben Hinweise stehen in der App unter „Über“ und im Installationsassistenten.
