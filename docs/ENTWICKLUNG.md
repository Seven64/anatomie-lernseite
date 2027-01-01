# Entwicklung

Befehle, Aufbau und Fehlersuche für alle, die am Code arbeiten. Aufbau der Module und Algorithmen: [ARCHITECTURE.md](ARCHITECTURE.md).

## Einrichten

Voraussetzungen: Node.js 20 oder neuer. Docker nur für das Server-Image, Blender 4.x nur für einen neuen Modell-Export.

```bash
npm install
npm run dev            # http://localhost:5173
```

## Befehle

| Befehl | Zweck |
|--------|-------|
| `npm run dev` | Vite-Dev-Server mit Hot Reload |
| `npm run build` | Typecheck (`tsc`) + Produktions-Build nach `dist/` |
| `npm run preview` | `dist/` lokal ausliefern |
| `npm run typecheck` | Nur Typecheck (inkl. `tests/`) |
| `npm test` | Unit-Tests (Vitest), `npm run test:watch` im Watch-Modus |
| `npm run test:e2e` | Browser-Tests (Playwright, Desktop- und Handygröße); vorher `npm run build` |
| `npm run check` | Typecheck + Tests + Daten-Check – dasselbe wie die CI |
| `npm run data:export` | Prüft `structures.json` gegen `public/models` |
| `npm run icon` | Programmsymbol, Store-Kacheln und Installer-Bild aus `public/logo.svg` |
| `npm run brand` | dazu Logo, Banner und Schaubilder in `docs/assets/` (Windows, Python mit `fonttools`) |
| `npm run brand:images` | Bilder der README in `docs/images/` neu aufnehmen; vorher `npm run build` |
| `npm run data:regions` | Ordnet die Strukturen Körperregionen zu (nach neuem Blender-Export ausführen) |
| `npm run desktop:store` | Paket für den Microsoft Store (siehe `RELEASE.md`) |
| `npm run desktop:dir` / `desktop:win` | Electron-App ungepackt bzw. als NSIS-Installer nach `release/` |

Docker: `docker compose up -d` startet die fertige App auf Port 8080, `docker compose --profile dev up dev` den Dev-Server mit Hot Reload.

## Tests und CI

- **Unit-Tests** in `tests/` decken die reine Logik ab: SM-2, Antwortvergleich, Schnittebenen, Schichtzuordnung, Strukturbaum und die
  Konsistenz von `public/structures.json`.
- **Browser- und Desktop-Tests** in `tests/e2e/` laufen mit Playwright gegen den fertigen Build.
- **CI** (`ci.yml`) prüft jeden Push auf `main` und jeden Pull Request: Typecheck, Tests, Daten-Check, Build, Docker-Image mit
  Smoke-Test und Probe-Build des Windows-Installers.
- **Website** (`deploy-pages.yml`) und **Releases** (`release.yml`) entstehen automatisch aus `main`: [RELEASE.md](RELEASE.md).

## Beitragen

