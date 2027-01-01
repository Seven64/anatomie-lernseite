# Logo und Bilder

Das Zeichen ist ein Brustkorb: der Bogen mit zwei Rippenpaaren, in der Mitte die Wirbelsäule. Auf GitHub erscheint es schwarz-weiß aus
`#0A0A0A` und `#FFFFFF`, in der App einfarbig, als Programmsymbol weiß auf Teal mit korallroter Wirbelsäule.

| Datei | Zweck |
|---|---|
| `mark-black`, `mark-white` (SVG, PNG) | Zeichen allein, transparent |
| `logo-black`, `logo-white` (SVG) | Zeichen mit Schriftzug, transparent; `black` für hellen, `white` für dunklen Grund |
| `avatar` (SVG, PNG) | Quadratisches Profilbild, 512 × 512, auch rund zugeschnitten lesbar |
| `banner` (SVG, PNG) | Social Preview, 1280 × 640 |
| `architektur-*`, `lernweg-*` (SVG) | Schaubilder der README für hellen und dunklen Modus |

Alles neu erzeugen: `npm run brand`. Texte und Farben stehen in `scripts/brand/render.py`, die Bilder nicht von Hand ändern. Wer das Zeichen
ändert, passt es an drei Stellen an: `public/logo.svg`, `renderLogoMark()` in `src/ui/icons.ts` und `mark()` in `render.py`.

Die Bildschirmfotos in `docs/images/` nimmt `npm run brand:images` auf. Sie zeigen Modelle von Z-Anatomy und stehen wie diese unter CC BY-SA 4.0.

## Auf GitHub hochladen

GitHub übernimmt diese beiden Bilder nicht aus dem Repository.

- **Social Preview:** im Repository *Settings → General → Social preview → Edit → Upload an image*, dann `banner.png` wählen.
- **Profilbild:** im Konto *Settings → Public profile → Profile picture → Edit → Upload a photo*, dann `avatar.png` wählen. Ein Repository
  hat kein eigenes Bild, GitHub zeigt dort das des Kontos.
