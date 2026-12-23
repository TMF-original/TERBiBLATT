# TERBiBLATT (Version 0.9.3, Stand 2026-12-23)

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

- **Mehrere Blätter gleichzeitig (ab 0.9.0):** jedes in einem eigenen Tab, mit Startseite, „Schließen“ samt Warnung und automatischem Speichern geöffneter Dateien.
- **Übungen mit Aufgaben verknüpfen (ab 0.8.0):** Anzahl der Lücken, Aussagen, Paare … wird zur Punktzahl der Aufgabe, die Lösungen stehen automatisch im Erwartungshorizont.
- **Bilder (ab 0.7.0):** zuschneiden, Qualitätsstufen niedrig / normal / original für kleinere Dateien, Skizzen mit Maus, Finger oder Stift zeichnen und weiterbearbeiten.
- **47 Bausteine:** Kopf, Deckblatt, Aufgaben mit Teilaufgaben, Punkten und Niveau, Quellen und Übersetzungstexte mit Zeilennummern und Anmerkungen (auch Dramentext mit Sprechern und Originalverszählung), Lückentext, Kurzantworten (z. B. Formen bestimmen), Auswahl, Wahr/Falsch, Zuordnung, Reihenfolge, Kreuzworträtsel, Suchsel, Code mit Lücken, Graph, Wertetabelle, Rechenaufgaben, Erwartungshorizont, Notenspiegel und mehr.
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
| `js/blaetter.js` | Zwischenspeicher der offenen Blätter, ein Fach je Tab |
| `js/verknuepfung.js` | Verknüpfung Übung → Aufgabe: Punkte und Lösungen |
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

## TERBiBLATT mit KI-Sprachmodellen nutzen

TERBiBLATT-Dateien (`.tblatt`) sind reines JSON. Deshalb kann jedes Sprachmodell (Claude, ChatGPT, Gemini …) ganze Arbeitsblätter entwerfen oder bestehende überarbeiten: Texte korrigieren, Aufgaben ergänzen, Code prüfen. So geht's:

1. Den Prompt unten kopieren und als erste Nachricht (oder als „Anweisung“/„Custom Instructions“) ins Sprachmodell einfügen.
2. Darunter schreiben, was entstehen soll – oder eine vorhandene `.tblatt`-Datei anhängen und sagen, was geändert werden soll.
3. Die Antwort als Datei mit der Endung `.tblatt` speichern und in TERBiBLATT öffnen. Fehlende Felder ergänzt TERBiBLATT beim Öffnen selbst.

Tipp: Ist die Datei in TERBiBLATT über „Öffnen“ geöffnet und kann das Sprachmodell direkt auf deine Festplatte schreiben, aktualisiert sich die Ansicht von selbst.

### Prompt zum Kopieren

