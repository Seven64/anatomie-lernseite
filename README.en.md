<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-white.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/logo-black.svg">
    <img src="docs/assets/logo-black.svg" alt="Anatomie Lernseite" height="64">
  </picture>
</h1>

<p align="center"><a href="README.md">Deutsch</a> · <b>English</b></p>

<p align="center">
  Explore the human body in 3D, test yourself and remember it: 5,456 structures<br>
  Atlas, quizzes and flashcards in the browser or as a Windows app, free and without an account.
</p>

<p align="center">
  <a href="https://github.com/Seven64/anatomie-lernseite/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Seven64/anatomie-lernseite/ci.yml?branch=main&amp;label=CI&amp;labelColor=0A0A0A&amp;color=5A5A57" alt="CI status"></a>
  <a href="https://github.com/Seven64/anatomie-lernseite/releases/latest"><img src="https://img.shields.io/github/v/release/Seven64/anatomie-lernseite?label=Release&amp;labelColor=0A0A0A&amp;color=5A5A57" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Code-MIT-5A5A57?labelColor=0A0A0A" alt="Code under the MIT license"></a>
  <a href="https://creativecommons.org/licenses/by-sa/4.0/"><img src="https://img.shields.io/badge/Models-CC%20BY--SA%204.0-5A5A57?labelColor=0A0A0A" alt="3D models under CC BY-SA 4.0"></a>
</p>

<p align="center">
  <a href="https://seven64.github.io/anatomie-lernseite/"><b>Open in the browser</b></a> ·
  <a href="https://github.com/Seven64/anatomie-lernseite/releases/latest"><b>Download for Windows</b></a>
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#learning-path">Learning path</a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#license">License</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/atlas-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/atlas-light.png">
  <img src="docs/images/atlas-light.png" alt="3D atlas with skeleton and muscles, the outermost muscle layer is removed" width="100%">
</picture>

> [!IMPORTANT]
> This is a learning tool, not a medical device. Models and names may contain errors and do not replace a textbook or medical advice.
> The user interface is in German; structure names can be shown in German, Latin or English.

## Overview

| Area | What it does |
|---|---|
| **Atlas** | Show and hide 9 body systems, search, isolate and fade structures, structure tree by body region |
| **Cutting** | Three cutting planes in steps of 0.1 %, with <kbd>Shift</kbd> 0.01 % |
| **Muscle layers** | Peel muscles layer by layer from the outside in |
| **Labelling quiz** | Name the highlighted structure; small typos are fine |
| **Quiz** | Click “Where is …?” in the model or answer “What is this called?” with four options, filtered by system and region |
| **Flashcards** | Spaced repetition with the SM-2 method, daily goal, due cards first |
| **Progress** | Accuracy and learned cards per body system, streak, weak structures |
| **Notes** | Personal notes and bookmarks per structure, export and import |
| **Interface** | Light and dark, keyboard, mouse, touchpad and touch, also on phones |

Cutting planes only hide what lies in front of them. They do not create closed cut surfaces.

## Learning path

1. **Explore** in the atlas: rotate, cut, peel layers.
2. **Name** structures in the labelling quiz.
3. **Test** yourself in the quiz.
4. **Remember** with flashcards.

Steps 2 to 4 count towards your progress. Use the modes in any order; <kbd>Ctrl</kbd>+<kbd>K</kbd> opens the structure search everywhere.

<details>
<summary><b>More screenshots</b></summary>

| | |
|---|---|
| ![Heart and vessels inside a translucent skeleton](docs/images/gefaesse-light.png) | ![Selected structure with details](docs/images/details-light.png) |
| Heart and vessels inside a translucent skeleton | Search, isolate and annotate a structure |
| ![Quiz question about the highlighted rib](docs/images/quiz-light.png) | ![Flashcard with ratings](docs/images/karteikarten-light.png) |
| Quiz “What is this called?” | Flashcard with four ratings |

</details>

## Quickstart

| Way | How |
|---|---|
| **Browser** | [Open the web version](https://seven64.github.io/anatomie-lernseite/), nothing to install |
| **Windows app** | Install `Anatomie-Lernseite-Setup-<version>.exe` from the [latest release](https://github.com/Seven64/anatomie-lernseite/releases/latest); works offline and updates itself |
| **Your own server** | Clone the repository, run `docker compose up -d`, then open `http://localhost:8080` |

The Windows app is not signed, so Windows shows a warning on first start. Compare the file with `SHA256SUMS.txt` from the release:

```powershell
Get-FileHash .\Anatomie-Lernseite-Setup-*.exe -Algorithm SHA256
```

**Privacy:** progress, notes and settings stay on your device, in the browser or the app. There is no account and no tracking. The
Windows app asks GitHub for a new version on start.

## Architecture

The 3D models come from Z-Anatomy. A Blender script exports them as nine Draco-compressed GLB files plus `structures.json`. The app is
plain TypeScript with Three.js, stores everything in IndexedDB and runs as a website or inside Electron.

```sh
git clone https://github.com/Seven64/anatomie-lernseite.git
cd anatomie-lernseite
npm install
npm run dev            # http://localhost:5173
npm run check          # type check, unit tests and data check, same as CI
```

Further documentation is in German: [development](docs/ENTWICKLUNG.md), [architecture](docs/ARCHITECTURE.md),
[design system](docs/DESIGN.md), [releases](docs/RELEASE.md).

## Help and security

Bugs, wrong names and ideas: [open an issue](https://github.com/Seven64/anatomie-lernseite/issues/new/choose), English is fine. Please do not describe security
vulnerabilities in public; see [SECURITY.md](.github/SECURITY.md).

## License

- **Code:** [MIT](LICENSE).
- **3D models and data:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). If you share the models, keep the license and credit the sources.
- **Libraries:** three.js and three-mesh-bvh (MIT), idb (ISC), Draco decoder (Apache 2.0). License texts in [`public/licenses/`](public/licenses) and [`public/vendor/draco/`](public/vendor/draco).

Sources: [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy), BodyParts3D (DBCLS), Wikipedia anatomy articles (CC BY-SA 3.0),
University of Basel, University of Tokyo, University of Zurich.
