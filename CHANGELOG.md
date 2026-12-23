# Änderungen

## 0.9.3 – 23.12.2026
- Behoben: Unter Android waren `.tblatt`-Dateien im Öffnen-Dialog ausgegraut. Dort entfällt jetzt der Dateifilter; ob es ein TERBiBLATT-Dokument ist, wird weiterhin beim Öffnen geprüft.

## 0.9.2 – 23.12.2026
- Neue Dokumente haben keine Schule mehr voreingetragen; sie wird in den Dokument-Einstellungen angegeben (leer = kein Schulkopf). Vorhandene Dateien behalten ihre Schule. Das Beispiel nennt eine Musterschule.

## 0.9.1 – 23.12.2026
- **Startseite bei jedem Start:** Ein neuer Tab und die neu gestartete App zeigen immer die Startseite. Bisher wurde ein einzelnes nicht geschlossenes Blatt von selbst wieder geöffnet; jetzt steht es dort unter „Noch nicht geschlossen“. Beim Neuladen (F5) bleibt das offene Blatt stehen.
- Behoben: Inhalte liefen über den unteren Seitenrand, wenn ein Blatt Bilder enthielt. Bilder waren beim ersten Seitensatz noch nicht geladen und zählten mit Höhe 0; das Seitenverhältnis wird jetzt gemerkt und der Satz nach dem Laden einmal wiederholt.
- Beispiel: Hinweis der Küchenleitung zu den Bratkartoffeln.

## 0.9.0 – 22.12.2026
- **Schließen:** neuer Knopf „✕ Schließen“. Eine verbundene Datei mit Auto-Speichern wird vorher gespeichert; sonst fragt TERBiBLATT bei offenen Änderungen „Speichern / Nicht speichern / Abbrechen“. Scheitert das Speichern, bleibt das Blatt offen.
- **Startseite** ohne geöffnetes Blatt: neues Blatt, Datei öffnen, zuletzt benutzte Datei und Blätter, deren Tab ohne „Schließen“ beendet wurde.
- **Ein Blatt je Tab:** „Neu“, „Öffnen“ und „Beispiel“ ersetzen kein offenes Blatt mehr, sondern öffnen einen neuen Tab. Dateien aus dem Explorer (installierte App) öffnen je ein eigenes Fenster. Eine Datei, die schon in einem anderen Tab offen ist, wird nicht doppelt geöffnet. Der Tab-Titel zeigt den Dateinamen, ● = Änderungen offen.
- **Auto-Speichern** ist nach jedem Öffnen an; Abschalten gilt nur für diese Datei. Die Schreiberlaubnis des Browsers wird beim Öffnen eingeholt, sonst beim ersten Klick oder über „Auto-Speichern erlauben“. Nach dem Neuladen bleibt die Datei verbunden.
- Behoben: Offene Änderungen blieben nach einem Neuladen nicht als ungespeichert vermerkt; Rückgängig/Wiederholen wurde nicht mitgespeichert; Änderungen während eines Schreibvorgangs galten als gespeichert.
- Zwischenspeicher je Tab in der IndexedDB (neue Datei `js/blaetter.js`) statt eines gemeinsamen Speichers; das letzte Blatt aus älteren Fassungen wird übernommen.

## 0.8.1 – 22.12.2026
- Verknüpfte Aufgaben zeigen die automatischen Werte jetzt im Seitenpanel: Punkte grau in den leeren Feldern „Punkte“ und „Erwartung: Punkte“, Lösungen grau unter dem Feld „Erwartung“ – auch bei Teilaufgaben und laufend aktuell. Reine Anzeige, in der Datei ändert sich nichts.