1. Branch anlegen, Commits im Stil von [Conventional Commits](https://www.conventionalcommits.org/de/) (`feat:`, `fix:` …).
2. Neue reine Logik in eigene Module mit Tests legen, `npm run check` und `npm run build` ausführen.
3. Pull Request gegen `main` öffnen; die CI muss grün sein.

Regeln im Code: TypeScript strict ohne `any`, Dateien unter etwa 400 Zeilen, Farben nur über Tokens ([DESIGN.md](DESIGN.md)),
Oberflächentexte auf Deutsch.

## Projektaufbau

```
anatomie-lernseite/
├── .github/workflows/          # ci.yml, release.yml, deploy-pages.yml
├── public/
│   ├── models/                 # GLB-Dateien (nach System geordnet)
│   ├── structures.json         # Strukturmetadaten
│   ├── vendor/draco/           # lokaler Draco-Decoder
│   ├── licenses/               # Lizenztexte und Quellenhinweise
│   └── logo.svg                # Programmzeichen und Favicon
├── build/                      # Symbol, Installer-Bild und Store-Kacheln (erzeugt)
├── src/
│   ├── main.ts, App.ts         # Einstieg, Modus-Umschaltung
│   ├── types/index.ts          # zentrale Interfaces
│   ├── styles/                 # main.css importiert theme (Tokens), base, components, layout …
│   ├── ui/                     # UI-Bausteine (Layout, Strukturbaum, Schnitt-/Schicht-Steuerung,
│   │                           #   Info-Panel, Einstellungen, Toasts) + reine Baum-Logik
│   ├── utils/
│   │   ├── DataManager.ts      # IndexedDB (Strukturen, Fortschritt, Cache)
│   │   ├── SettingsManager.ts  # localStorage + Subscriptions
│   │   ├── UIManager.ts        # Fassade über src/ui/
│   │   ├── PreviewViewer.ts    # 3D-Vorschau der Quiz-Modi (Modell-Cache)
│   │   ├── three.ts            # Three.js-Helfer, BVH-Raycasting
│   │   ├── sm2.ts, text.ts     # reine Logik (SM-2, Textvergleich)
│   └── modules/
│       ├── AtlasMode.ts        # Orchestrierung des Atlas
│       ├── atlas/              # AtlasScene, ModelRegistry, CuttingPlanes, MuscleLayers,
│       │                       #   ViewCube + reine Logik (cuttingMath, layerAssignment)
│       ├── LabelQuizMode.ts, QuizMode.ts, FlashcardMode.ts
│       └── ProgressMode.ts, NotesMode.ts
├── tests/                      # Vitest-Unit-Tests, e2e/ mit Playwright
├── docs/                       # Doku, assets/ (Logo, Banner), images/ (Bilder der README)
├── desktop/main.cjs            # Electron-Hauptprozess (eigenes Protokoll app://)
├── installer/license_de.html   # Lizenzseite im NSIS-Installer
├── scripts/
│   ├── export-data.js          # Daten-Check
│   ├── brand/                  # Logo, Banner, Symbole und README-Bilder erzeugen
│   └── blender/                # Blender-Export + Debug-Helfer
├── Dockerfile, Dockerfile.dev, docker-compose.yml
├── nginx.conf, nginx-security-headers.conf
├── CHANGELOG.md, RELEASE_NOTES.md
└── LICENSE                     # MIT-Lizenz für den Projektcode
```

## Einstellungen im localStorage

| Key | Typ | Default | Beschreibung |
|-----|-----|---------|-------------|
| `theme` | `"dark" \| "light" \| "system"` | `"light"` | Farbschema |
| `labelLanguage` | `"latin" \| "de" \| "en"` | `"de"` | Beschriftungssprache |
| `dailyGoal` | `number` | `20` | Tagesziel Karteikarten |
| `showLabels` | `boolean` | `true` | Bezeichnung beim Überfahren einer Struktur anzeigen |
| `cameraDistance` | `number` | `2` | Kameraabstand im Atlas |
| `autoRotate` | `boolean` | `false` | Auto-Rotation im Atlas |

## Modelle neu exportieren

Die 3D-Modelle werden aus dem Z-Anatomy Repository exportiert und für das Web optimiert.

### 1. Z-Anatomy holen

```bash
cd _source
git clone https://github.com/Z-Anatomy/Models-of-human-anatomy.git
# oder: Z-Anatomy.zip entpacken (enthält Startup.blend)
```

### 2. Export ausführen

```bash
# Im Projekt-Root
blender --background --python scripts/blender/export_gltf.py
```

Das Script (`scripts/blender/export_gltf.py`):
- Lädt `Startup.blend` headless
- Iteriert alle Collections (entsprechen Body Systems)
- Wandelt Kurven wie Arterien und Venen vor dem GLB-Export in Mesh-Geometrie um
- Überführt die Originalfarben aus Blender-Materialien mit Spezial-Shadern in GLB-kompatible Materialien
- Exportiert jede Collection als **Draco-komprimierte GLB**
- Erstellt `structures.json` mit Metadaten (ID, Names, System, Region, ObjectName, GLB-Datei)

### 3. Nacharbeiten

Der Export schreibt direkt nach `public/models`. Danach `npm run data:regions` ausführen und die Version in `public/structures.json`
zusammen mit `STRUCTURES_VERSION` in `src/utils/DataManager.ts` anheben, sonst lädt die App die neuen Daten nicht.

## Fehlersuche

| Problem | Lösung |
|---|---|
| Modelle laden nicht | Liegt `public/models/<system>/<system>.glb` vor? Meldet der Netzwerk-Tab 404, den Modell-Export ausführen. |
| Blender startet unter WSL nicht | `sudo apt-get install -y libsm6 libxext6 libxrender1 libxi6 libgl1-mesa-glx`, dann `blender --background --version` |
| IndexedDB meldet „Quota Exceeded“ | In den Einstellungen Daten exportieren, Speicher der Seite leeren, Daten importieren. |
| Schichtregler bleibt bei „Berechne …“ | Die Berechnung läuft einmalig beim ersten Einblenden der Muskulatur, am Desktop etwa 5 Sekunden. „Alle Daten löschen“ setzt das Ergebnis zurück. |