```text
Du erstellst und bearbeitest Arbeitsblätter im Dateiformat .tblatt des Editors TERBiBLATT. Antworte mit genau EINER vollständigen JSON-Datei in einem Codeblock, ohne Kommentare im JSON.

AUFBAU
{ "format": "tblatt", "version": 1,
  "einstellungen": { "seitenformat": "a4hoch", "anrede": "du", "schrift": "standard", "farbe": "gruen", "seed": 1,
    "loesung": false, "lochhilfe": false, "schule": "", "kurs": "", "schuljahr": "", "kopfrechts": "", "bildqualitaet": "normal" },
  "zeilen": [ { "id": "z1", "ausrichtung": "oben", "bloecke": [ { "id": "b1", "typ": "kopf", "spalte": 1, "breite": 8, … } ] } ],
  "medien": {} }

- seitenformat: a4hoch | a4quer | folie43 | folie169; schrift: standard | serifen | grundschule; anrede: du | sie; farbe: gruen | blau | rot | orange | grau.
- Die Seite hat 8 Spalten. Jeder Block hat "spalte" (1–8) und "breite" (1–8); Blöcke einer Zeile dürfen sich nicht überlappen. Normal: ein Block pro Zeile mit spalte 1, breite 8. Nebeneinander z. B. 1/4 und 5/4.
- Jede Zeile und jeder Block braucht eine eindeutige "id" (z. B. "z7", "b12"). Beim Bearbeiten vorhandene ids unverändert lassen.
- Optional pro Block: "sichtbar": "immer" | "ab" (nur Arbeitsblatt) | "lsg" (nur Lösungsblatt); "seed" (Zahl) für eine eigene Zufallsmischung.
- Lange Texte brechen nur in Blöcken mit breite 8 über Seiten um.

TEXT-MARKUP in Textfeldern
**fett**  _kursiv_  $Formel in LaTeX$  `code`  [[Lücke]] (Lösung steht in den Klammern)
Anmerkung hinter einem Wort: Wort{{Lemma|Erklärung}} oder Wort\anm[Lemma]{Erklärung} (in quelle, info, uebersetzung)
Leerzeile (\n\n) = neuer Absatz. Im JSON Zeilenumbrüche als \n und Backslashes als \\ schreiben.

BAUSTEINE (typ: Felder mit Beispielwerten)
kopf: titel, fach, klasse, datum ("" | "heute" | Text), name true, angaben true
deckblatt: titel, kurs, fach, thema, datum, dauer, hilfsmittel, lehrkraft
titel / abschnitt / text: text
aufgabe: titel "", punkte "" (oder Zahl als Text), niveau 0–3, mischen false, text, erwartung {text, punkte}, inhalt [Blöcke], teile [{punkte, text, erwartung {text, punkte}, inhalt [Blöcke]}]
  → Blöcke in "inhalt" sind vollständige Blöcke mit id und typ (ohne spalte/breite) und gehören zur Aufgabe. Teilaufgaben a), b) … über "teile".
verknüpfte Übungen (ab TERBiBLATT 0.8.0): Übungsblöcke (luecken, text/tabelle mit [[…]], code mit §…§, kurzantwort, auswahl, wahrfalsch, zuordnung, reihenfolge, kreuzwort, suchsel, rechnen, wertetabelle) und Antwortfelder mit Lösung (loesung, linien, karo, schreiblinien, notenlinien, leerfeld) können "gehoertzu": "<id der Aufgabe oder Teilaufgabe>" haben, dazu "punkteje": "1" (Punkte je Lücke, Aussage, Paar …).
  → Dann punkte und erwartung der Aufgabe leer lassen: TERBiBLATT berechnet die Punkte und übernimmt die Lösungen in den Erwartungshorizont. Eine Teilaufgabe braucht dafür eine eigene eindeutige "id".
loesung: text, linien 0, platz "" (mm)
linien: anzahl 4, abstand 9, loesung "" | karo: hoehe 40, kaestchen 5, loesung | schreiblinien: anzahl 3, hoehe 5, loesung | notenlinien: anzahl 2, abstand 2, loesung | leerfeld: hoehe 30, loesung
hinweis: titel, text | definition: begriff, text | klebezettel: text | sprechblase: text | zitat: text, autor
info: titel, text, spalten 1, zeilen 0, zeilenabstand 1, anmspalten 2, markierung false, start 1 (erste Zeilennummer), drama false (Dramensatz), sprecherbreite 23 (mm)
quelle: titel, nachweis, text, spalten 1, zeilen 5 (Zeilenzählung alle n Zeilen, 0 = aus), zeilenabstand 1, anmspalten 2, markierung false, start 1 (erste Zeilennummer), drama false (Dramensatz), sprecherbreite 23 (mm)
  → Dramensatz (drama true, ab TERBiBLATT 0.7.0): eine Textzeile = ein Vers. "Name | Vers" (Sprecher in eigener Spalte), "| Vers" (ohne Sprecher), "> Regieanweisung" (kursiv, nicht gezählt), "| + Halbvers" (zweite Hälfte einer Antilabe, beginnt unter dem Ende des vorigen Verses, nicht gezählt). Verszahl rechts; mit start die Originalverszählung (z. B. start 1532, zeilen 5 → 1535, 1540 …).
uebersetzung: text, zeilen 5, zeilenabstand 1.5, einzug 12, anmspalten 2, markierung false, start 1 (erste Zeilennummer), drama false (Dramensatz), sprecherbreite 23 (mm)
luecken: text mit [[…]], wortliste true, lueckenbreite ""
kurzantwort: eintraege [["sunt","3. P., Pl."], …] (Vorgabe, Lösung), spalten 2, reihenfolge "spalten" | "zeilen", nummerierung "a" | "1" | "keine", mischen false, vorgabebreite "" (mm), abstand 9
auswahl: spalten 1, optionen [{text, richtig}]
wahrfalsch: aussagen [{text, wahr}]
zuordnung: abstand 9, paare [["links","rechts"], …] (wird automatisch gemischt)
reihenfolge: schritte ["richtige Reihenfolge", …] (wird automatisch gemischt)
kreuzwort: feld 7, woerter [{wort, hinweis}]
suchsel: feld 6.5, groesse 12, richtungen "einfach" | "normal" | "alle", woerter [{wort, hinweis ""}]
tabelle: titel, beschriftung true, kopfzeile true, zellen [["Kopf 1","Kopf 2"],["",""]]
code: sprache (java, python, sql, …), titel, zeilennummern true, start 1, markiere "" (z. B. "3,5-7"), schrift "klein", code (Lücke mit §…§)
formel: latex | graph: funktionen ["x^2/4"], x "-5:5", y "", leer false, groesse 0.75
wertetabelle: funktion "x^2", xwerte "-2:2", name "y" | rechnen: anzahl 10, art plus|minus|mal|geteilt|gemischt, bis 100, faktor 10, spalten 2
zahlenstrahl: von 0, bis 20, schritt 1, beschriftung 5, leer false | koordinatensystem: x "-5:5", y "-5:5", einheit 5
qr: inhalt "https://…", groesse 25, text "", erklaerung false
bild: medium "" (Bilder und Skizzen fügt die Lehrkraft im Editor ein), groesse 1, zuschnitt null | {x, y, b, h, v} (Anteile 0–1 am Bild, v = Seitenverhältnis des Ausschnitts), titel, urheber, lizenz, quelle | bildnachweise: –
erwartungshorizont, punktefeld, trennlinie, neueseite: keine Felder | abstand: hoehe 10
notenspiegel: stufe "sek1" | "sek2", prozent "", liste "" | glueckauf: oben "", text "Glück auf!", groesse 22, ausrichtung "mitte"

REGELN FÜR GUTE BLÄTTER
- Beginne mit einem kopf-Block. Jede Aufgabe ist ein aufgabe-Block mit klarem Operator ("Erkläre …", "Ordne zu …"); Material und Antwortplatz stehen in ihrem "inhalt".
- Lösungen gehören in die Bausteine (richtig/wahr, [[…]], loesung-Felder, erwartung) – das Lösungsblatt erzeugt TERBiBLATT selbst.
- Bis Klasse 10 die Schülerinnen und Schüler duzen (anrede "du"), in der Oberstufe siezen ("sie").
- Erfinde keine Felder und keine Bausteintypen. Prüfe am Ende: gültiges JSON, alle ids eindeutig, keine Überlappungen in Zeilen.
```

