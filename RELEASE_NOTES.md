# Anatomie Lernseite 2.0.1

- **Neues Logo:** ein Brustkorb mit Wirbelsäule, in der App, auf der Website, als Programmsymbol und im Installer.
- **Neue Projektseite auf GitHub** mit aktuellen Bildern, kurzer Anleitung und englischer Fassung.

An den Lernfunktionen hat sich nichts geändert. Dein Lernfortschritt, deine Notizen und Einstellungen bleiben erhalten.

**Hinweis zur Installation:** Der Installer ist nicht signiert, deshalb kann Windows beim ersten Start
„Der Computer wurde durch Windows geschützt“ anzeigen. Lade ihn nur von dieser Seite; mit
`SHA256SUMS.txt` kannst du prüfen, ob die Datei unverändert ist.

---

# Anatomie Lernseite 2.0.0

## Neu in 2.0

- **Komplett neue Oberfläche:** ruhig, dicht und klar gegliedert in der Designsprache von Talvix. Neutrale Flächen,
  feine Linien statt Karten und eine einzige Akzentfarbe, die zeigt, wo du gerade bist. In Hell und Dunkel.
- **Mehr Platz für das 3D-Modell:** Der Strukturbaum ist kompakter und lässt sich ganz ausblenden.
- **Schneller suchen:** Strg+K springt aus jedem Lernmodus in die Struktursuche.
- **Statuszeile:** zeigt die gewählte Struktur, laufende Ladevorgänge, Beschriftungssprache und Version.
- **Fortschritt als Tabelle:** Quiz-Genauigkeit und gelernte Karten je Körpersystem stehen getrennt nebeneinander.
- **Handy:** Alle sechs Lernmodi liegen mit Symbol in einer Zeile.
- **Neues Programmsymbol.**

Dein Lernfortschritt, deine Notizen und Einstellungen bleiben erhalten.

**Hinweis zur Installation:** Der Installer ist nicht signiert, deshalb kann Windows beim ersten Start
„Der Computer wurde durch Windows geschützt“ anzeigen. Lade ihn nur von dieser Seite; mit
`SHA256SUMS.txt` kannst du prüfen, ob die Datei unverändert ist.

---

# Anatomie Lernseite 1.4.1

## Behoben in 1.4.1

- **Gefäße sind wieder sichtbar:** Arterien erscheinen rot, Venen blau. Bisher waren die meisten reinweiß und
  auf hellem Hintergrund kaum zu erkennen.
- **Falsche Schatten im 3D-Atlas:** Nach Standby, Treiberneustart oder bei knappem Grafikspeicher blieb das
  Modell falsch schattiert. Das Bild wird jetzt vollständig neu aufgebaut.
- **Schärfer in Bewegung:** Auf schwachen Rechnern sinkt die Auflösung beim Drehen weniger stark.

## Neu in 1.4

- **Flüssiger auf schwachen Rechnern:** Der 3D-Atlas lädt schneller, dreht sich flüssiger und belastet den
  Rechner im Stillstand kaum noch. Alle Details bleiben erhalten.
- **Alle Strukturen haben eine Körperregion:** neu sind „Schulter und Arm“ sowie „Hüfte und Bein“. Das hilft
  im Strukturbaum und beim Filtern im Quiz.
- **Updates:** Die Windows-App findet neue Versionen wieder selbst.

**Hinweis zur Installation:** Der Installer ist nicht signiert, deshalb kann Windows beim ersten Start
„Der Computer wurde durch Windows geschützt“ anzeigen. Lade ihn nur von dieser Seite; mit
`SHA256SUMS.txt` kannst du prüfen, ob die Datei unverändert ist.

---

# Anatomie Lernseite 1.3.0

## Neu in 1.3

- **Überarbeitete Oberfläche:** ruhigere Farben mit einer Akzentfarbe, besser lesbare Kontraste,
  einheitliche Symbole und klare Leerzustände, in Hell und Dunkel.
- **Handy:** alle Lernmodi in der Kopfzeile, die Seitenleiste startet eingeklappt, größere Tippflächen.
- **Fachbegriffe:** alle 3.028 Strukturnamen einzeln durchgesehen, auch die Gruppen im Strukturbaum sind deutsch.
  Seitenangaben sowie Ursprung und Ansatz stehen nun auch bei deutschen Namen.
- **Behoben:** Fehler beim Verlassen eines Quiz, während das 3D-Modell noch lädt.

---

# Anatomie Lernseite 1.2.0

Version 1.2 bringt eine frei bewegliche Kamera für Maus, Touchpad und Touchscreen,
fast 300 bisher fehlende Strukturen, automatische Updates in der Desktop-App und ein
Quiz-Layout, das auch in kleinen Fenstern funktioniert.

## Highlights

