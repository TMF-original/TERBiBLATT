# TERBiBLATT (Version 0.4.0, Stand 2026-12-19)

### Vorwort · Preface

**Deutsch**  
TERBiBLATT ist ein Freizeitprojekt. Es ist abends entstanden, am Wochenende und manchmal auch dann, wenn eigentlich Korrekturen gewartet hätten. Falls du jetzt einen „Spendier mir einen Kaffee“-Knopf suchst: Lass es. Es gibt keinen, und das ist Absicht. Ich brauche kein Geld, und ich will auch keins. Meinen Kaffee koche ich mir selbst, ehrlich gesagt viel zu viel davon.  
Wenn dir TERBiBLATT das Erstellen von Arbeitsblättern ein bisschen leichter macht, freut mich das. Mehr Lohn brauche ich nicht. Nimm es, nutze es und bau es um (GPL-3.0). Wer trotzdem unbedingt etwas zurückgeben will: Sei einfach ein guter Mensch.  
— DocTERBi

**English**  
TERBiBLATT is a spare-time project. It was built in the evenings, at weekends and sometimes when there was marking to be done. If you’re looking for a “buy me a coffee” button: please don’t. There isn’t one, and that’s on purpose. I don’t need money, and I don’t want any. I make my own coffee, frankly far too much of it.  
If TERBiBLATT makes creating worksheets a little easier, I’m glad. That’s all the reward I need. Take it, use it and change it (GPL-3.0). If you really must give something back: just be a good person.  
— DocTERBi

---

Editor für Arbeitsblätter, Tests und Klausuren im Baukastenprinzip. Läuft komplett im Browser, auch offline, ohne Server und ohne Konto.  
© 2026 DocTERBi (TERBi Teaching) ☺ · freie Bildungsressource unter der **GNU General Public License v3.0** (`GPL-3.0-only`, siehe `LICENSE`).

**Handbuch:** `handbuch.html` (im Editor über ? → „Ausführliches Handbuch öffnen“).

## Was TERBiBLATT kann

- **45 Bausteine:** Kopf, Deckblatt, Aufgaben mit Teilaufgaben, Punkten und Niveau, Quellen und Übersetzungstexte mit Zeilennummern und Anmerkungen, Lückentext, Auswahl, Wahr/Falsch, Zuordnung, Reihenfolge, Kreuzworträtsel, Suchsel, Code mit Lücken, Graph, Wertetabelle, Rechenaufgaben, Erwartungshorizont, Notenspiegel und mehr.
- **Seite im 8-Spalten-Raster.** Blöcke lassen sich in der Breite ziehen und nebeneinanderstellen.
- **Echte Seitenvorschau.** Lange Texte, Quellen, Tabellen und Code brechen über Seiten um, die Zeilennummern zählen weiter.
- **Arbeitsblatt und Lösungsblatt** aus demselben Dokument.
- **Zufall mit Seed.** Gleicher Seed ergibt das gleiche Blatt (Mischen, Rätsel, Rechenaufgaben).
- **Export:** PDF über den Druckdialog, HTML, HTML interaktiv (zum Ausfüllen mit einblendbaren Lösungen), DOCX (bearbeitbare Annäherung).
- **Datei beobachten.** Ändert sich die geöffnete `.tblatt`-Datei auf der Festplatte (etwa weil Claude sie überarbeitet), lädt der Editor sie neu. Mit Auto-Speichern steht in der Datei immer der aktuelle Stand.

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Oberfläche |
| `handbuch.html` | ausführliches Benutzerhandbuch (druckbar), verlinkt aus der Hilfe |
| `css/blatt.css` | Satz der Seiten (Vorschau, Druck, HTML-Export) |
| `css/app.css` | Editor-Oberfläche |
| `js/modell.js` | Datenmodell, Bausteinkatalog, Felder |
| `js/markup.js` | Text-Markup |
| `js/zufall.js` | Seed-Zufall |
| `js/ausdruck.js` | Termrechner für Graph und Wertetabelle |
| `js/raetsel.js` | Kreuzworträtsel, Suchsel |
| `js/bloecke.js` | Darstellung aller Bausteine |
| `js/seiten.js` | Seitenmaschine (Umbruch, Zeilennummern, Kopf/Fuß) |
| `js/symbole.js` | Symbole der Palette |
| `js/editor.js` | Bedienung, Speichern, Datei beobachten |
| `js/export.js` | PDF, HTML, DOCX |
| `js/stile.js` | Layout und Formelschriften für den HTML-Export (erzeugt von `werkzeuge/stile-erzeugen.py`) |
| `js/eastereggs.js` | kleine Überraschungen (abschaltbar, nie im Export) |
| `js/beispiel.js`, `beispiel.tblatt` | Beispiel mit allen Bausteinen |
| `vendor/` | KaTeX, highlight.js, qrcode-generator, docx (siehe `THIRD-PARTY-LICENSES.txt`) |
| `manifest.json`, `sw.js`, `icons/` | PWA: installierbar, offline nutzbar |
| `LICENSE` | Lizenztext GPL-3.0 |

## Betrieb

- **Lokal per Doppelklick:** `index.html` öffnen. Bearbeiten und Export funktionieren. Installation, Offline-Cache und das Beobachten von Dateien gehen hier nicht oder nur eingeschränkt.
- **Lokal mit Server (empfohlen am eigenen PC):** im Programmordner `python -m http.server 8765` starten, dann `http://localhost:8765` öffnen. Über das Installieren-Symbol in der Adresszeile wird TERBiBLATT zur App.
- **Auf GitHub Pages:** alle Dateien in ein Repository hochladen, dann Settings → Pages → *Deploy from a branch*, Branch `main`, Ordner `/ (root)`, Save. Nach 1–2 Minuten läuft der Editor unter `https://BENUTZERNAME.github.io/REPONAME/`.
- **Browser:** Chrome oder Edge. Nur dort gibt es „Speichern in dieselbe Datei“ und das Beobachten von Dateien.
- **Dateien per Doppelklick:** Ist TERBiBLATT als App installiert, erscheint es bei `.tblatt`-Dateien unter *Rechtsklick → Öffnen mit*.
- **Alte Dateien:** `.tski`-Dateien aus der Vorversion (Arbeitstitel „tutorski-Editor“) werden weiter geöffnet und als `.tblatt` gespeichert.

## Für Entwickler

- Dateiformat: JSON, beschrieben im Handbuch (Abschnitt „Dateiformat“).
- Nach jeder Änderung `TS.VERSION` in `js/modell.js`, `VERSION` in `sw.js` und `CHANGELOG.md` hochzählen. Ohne neue `VERSION` liefern installierte Apps die alte Fassung aus.
- Neue Dateien in die Liste `DATEIEN` in `sw.js` eintragen.
- Nach jeder Änderung an `css/blatt.css` `python werkzeuge/stile-erzeugen.py` ausführen (erneuert `js/stile.js` für den HTML-Export).
- Ferientermine für den Countdown stehen in `js/eastereggs.js` (NRW bis Sommer 2030); danach ergänzen.
- Vor dem Hochladen einer neuen Fassung den alten Stand in `releases/` sichern.