## Betrieb

- **Lokal per Doppelklick:** `index.html` öffnen. Bearbeiten und Export funktionieren. Installation, Offline-Cache und das Beobachten von Dateien gehen hier nicht oder nur eingeschränkt.
- **Lokal mit Server (empfohlen am eigenen PC):** im Programmordner `python -m http.server 8765` starten, dann `http://localhost:8765` öffnen. Über das Installieren-Symbol in der Adresszeile wird TERBiBLATT zur App.
- **Auf GitHub Pages:** alle Dateien in ein Repository hochladen, dann Settings → Pages → *Deploy from a branch*, Branch `main`, Ordner `/ (root)`, Save. Nach 1–2 Minuten läuft der Editor unter `https://BENUTZERNAME.github.io/REPONAME/`.
- **Browser:** Chrome oder Edge. Nur dort gibt es „Speichern in dieselbe Datei“ und das Beobachten von Dateien.
- **Dateien per Doppelklick:** Ist TERBiBLATT als App installiert, erscheint es bei `.tblatt`-Dateien unter *Rechtsklick → Öffnen mit*. Jede Datei öffnet ein eigenes Fenster (ab 0.9.0).
- **Alte Dateien:** `.tski`-Dateien aus der Vorversion (Arbeitstitel „tutorski-Editor“) werden weiter geöffnet und als `.tblatt` gespeichert.

## Für Entwickler

- Dateiformat: JSON, beschrieben im Handbuch (Abschnitt „Dateiformat“).
- Nach jeder Änderung `TS.VERSION` in `js/modell.js`, `VERSION` in `sw.js` und `CHANGELOG.md` hochzählen. Ohne neue `VERSION` liefern installierte Apps die alte Fassung aus.
- Neue Dateien in die Liste `DATEIEN` in `sw.js` eintragen.
- Nach jeder Änderung an `css/blatt.css` `python werkzeuge/stile-erzeugen.py` ausführen (erneuert `js/stile.js` für den HTML-Export).
- Ferientermine für den Countdown stehen in `js/eastereggs.js` (NRW bis Sommer 2030); danach ergänzen.
- Vor dem Hochladen einer neuen Fassung den alten Stand in `releases/` sichern.
