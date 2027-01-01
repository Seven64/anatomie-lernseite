"""Erzeugt die Grafiken für GitHub (docs/assets) als SVG: Zeichen, Logo, Avatar, Social Preview
und die Schaubilder der README, je für hellen und dunklen Hintergrund.

Texte werden zu Pfaden, damit die SVGs überall gleich aussehen. PNGs und Programmsymbole
erzeugt danach scripts/brand/render-png.mjs (beides zusammen: npm run brand).
Voraussetzung: Windows (Segoe UI, Consolas), pip install fonttools"""
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).resolve().parents[2] / "docs" / "assets"
FONTS = Path("C:/Windows/Fonts")
NAME = "Anatomie Lernseite"
BLACK, WHITE = "#0A0A0A", "#FFFFFF"
THEMES = {  # Grautöne wie in src/styles/theme.css
    "light": dict(ink=BLACK, paper=WHITE, line="#8A8A86", muted="#5A5A57"),
    "dark": dict(ink=WHITE, paper=BLACK, line="#7A7A7A", muted="#A8A8A4"),
}


class Face:
    """Schrift, deren Text als SVG-Pfad ausgegeben wird."""

    def __init__(self, file):
        self.font = TTFont(FONTS / file)
        self.glyphs, self.cmap = self.font.getGlyphSet(), self.font.getBestCmap()
        self.upm = self.font["head"].unitsPerEm

    def width(self, text, size, track=0):
        return sum(self.glyphs[self.cmap[ord(c)]].width for c in text) * size / self.upm + track * (len(text) - 1)

    def text(self, x, y, text, size, fill, anchor="start", track=0):
        x -= {"start": 0, "middle": 0.5, "end": 1}[anchor] * self.width(text, size, track)
        k = size / self.upm
        pen = SVGPathPen(self.glyphs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
        for c in text:
            glyph = self.glyphs[self.cmap[ord(c)]]
            glyph.draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
            x += glyph.width * k + track
        return f'<path fill="{fill}" d="{pen.getCommands()}"/>'


BOLD, SEMI, REGULAR, CODE = Face("segoeuib.ttf"), Face("seguisb.ttf"), Face("segoeui.ttf"), Face("consolab.ttf")


def mark(color, x=0, y=0, k=1):
    """Brustkorb mit Wirbelsäule, dieselbe Geometrie wie renderLogoMark() in src/ui/icons.ts."""
    return (f'<g transform="translate({x} {y}) scale({k})" fill="none" stroke="{color}" stroke-width="6">'
            '<path d="M12 51V29a20 20 0 0 1 40 0V51"/><path d="M12 31H24M40 31H52M12 42H24M40 42H52" stroke-width="5"/>'
            '<path d="M32 22V56" stroke-linecap="round"/></g>')


def svg(name, w, h, title, body, view=None):
    (OUT / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{view or f"0 0 {w} {h}"}" '
        f'role="img" aria-label="{title}">\n<title>{title}</title>\n' + "\n".join(body) + "\n</svg>\n",
        encoding="utf-8", newline="\n")


def rect(x, y, w, h, stroke, fill="none"):
    return f'<rect x="{x + .5}" y="{y + .5}" width="{w - 1}" height="{h - 1}" rx="6" fill="{fill}" stroke="{stroke}"/>'


def line(x1, y1, x2, y2, stroke):
    return f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{stroke}" fill="none"/>'


def arrow(x1, x2, y, color, both=False):
    head = f"M{x2 - 6} {y - 4}L{x2} {y}L{x2 - 6} {y + 4}"
    if both:
        head += f"M{x1 + 6} {y - 4}L{x1} {y}L{x1 + 6} {y + 4}"
    return f'<path d="M{x1} {y}H{x2}{head}" stroke="{color}" fill="none"/>'


def logos():
    for name, color in (("black", BLACK), ("white", WHITE)):
        svg(f"mark-{name}", 512, 512, NAME, [mark(color)], "0 0 64 64")
        # Zuschnitt auf die Kontur: Das Logo steht in der README bündig und ohne Leerraum.
        end = round(60 + BOLD.width(NAME, 42, -0.8))
        svg(f"logo-{name}", end * 4, 53 * 4, NAME,
            [mark(color, -9, -6), BOLD.text(60, 41, NAME, 42, color, track=-0.8)], f"0 0 {end} 53")
    # Zeichen im inneren Kreis, damit auch ein runder Zuschnitt nichts abschneidet
    svg("avatar", 512, 512, NAME, [f'<path fill="{BLACK}" d="M0 0H512V512H0z"/>', mark(WHITE, 42, 36, 6.7)])


def banner():
    c, floor, left = THEMES["dark"], 492, 80
    title = f"{NAME}: den menschlichen Körper in 3D erkunden, abfragen und behalten"
    b = [f'<path fill="{BLACK}" d="M0 0H1280V640H0z"/>']
    k = 8.4
    # Der Bogen steht auf der Linie; die Wirbelsäule endet dort ebenfalls.
    b.append(f'<g transform="translate({1200 - 55 * k} {floor - 51 * k}) scale({k})" fill="none" stroke="{WHITE}" stroke-width="6">'
             '<path d="M12 51V29a20 20 0 0 1 40 0V51"/><path d="M12 31H24M40 31H52M12 42H24M40 42H52" stroke-width="5"/>'
             '<path d="M32 51V25" /><circle cx="32" cy="25" r="3" fill="#FFFFFF" stroke="none"/></g>')
    b.append(BOLD.text(left - 2, 190, "Anatomie", 116, WHITE, track=-3))
    b.append(BOLD.text(left - 2, 304, "Lernseite", 116, WHITE, track=-3))
    b.append(REGULAR.text(left, 372, "Den Körper in 3D erkunden,", 34, WHITE))
    b.append(REGULAR.text(left, 418, "abfragen und behalten", 34, WHITE))
    b.append(line(left, floor + .5, 1200, floor + .5, c["line"]))
    for i, (head, label) in enumerate((("Atlas", "5.456 Strukturen"), ("Quiz", "Wo ist? Wie heißt?"), ("Karten", "Spaced Repetition"))):
        x = left + i * 232
        b.append(f'<path fill="{WHITE}" d="M{x} {floor - 4}h9v9h-9z"/>')
        b.append(CODE.text(x, floor + 46, head, 28, WHITE))
        b.append(REGULAR.text(x, floor + 78, label, 22, c["muted"]))
    x = 1200 - 46 * k
    b.append(CODE.text(x, floor + 46, "Fortschritt", 28, WHITE))
    b.append(REGULAR.text(x, floor + 78, "nach Körpersystem", 22, c["muted"]))
    svg("banner", 1280, 640, title, b)


def architecture(theme):
    c = THEMES[theme]
    ink, muted, stroke = c["ink"], c["muted"], c["line"]

    def box(x, y, w, title, sub):
        return [rect(x, y, w, 68, stroke), SEMI.text(x + 18, y + 29, title, 17, ink), REGULAR.text(x + 18, y + 50, sub, 14, muted)]

    b = box(0, 0, 210, "Z-Anatomy", "Blender-Modell, CC BY-SA")
    b += box(0, 108, 210, "Blender-Export", "Python, Draco-Kompression")
    b += box(0, 216, 210, "Modelle und Namen", "9 GLB, structures.json")
    for y in (68, 176):
        b.append(f'<path d="M105 {y + 6}V{y + 34}M101 {y + 28}L105 {y + 34}L109 {y + 28}" stroke="{ink}" fill="none"/>')
    b += [arrow(218, 332, 250, ink), REGULAR.text(275, 241, "lädt je System", 14, muted, "middle")]
    b += [rect(340, 0, 280, 284, ink, ink), SEMI.text(360, 34, "App", 20, c["paper"]), REGULAR.text(600, 34, "TypeScript", 15, c["paper"], "end")]
    for i, row in enumerate(("3D-Atlas mit Three.js", "Schnitte und Muskelschichten", "Quiz und Karteikarten", "Fortschritt und Notizen")):
        y = 58 + i * 56
        b += [line(360, y + .5, 600, y + .5, stroke), REGULAR.text(360, y + 34, row, 16, c["paper"])]
    b += [arrow(628, 732, 34, ink, both=True), REGULAR.text(680, 25, "speichert", 14, muted, "middle")]
    b += box(740, 0, 220, "IndexedDB", "bleibt auf dem Gerät")
    b += [arrow(628, 732, 142, ink), REGULAR.text(680, 133, "läuft als", 14, muted, "middle")]
    b += box(740, 108, 220, "Website", "GitHub Pages, Docker")
    b += [arrow(628, 732, 250, ink), REGULAR.text(680, 241, "läuft als", 14, muted, "middle")]
    b += box(740, 216, 220, "Windows-App", "Electron, ohne Internet")
    svg(f"architektur-{theme}", 960, 284, f"Aufbau der {NAME}", b)


def learning(theme):
    c = THEMES[theme]
    b = []
    steps = (("Erkunden", "Atlas", "drehen, schneiden,", "Schichten abtragen"),
             ("Benennen", "Beschriftungs-Quiz", "Namen eintippen,", "Tippfehler erlaubt"),
             ("Abfragen", "Quiz", "„Wo ist …?“ und", "„Wie heißt …?“"),
             ("Behalten", "Karteikarten", "Wiederholung nach", "SM-2 und Tagesziel"))
    for i, (verb, mode, *sub) in enumerate(steps):
        x, dark = i * 250, i > 0
        b.append(rect(x, 0, 210, 124, c["ink"] if dark else c["line"], c["ink"] if dark else "none"))
        main, soft = (c["paper"], c["paper"]) if dark else (c["ink"], c["muted"])
        b += [SEMI.text(x + 18, 34, verb, 19, main), REGULAR.text(x + 18, 56, mode, 15, main)]
        b += [REGULAR.text(x + 18, 86 + n * 19, text, 14, soft) for n, text in enumerate(sub)]
        if i:
            b.append(arrow(x - 34, x - 6, 62, c["ink"]))
    b += [rect(0, 142, 16, 16, c["ink"], c["ink"]).replace('rx="6"', 'rx="3"'),
          REGULAR.text(26, 155, "zählt für den Fortschritt: Genauigkeit, Lernserie und schwache Strukturen", 14, c["muted"])]
    svg(f"lernweg-{theme}", 960, 160, "Lernweg vom Erkunden bis zum Behalten", b)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    logos()
    banner()
    for theme in THEMES:
        architecture(theme)
        learning(theme)
