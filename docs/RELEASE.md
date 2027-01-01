# Release-Prozess

Releases werden vollständig von GitHub Actions gebaut (`.github/workflows/release.yml`).
Die **Version kommt aus `package.json` auf `main`** – ein Tag muss nicht von Hand gesetzt werden.

## Ablauf

1. **Version anheben** (Semantic Versioning) – auf einem Feature-Branch:
   ```bash
   npm version 1.2.0 --no-git-tag-version   # package.json + package-lock.json
   ```
2. `CHANGELOG.md` ergänzen und `RELEASE_NOTES.md` für die neue Version schreiben.
   Die Release-Notes müssen die Versionsnummer enthalten (wird geprüft).
3. `npm run check` und `npm run build` lokal ausführen.
4. Pull Request gegen `main` erstellen, CI abwarten (baut auch den Windows-Installer
   als Probe), mergen.
5. Fertig: Der Push auf `main` startet `release.yml`. Erkennt der Workflow eine Version,
   für die es noch kein Release gibt, baut er alles und legt Tag `vX.Y.Z` und Release an.

Pushes auf `main` ohne Versionsänderung lösen kein neues Release aus (Job `detect`
findet das bestehende Release und beendet den Lauf).

## Was der Workflow macht

| Job | Runner | Ergebnis |
|-----|--------|----------|
| `detect` | Ubuntu | liest die Version aus `package.json`, prüft, ob `vX.Y.Z` schon veröffentlicht ist |
| `verify` | Ubuntu | Typecheck, Tests, Daten-Check; Release-Notes nennen die Version |
| `web` | Ubuntu | `Anatomie-Lernseite-Web-<version>.zip` aus `dist/` |
| `windows` | Windows | `Anatomie-Lernseite-Setup-<version>.exe` (+ `.blockmap` und `latest.yml` für das Auto-Update) per electron-builder |
| `release` | Ubuntu | `SHA256SUMS.txt`, Tag + GitHub-Release mit `RELEASE_NOTES.md` als Text |

Über „Run workflow“ (`workflow_dispatch`) lässt sich der Lauf manuell starten. Standardmäßig
ist dabei **`dry_run` aktiv**: Alles wird gebaut und geprüft (Installer und ZIP liegen als
Artefakte bereit), aber nichts veröffentlicht – ideal, um einen Branch vor dem Merge zu testen:

```bash
gh workflow run release.yml --ref <branch>                 # Probelauf
gh workflow run release.yml --ref main -f dry_run=false    # echtes Release nachholen
```

Ein bereits vorhandenes Release wird nicht überschrieben;
zum Neubau das Release (und ggf. Tag) vorher auf GitHub löschen.

## Code-Signing und SmartScreen

Der Installer ist nicht signiert. Windows zeigt deshalb beim ersten Start „Der Computer wurde durch
Windows geschützt“ (Herausgeber unbekannt). Im Code lässt sich das nicht beheben; ein selbst
erstelltes Zertifikat ändert daran nichts. Die Wege laut
[Microsoft](https://learn.microsoft.com/windows/apps/package-and-deploy/code-signing-options):

| Weg | Kosten | Wirkung |
|-----|--------|---------|
| **Microsoft Store** (MSIX) | kostenlos | keine Warnung, Microsoft signiert das Paket |
| [SignPath Foundation](https://signpath.org) | kostenlos für anerkannte Open-Source-Projekte | geprüfter Herausgeber; Warnung verschwindet mit der Zeit |
| OV-Zertifikat | ca. 150–300 $/Jahr | wie oben |
| Azure Artifact Signing | ca. 10 $/Monat | wie oben; Privatpersonen nur in den USA und Kanada |

**Microsoft Store:** Die App ist im Partner Center als „Anatomie Lernseite“ reserviert (Store-ID `9NLRQV2TQKPG`).
Die Werte aus „Produktidentität“ stehen in `package.json` unter `build.appx` (`identityName`, `publisher`,
`publisherDisplayName`) und müssen genau so bleiben, sonst lehnt der Store das Paket ab.
`npm run desktop:store` ausführen und `release/Anatomie-Lernseite-Store-<version>.appx` im Partner Center
hochladen. Das Paket ist absichtlich unsigniert, Microsoft signiert es nach der Prüfung.

**Zertifikat als PFX:** `CSC_LINK` (Base64) und `CSC_KEY_PASSWORD` als **Repository-Secrets**
hinterlegen; `release.yml` signiert dann automatisch. Zertifikate gehören niemals ins Repository.
Seit 2023 geben viele Anbieter Schlüssel nur noch auf Hardware oder in der Cloud aus; dann muss der
Signaturschritt an deren Werkzeug angepasst werden.

## Webversion

Unabhängig vom Release veröffentlicht `deploy-pages.yml` jeden Push auf `main`
nach erfolgreichem `npm run check` auf GitHub Pages.