- **Freie Kamerasteuerung:** Drehen ohne Sperre an den Polen, Zoom zum Mauszeiger,
  Verschieben mit rechter/mittlerer Maustaste oder Umschalt/Strg + links.
  Doppelklick fokussiert die Struktur unter dem Zeiger bzw. passt die Ansicht ein;
  Pfeiltasten und +/− funktionieren ebenfalls.
- **Touchpad und Touch:** Zwei Finger zoomen und drehen, Pinch zoomt fein. Auf
  Touchscreens dreht ein Finger, zwei Finger zoomen und verschieben, Doppeltipp
  fokussiert.
- **291 neue Strukturen:** u. a. alle Hirn- und peripheren Nerven, Ösophagus und
  Jejunum waren im 3D-Modell vorhanden, fehlten aber in Strukturbaum, Suche und Quiz.
- **Automatische Updates** in der Windows-App über GitHub-Releases.

## Verbesserungen und Fehlerbehebungen

- Desktop-App: Lernfortschritt, Notizen und Einstellungen gingen bisher bei jedem
  Neustart verloren. Die App nutzt jetzt einen festen Ursprung, die Daten bleiben
  erhalten. Die App startet außerdem nur noch einmal.
- ViewCube-Flüge nach oben und unten haben die richtige Hochrichtung; beim starken
  Hineinzoomen bleibt die Tiefendarstellung scharf.
- 3D-Schriftzüge wie „SKELETAL SYSTEM“ erscheinen nicht mehr im Atlas und im Quiz.
- Faszien und Retinakula sind eine eigene Ebene und beim ersten Einblenden der
  Muskulatur verborgen, damit sie die Muskeln nicht verdecken.
- Quiz und Beschriftungs-Quiz: Eingabe und Knöpfe bleiben auch in kleinen Fenstern
  sichtbar, die Rückmeldung erscheint über der 3D-Ansicht und wird von
  Bildschirmlesern angesagt.
- Hervorhebungen (ausgewählte Struktur, richtige/falsche Antwort) werden wieder in
  Farbe angezeigt.
- Das geschlossene Info-Panel ist nicht mehr per Tab-Taste erreichbar; der ViewCube
  weicht dem geöffneten Panel aus. Auf dem Handy belegt das Panel weniger Platz.
- Im Einstellungsdialog überdeckt die Fußzeile den Inhalt nicht mehr.
- In schmalen Fenstern und auf dem Handy werden die Symbole der Kopfzeile nicht mehr
  gestaucht; die Modus-Leiste lässt sich bei Bedarf seitlich scrollen.
- Karteikarten: Beim Erreichen des Tagesziels erscheint eine Abschlussansicht,
  der Tageszähler bleibt nach dem Neuladen erhalten, „Neu mischen“ funktioniert
  wieder, und nach dem Bewerten lässt sich mit Leertaste und den Tasten 1–4 weiterlernen.
- Notizen: Wird im Editor eine andere Struktur gewählt, wird die Notiz dorthin
  verschoben (bisher wurde die Auswahl ignoriert). Der Editor wird nicht mehr vom
  Info-Panel des Atlas verdeckt.
- Quiz: Nach einem Moduswechsel zeigen Filter und „Wo ist …?“/„Wie heißt …?“
  wieder den tatsächlich aktiven Zustand.
- Datensicherung in den Einstellungen enthält jetzt die Einstellungen (Theme,
  Sprache, Tagesziel …); „Alle Daten löschen“ setzt sie zurück.
- Fortschrittsimport älterer oder unvollständiger Dateien bricht die Notizen-Ansicht
  nicht mehr; vorhandene Notizen und Lesezeichen bleiben erhalten.
- Nach dem Ausblenden der gewählten Struktur bleibt „Ansicht zurücksetzen“ verfügbar.
- Neue Tests für Kameraberechnung, Desktop-App (Start, Darstellung, Speichern
  über Neustarts) und End-to-End-Tests aller Lernmodi der Web-App.

## Windows-Download

Lade `Anatomie-Lernseite-Setup-1.2.0.exe` aus den Release-Assets herunter und
starte den Installer. Blender muss auf dem Zielrechner nicht installiert sein.
Die Prüfsummen stehen in `SHA256SUMS.txt`.

**Hinweis:** Diese Installer-Datei ist nicht mit einem Authenticode-Zertifikat
signiert. Windows kann deshalb vor dem Start eine Herausgeber-Warnung anzeigen.

## Webversion

Die [Webversion](https://Seven64.github.io/anatomie-lernseite/) ist über GitHub
Pages verfügbar. Das Release enthält außerdem
`Anatomie-Lernseite-Web-1.2.0.zip` für eigenes Hosting.

## Lizenzen

Der Programmcode steht unter der MIT-Lizenz. Die mitgelieferten Anatomiemodelle
und -daten werden unter CC BY-SA 4.0 mit Quellenhinweisen weitergegeben. Weitere
Komponenten (u. a. three.js, three-mesh-bvh, Draco) und Hinweise stehen im Tab
„Über“ und in der Installationsübersicht.