## 0.8.0 – 22.12.2026
- **Übungen mit Aufgaben verknüpfen:** Im Seitenpanel einer Übung „gehört zu“ (alle Aufgaben und Teilaufgaben) oder der Knopf „Mit Aufgabe darüber verknüpfen“. Die Anzahl der Elemente (Lücken, Aussagen, Paare …) mal „Punkte je Element“ ergibt die Punkte der Aufgabe; die Lösungen erscheinen im Erwartungshorizont. Punktefeld und Notenspiegel rechnen mit.
- Punkte und Lösungen werden laufend berechnet und nicht in die Aufgabe geschrieben. Von Hand gesetzte Punkte haben Vorrang, eigener Erwartungstext bleibt stehen und die Lösungen kommen darunter. Mehrere Übungen an einer Aufgabe werden addiert.
- Verknüpfbar: Lückentext, Text und Tabelle mit Lücken, Code mit Lücken, Kurzantworten, Auswahl, Wahr/Falsch, Zuordnung, Reihenfolge, Kreuzworträtsel, Suchsel, Rechenaufgaben, Wertetabelle; Lösung, Linien, Karofeld, Schreiblinien, Notenlinien und Leerfeld liefern nur den Lösungstext.
- Duplizieren: Eine kopierte Aufgabe behält ihre inneren Verknüpfungen, eine einzeln kopierte Übung ist nicht verknüpft. Beim Löschen einer Aufgabe entfallen ihre Verknüpfungen.
- Dateiformat: neue optionale Felder `gehoertzu` und `punkteje` an Übungen, `id` an Teilaufgaben. Vorhandene Dateien bleiben unverändert.
- Neue Datei `js/verknuepfung.js`; Beispiel und Prompt für KI-Sprachmodelle ergänzt.

## 0.7.0 – 20.12.2026
- Bilder: **Qualitätsstufen** niedrig (1000 px, JPEG 60 %), normal (2000 px, JPEG 82 %, Standard) und original. Neue Bilder werden beim Einfügen auf die Stufe aus den Dokument-Einstellungen gebracht (`bildqualitaet`); im Seitenpanel Größe, Stufe und „Verkleinern“, in den Dokument-Einstellungen Gesamtgröße und „Alle Bilder verkleinern“. Bilder mit Transparenz bleiben PNG; ein Bild wird nie größer als vorher.
- Bilder: **Zuschneiden** mit Rahmen, acht Griffen und Seitenverhältnis (frei, 4:3, 3:2, 16:9, 1:1, 3:4). Der Zuschnitt (`zuschnitt`) ändert das Bild nicht und lässt sich jederzeit entfernen; DOCX enthält das zugeschnittene Bild.
- Neuer Baustein **Skizze** (wird als Bild gespeichert): Zeichenfläche nach dem Vorbild von Terbsidian mit drei Farben, zwei Strichbreiten, Rückgängig/Wiederholen, „alles löschen“, neu mit Radierer und Hilfsraster. Mit Maus, Touch und Stift (Handballen-Erkennung). Skizzen bleiben als SVG bearbeitbar (Doppelklick); im DOCX als PNG.
- Beispiel: Foto „Bratkartoffeln mit Speck und Zwiebeln“ in der Stufe „niedrig“ über drei Spalten.
- Neue Datei `js/bilder.js`; Prompt für KI-Sprachmodelle ergänzt.

## 0.6.0 – 20.12.2026
- Quelle, Informationstext und Übersetzungstext: neues Feld „erste Zeilennummer“ (`start`) – Zeilenzählung beginnt bei einer beliebigen Zahl, z. B. Originalverszählung eines Auszugs.
- Neuer Dramensatz (`drama`, `sprecherbreite`): eine Textzeile = ein Vers; `Name | Vers` setzt den Sprecher in Kapitälchen in eine eigene Spalte, `| Vers` setzt die Replik fort, `> Text` ist eine Regieanweisung (kursiv, nicht gezählt), `| + Halbvers` die zweite Hälfte einer Antilabe (beginnt unter dem Ende des vorigen Verses, nicht gezählt). Jeder Vers zählt genau einmal, Verszahl rechtsbündig – wie das Makro `\V` der tutorski-Klausuren.
- DOCX: Dramensatz als Annäherung mit Tabulatoren (Sprecher, Vers, Verszahl).
- Prompt für KI-Sprachmodelle (README, Handbuch) ergänzt.

## 0.5.0 – 20.12.2026
- Neuer Baustein „Kurzantworten“: Vorgaben mit Antwortlinie, z. B. Formen bestimmen. Eingabe zeilenweise als `Vorgabe | Lösung`; 1–4 Spalten, spalten- oder zeilenweise, Nummerierung a)/1./keine, mischen, Vorgaben bündig. Lösung im Lösungsblatt auf der Linie; im interaktiven HTML Eingabefelder; DOCX als Tabelle mit Linien; bricht zeilenweise um.
- Prompt für KI-Sprachmodelle (README, Handbuch) um den neuen Baustein ergänzt.

## 0.4.3 – 20.12.2026
- README und Handbuch: neuer Abschnitt „TERBiBLATT mit KI-Sprachmodellen nutzen“ mit Prompt zum Kopieren, mit dem Sprachmodelle .tblatt-Dateien erstellen und bearbeiten (im Handbuch mit Kopier-Knopf).

## 0.4.2 – 20.12.2026
- Neuer Knopf „▶ Testen“: zeigt das interaktive HTML in einem Fenster über dem Editor zum Ausprobieren (Suchsel, Lücken, Kästchen, Lösungen ein-/ausblenden), mit „Neu laden“ und „Schließen“. Das Blatt bleibt unverändert; Strg+P druckt dort die Vorschau.

## 0.4.1 – 19.12.2026
- HTML interaktiv: Wörter im Suchsel markieren – vom ersten bis zum letzten Buchstaben ziehen oder Anfang und Ende anklicken; rastet waagerecht, senkrecht oder diagonal ein. Klick auf eine Markierung entfernt sie, Esc bricht ab. Markierungen bleiben beim Einblenden der Lösungen stehen, werden mitgedruckt und von „Alles leeren“ entfernt.

## 0.4.0 – 19.12.2026
- Anmerkungen auch in der Schreibweise der LaTeX-Klasse tutorski: `Wort\anm[Lemma]{Erklärung}` und `Wort\anm{Erklärung}` (Quelle, Info, Übersetzung, DOCX).
- Neuer Baustein „Glückauf“ (Schlägel und Eisen, Text darunter, optionale Zeile darüber, Größe, Ausrichtung).
- Neuer Export „HTML interaktiv“: ausfüllen am Gerät (Kästchen, Lücken, Linien, Leerfelder, Tabellen, Rechnen, Reihenfolge, Kreuzworträtsel), Lösungen ein-/ausblenden ohne Bewertung, „Alles leeren“; Drucken nur bei ausgeblendeten Lösungen.
- Druck: Farben und Hintergründe (Nummernkreise, Kästen, Markierungen) werden immer mitgedruckt.

## 0.3.0 – 19.12.2026
- HTML-Export repariert: Layout und KaTeX-Schriften werden immer eingebettet (`js/stile.js`), auch wenn der Editor per Doppelklick läuft; exportierte Dateien sehen überall gleich aus, auch offline.
- HTML-Struktur des Aufgabenkopfs korrigiert (kein `div` mehr in einem Absatz) – Aufgabennummer verrutscht im Export nicht mehr.
- Eastereggs (nur Oberfläche, nie in Dokument, Druck oder Export; in den Dokument-Einstellungen abschaltbar).

## 0.2.0 – 19.12.2026
- Neuer Name: **TERBiBLATT** (vorher Arbeitstitel „tutorski-Editor“); Dateiendung `.tblatt`, alte `.tski`-Dateien werden weiter geöffnet; Lizenz GPL-3.0.
- Palette neu: Suche, „Zuletzt genutzt“, aufklappbare Gruppen, Kacheln mit Symbolen und Kurzbeschreibung, Bausteine per Ziehen auf die Seite setzen, Palette zur schmalen Leiste einklappbar.
- Seitenpanel in der Breite veränderbar: linke Kante ziehen (240–600 px) oder schmal/breit; Doppelklick auf den Griff wechselt.
- Datei beobachten: Ändert sich die geöffnete Datei auf der Festplatte, lädt der Editor sie neu (Konfliktabfrage bei offenen Änderungen); Auto-Speichern in dieselbe Datei; zuletzt verbundene Datei nach Neustart wieder verbinden.
- README mit Vorwort, ausführliches Handbuch (`handbuch.html`), LICENSE und THIRD-PARTY-LICENSES.

## 0.1.1 – 19.12.2026
- Neue Dokumente haben eine Schule voreingetragen.
- Code-Feld: Enter übernimmt die Einrückung der Zeile (nach `{` oder `:` eine Stufe mehr), Umschalt+Tab rückt aus.
- Doppelklick auf einen Code-Block springt ins Code-Feld im Seitenpanel statt in den Titel.

## 0.1.0 – 19.12.2026
- Erste Fassung: alle tutorski-Bausteine, 8-Spalten-Raster, Seitenumbruch mit Zeilennummern über Seitengrenzen, Arbeits- und Lösungsblatt, Seed-Zufall.
- Bearbeiten direkt auf der Seite (Doppelklick), Seitenpanel, Breitengriffe, Verschieben per Ziehen, Rückgängig.
- Export PDF (Druck), HTML, DOCX (Annäherung); PWA für GitHub Pages.
