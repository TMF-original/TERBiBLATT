/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Datenmodell, Bausteinkatalog, Helfer */
var TS = window.TS || (window.TS = {});
TS.VERSION = "0.8.1";
TS.modell = (function () {
  var zaehler = Date.now() % 100000;
  function neueId(p) { zaehler++; return (p || "b") + zaehler.toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  // Feldtypen im Seitenpanel: text, zahl, bool, wahl, markup (mehrzeilig), code, zeilen (Liste als Textzeilen)
  var GRUPPEN = ["Struktur", "Aufgaben", "Kästen und Texte", "Übungsformen", "Medien und Code", "Mathematik", "Bewertung"];
  var MARKUP = { k: "text", l: "Text", t: "markup" };
  var LSG = { k: "loesung", l: "Lösung (nur Lösungsblatt)", t: "markup" };
  var T = {
    kopf: { name: "Kopf", gruppe: 0, umbruch: false, d: { titel: "Titel des Arbeitsblatts", fach: "", klasse: "", datum: "", name: true, angaben: true },
      f: [{ k: "titel", l: "Titel", t: "text" }, { k: "fach", l: "Fach", t: "text" }, { k: "klasse", l: "Klasse", t: "text" },
        { k: "datum", l: "Datum („heute“, leer = Linie)", t: "text" }, { k: "name", l: "Namensfeld", t: "bool" }, { k: "angaben", l: "Zeile Name/Klasse/Datum", t: "bool" }] },
    deckblatt: { name: "Deckblatt", gruppe: 0, umbruch: false, d: { titel: "Klausur", kurs: "", fach: "", thema: "", datum: "", dauer: "", hilfsmittel: "", lehrkraft: "" },
      f: ["titel", "kurs", "fach", "thema", "datum", "dauer", "hilfsmittel", "lehrkraft"].map(function (k) {
        return { k: k, l: { titel: "Titel", kurs: "Kurs", fach: "Fach", thema: "Thema", datum: "Datum", dauer: "Bearbeitungszeit", hilfsmittel: "Hilfsmittel", lehrkraft: "Lehrkraft" }[k], t: "text" };
      }) },
    titel: { name: "Titel", gruppe: 0, umbruch: false, d: { text: "Zwischentitel" }, f: [{ k: "text", l: "Text", t: "text" }] },
    abschnitt: { name: "Abschnitt", gruppe: 0, umbruch: false, d: { text: "Abschnitt" }, f: [{ k: "text", l: "Text", t: "text" }] },
    text: { name: "Text", gruppe: 0, umbruch: true, d: { text: "Text" }, f: [MARKUP] },
    trennlinie: { name: "Trennlinie", gruppe: 0, umbruch: false, d: {}, f: [] },
    abstand: { name: "Abstand", gruppe: 0, umbruch: false, d: { hoehe: 10 }, f: [{ k: "hoehe", l: "Höhe (mm)", t: "zahl" }] },
    neueseite: { name: "Neue Seite", gruppe: 0, umbruch: false, d: {}, f: [] },
    aufgabe: { name: "Aufgabe", gruppe: 1, umbruch: true, d: { titel: "", punkte: "", niveau: 0, mischen: false, text: "Aufgabenstellung", erwartung: { text: "", punkte: "" }, inhalt: [], teile: [] },
      f: [{ k: "titel", l: "Titel", t: "text" }, { k: "punkte", l: "Punkte (leer = Summe der Teile)", t: "text" },
        { k: "niveau", l: "Niveau", t: "wahl", w: [["0", "ohne"], ["1", "●○○"], ["2", "●●○"], ["3", "●●●"]] },
        { k: "mischen", l: "Teilaufgaben mischen", t: "bool" }, MARKUP,
        { k: "erwartung.text", l: "Erwartung (Erwartungshorizont)", t: "markup" }, { k: "erwartung.punkte", l: "Erwartung: Punkte", t: "text" }] },
    loesung: { name: "Lösung", gruppe: 1, umbruch: true, d: { text: "Musterlösung", linien: 0, platz: "" },
      f: [{ k: "text", l: "Lösungstext", t: "markup" }, { k: "linien", l: "Linien auf dem Arbeitsblatt", t: "zahl" }, { k: "platz", l: "sonst Platz (mm)", t: "text" }] },
    linien: { name: "Linien", gruppe: 1, umbruch: true, d: { anzahl: 4, abstand: 9, loesung: "" },
      f: [{ k: "anzahl", l: "Anzahl", t: "zahl" }, { k: "abstand", l: "Abstand (mm)", t: "zahl" }, LSG] },
    karo: { name: "Karofeld", gruppe: 1, umbruch: false, d: { hoehe: 40, kaestchen: 5, loesung: "" },
      f: [{ k: "hoehe", l: "Höhe (mm)", t: "zahl" }, { k: "kaestchen", l: "Kästchen (mm)", t: "zahl" }, LSG] },
    schreiblinien: { name: "Schreiblinien", gruppe: 1, umbruch: true, d: { anzahl: 3, hoehe: 5, loesung: "" },
      f: [{ k: "anzahl", l: "Anzahl", t: "zahl" }, { k: "hoehe", l: "Bandhöhe (mm)", t: "zahl" }, LSG] },
    notenlinien: { name: "Notenlinien", gruppe: 1, umbruch: false, d: { anzahl: 2, abstand: 2, loesung: "" },
      f: [{ k: "anzahl", l: "Anzahl", t: "zahl" }, { k: "abstand", l: "Linienabstand (mm)", t: "zahl" }, LSG] },
    leerfeld: { name: "Leerfeld", gruppe: 1, umbruch: false, d: { hoehe: 30, loesung: "" }, f: [{ k: "hoehe", l: "Höhe (mm)", t: "zahl" }, LSG] },
    hinweis: { name: "Hinweis", gruppe: 2, umbruch: true, d: { titel: "Hinweis", text: "Hinweistext" }, f: [{ k: "titel", l: "Titel", t: "text" }, MARKUP] },
    definition: { name: "Definition", gruppe: 2, umbruch: true, d: { begriff: "", text: "Definitionstext" }, f: [{ k: "begriff", l: "Begriff", t: "text" }, MARKUP] },
    klebezettel: { name: "Klebezettel", gruppe: 2, umbruch: false, standardBreite: 4, d: { text: "Notiz" }, f: [MARKUP] },
    sprechblase: { name: "Sprechblase", gruppe: 2, umbruch: false, standardBreite: 5, d: { text: "Sprechblase" }, f: [MARKUP] },
    zitat: { name: "Zitat", gruppe: 2, umbruch: true, d: { text: "Zitat", autor: "" }, f: [MARKUP, { k: "autor", l: "Autor", t: "text" }] },
    info: { name: "Informationstext", gruppe: 2, umbruch: true, d: { titel: "", text: "Informationstext", spalten: 1, zeilen: 0, zeilenabstand: 1, anmspalten: 2, markierung: false, start: 1, drama: false, sprecherbreite: 23 },
      f: [{ k: "titel", l: "Titel", t: "text" }, MARKUP, { k: "spalten", l: "Spalten", t: "zahl" }, { k: "zeilen", l: "Zeilennummern jede n-te (0 = aus)", t: "zahl" },
        { k: "start", l: "erste Zeilennummer", t: "zahl" }, { k: "drama", l: "Dramensatz (Sprecher | Vers, > Regie, + Antilabe)", t: "bool" }, { k: "sprecherbreite", l: "Sprecherspalte (mm, Dramensatz)", t: "zahl" },
        { k: "zeilenabstand", l: "Zeilenabstand", t: "zahl" }, { k: "anmspalten", l: "Anmerkungsspalten", t: "zahl" }, { k: "markierung", l: "Anmerkungen markieren (°)", t: "bool" }] },
    quelle: { name: "Quelle (M)", gruppe: 2, umbruch: true, d: { titel: "", nachweis: "", text: "Quellentext", spalten: 1, zeilen: 5, zeilenabstand: 1, anmspalten: 2, markierung: false, start: 1, drama: false, sprecherbreite: 23 },
      f: [{ k: "titel", l: "Titel", t: "text" }, MARKUP, { k: "nachweis", l: "Nachweis", t: "text" }, { k: "spalten", l: "Spalten", t: "zahl" },
        { k: "zeilen", l: "Zeilennummern jede n-te (0 = aus)", t: "zahl" },
        { k: "start", l: "erste Zeilennummer", t: "zahl" }, { k: "drama", l: "Dramensatz (Sprecher | Vers, > Regie, + Antilabe)", t: "bool" }, { k: "sprecherbreite", l: "Sprecherspalte (mm, Dramensatz)", t: "zahl" }, { k: "zeilenabstand", l: "Zeilenabstand", t: "zahl" },
        { k: "anmspalten", l: "Anmerkungsspalten", t: "zahl" }, { k: "markierung", l: "Anmerkungen markieren (°)", t: "bool" }] },
    uebersetzung: { name: "Übersetzungstext", gruppe: 2, umbruch: true, d: { text: "Textus Latinus", zeilen: 5, zeilenabstand: 1.5, einzug: 12, anmspalten: 2, markierung: false, start: 1, drama: false, sprecherbreite: 23 },
      f: [MARKUP, { k: "zeilen", l: "Zeilennummern jede n-te", t: "zahl" }, { k: "start", l: "erste Zeilennummer", t: "zahl" }, { k: "drama", l: "Dramensatz (Sprecher | Vers, > Regie, + Antilabe)", t: "bool" }, { k: "sprecherbreite", l: "Sprecherspalte (mm, Dramensatz)", t: "zahl" },
        { k: "zeilenabstand", l: "Zeilenabstand", t: "zahl" }, { k: "einzug", l: "Einzug (mm)", t: "zahl" },
        { k: "anmspalten", l: "Anmerkungsspalten", t: "zahl" }, { k: "markierung", l: "Anmerkungen markieren (°)", t: "bool" }] },
    luecken: { name: "Lückentext", gruppe: 3, umbruch: true, d: { text: "Ein [[Lückentext]] mit [[Lücken]].", wortliste: true, lueckenbreite: "" },
      f: [{ k: "text", l: "Text (Lücken mit [[…]])", t: "markup" }, { k: "wortliste", l: "Wortliste anzeigen", t: "bool" }, { k: "lueckenbreite", l: "feste Lückenbreite (z. B. 25mm)", t: "text" }] },
    kurzantwort: { name: "Kurzantworten", gruppe: 3, umbruch: true, d: { eintraege: [["sunt", "3. P., Pl."], ["ambulas", "2. P., Sg."], ["dico", "1. P., Sg."], ["rogamus", "1. P., Pl."]], spalten: 2, reihenfolge: "spalten", nummerierung: "a", mischen: false, vorgabebreite: "", abstand: 9 },
      f: [{ k: "eintraege", l: "Einträge (Vorgabe | Lösung)", t: "zeilen", z: "zellen" }, { k: "spalten", l: "Spalten", t: "zahl" },
        { k: "reihenfolge", l: "Reihenfolge", t: "wahl", w: [["spalten", "spaltenweise (a, b links)"], ["zeilen", "zeilenweise (a, b nebeneinander)"]] },
        { k: "nummerierung", l: "Nummerierung", t: "wahl", w: [["a", "a), b), c)"], ["1", "1., 2., 3."], ["keine", "keine"]] },
        { k: "mischen", l: "Einträge mischen", t: "bool" }, { k: "vorgabebreite", l: "Breite der Vorgaben (mm, leer = automatisch)", t: "text" }, { k: "abstand", l: "Zeilenabstand (mm)", t: "zahl" }] },
    auswahl: { name: "Auswahl (Multiple Choice)", gruppe: 3, umbruch: false, d: { spalten: 1, optionen: [{ text: "richtige Antwort", richtig: true }, { text: "falsche Antwort", richtig: false }] },
      f: [{ k: "optionen", l: "Optionen (+ richtig, - falsch)", t: "zeilen", z: "optionen" }, { k: "spalten", l: "Spalten", t: "zahl" }] },
    wahrfalsch: { name: "Wahr/Falsch", gruppe: 3, umbruch: false, d: { aussagen: [{ text: "Eine wahre Aussage.", wahr: true }, { text: "Eine falsche Aussage.", wahr: false }] },
      f: [{ k: "aussagen", l: "Aussagen (w: / f:)", t: "zeilen", z: "aussagen" }] },
    zuordnung: { name: "Zuordnung", gruppe: 3, umbruch: false, d: { abstand: 9, paare: [["Begriff 1", "Erklärung 1"], ["Begriff 2", "Erklärung 2"], ["Begriff 3", "Erklärung 3"]] },
      f: [{ k: "paare", l: "Paare (links = rechts)", t: "zeilen", z: "paare" }, { k: "abstand", l: "Zeilenabstand (mm)", t: "zahl" }] },
    reihenfolge: { name: "Reihenfolge", gruppe: 3, umbruch: false, d: { schritte: ["Erster Schritt", "Zweiter Schritt", "Dritter Schritt"] },
      f: [{ k: "schritte", l: "Schritte in richtiger Reihenfolge", t: "zeilen", z: "liste" }] },
    kreuzwort: { name: "Kreuzworträtsel", gruppe: 3, umbruch: false, d: { feld: 7, woerter: [{ wort: "Rom", hinweis: "Hauptstadt Italiens" }, { wort: "Forum", hinweis: "Marktplatz" }, { wort: "Senat", hinweis: "Rat der Alten" }] },
      f: [{ k: "woerter", l: "Wörter (WORT = Hinweis)", t: "zeilen", z: "woerter" }, { k: "feld", l: "Kästchen (mm)", t: "zahl" }] },
    suchsel: { name: "Suchsel", gruppe: 3, umbruch: false, d: { feld: 6.5, groesse: 12, richtungen: "normal", woerter: [{ wort: "Atrium", hinweis: "" }, { wort: "Therme", hinweis: "" }, { wort: "Villa", hinweis: "" }] },
      f: [{ k: "woerter", l: "Wörter (WORT = Hinweis)", t: "zeilen", z: "woerter" }, { k: "groesse", l: "Größe", t: "zahl" },
        { k: "richtungen", l: "Richtungen", t: "wahl", w: [["einfach", "→ ↓"], ["normal", "→ ↓ ↘"], ["alle", "alle acht"]] }, { k: "feld", l: "Kästchen (mm)", t: "zahl" }] },
    bild: { name: "Bild", gruppe: 4, umbruch: false, d: { medium: "", groesse: 1, zuschnitt: null, titel: "", urheber: "", lizenz: "", quelle: "" },
      f: [{ k: "medium", l: "Bilddatei", t: "bild" }, { k: "groesse", l: "Größe (Anteil der Blockbreite)", t: "zahl" }, { k: "titel", l: "Titel", t: "text" },
        { k: "urheber", l: "Urheber", t: "text" }, { k: "lizenz", l: "Lizenz", t: "text" }, { k: "quelle", l: "Quelle", t: "text" }] },
    skizze: { name: "Skizze", gruppe: 4, umbruch: false, alsTyp: "bild", d: { medium: "", groesse: 0.5, zuschnitt: null, titel: "", urheber: "", lizenz: "", quelle: "" }, f: [] },
    bildnachweise: { name: "Bildnachweise", gruppe: 4, umbruch: true, d: {}, f: [] },
    tabelle: { name: "Tabelle", gruppe: 4, umbruch: true, d: { titel: "", beschriftung: true, kopfzeile: true, zellen: [["Spalte 1", "Spalte 2"], ["", ""], ["", ""]] },
      f: [{ k: "zellen", l: "Zellen (Zeile pro Zeile, Spalten mit |)", t: "zeilen", z: "zellen" }, { k: "kopfzeile", l: "erste Zeile als Kopf", t: "bool" },
        { k: "titel", l: "Titel", t: "text" }, { k: "beschriftung", l: "Beschriftung „Tabelle n“", t: "bool" }] },
    qr: { name: "QR-Code", gruppe: 4, umbruch: false, d: { inhalt: "https://", groesse: 25, text: "", erklaerung: false },
      f: [{ k: "inhalt", l: "Inhalt / Link", t: "text" }, { k: "groesse", l: "Größe (mm)", t: "zahl" }, { k: "text", l: "Text daneben", t: "markup" }, { k: "erklaerung", l: "Standard-Erklärung", t: "bool" }] },
    code: { name: "Programmcode", gruppe: 4, umbruch: true, d: { sprache: "java", titel: "", zeilennummern: true, start: 1, markiere: "", schrift: "klein", code: "public class Hallo {\n    public static void main(String[] args) {\n        System.out.println(§\"Hallo\"§);\n    }\n}" },
      f: [{ k: "code", l: "Code (Lücken mit §…§)", t: "code" },
        { k: "sprache", l: "Sprache", t: "wahl", w: [["java", "Java"], ["python", "Python"], ["sql", "SQL"], ["html", "HTML"], ["xml", "XML"], ["javascript", "JavaScript"], ["c", "C"], ["pseudocode", "Pseudocode"], ["text", "Text"]] },
        { k: "titel", l: "Titel", t: "text" }, { k: "zeilennummern", l: "Zeilennummern", t: "bool" }, { k: "start", l: "erste Zeilennummer", t: "zahl" },
        { k: "markiere", l: "markierte Zeilen (z. B. 3,5-7)", t: "text" },
        { k: "schrift", l: "Schrift", t: "wahl", w: [["normal", "normal"], ["klein", "klein"], ["winzig", "winzig"]] }] },
    formel: { name: "Formel", gruppe: 5, umbruch: false, d: { latex: "a^2 + b^2 = c^2" }, f: [{ k: "latex", l: "LaTeX", t: "text" }] },
    graph: { name: "Funktionsgraph", gruppe: 5, umbruch: false, d: { funktionen: ["x^2/4", "sin(x)"], x: "-5:5", y: "", leer: false, groesse: 0.75 },
      f: [{ k: "funktionen", l: "Funktionen (eine pro Zeile)", t: "zeilen", z: "liste" }, { k: "x", l: "x-Bereich (a:b)", t: "text" }, { k: "y", l: "y-Bereich (a:b, leer = automatisch)", t: "text" },
        { k: "leer", l: "Graph nur im Lösungsblatt", t: "bool" }, { k: "groesse", l: "Größe (Anteil der Blockbreite)", t: "zahl" }] },
    wertetabelle: { name: "Wertetabelle", gruppe: 5, umbruch: false, d: { funktion: "x^2", xwerte: "-2:2", name: "y" },
      f: [{ k: "funktion", l: "Term", t: "text" }, { k: "xwerte", l: "x-Werte (a:b:schritt oder Liste)", t: "text" }, { k: "name", l: "Zeilenname (LaTeX)", t: "text" }] },
    rechnen: { name: "Rechenaufgaben", gruppe: 5, umbruch: true, d: { anzahl: 10, art: "plus", bis: 100, faktor: 10, spalten: 2 },
      f: [{ k: "art", l: "Art", t: "wahl", w: [["plus", "Plus"], ["minus", "Minus"], ["mal", "Mal"], ["geteilt", "Geteilt"], ["gemischt", "gemischt"]] },
        { k: "anzahl", l: "Anzahl", t: "zahl" }, { k: "bis", l: "Zahlenraum bis", t: "zahl" }, { k: "faktor", l: "Faktoren bis", t: "zahl" }, { k: "spalten", l: "Spalten", t: "zahl" }] },
    zahlenstrahl: { name: "Zahlenstrahl", gruppe: 5, umbruch: false, d: { von: 0, bis: 20, schritt: 1, beschriftung: 5, leer: false },
      f: [{ k: "von", l: "von", t: "zahl" }, { k: "bis", l: "bis", t: "zahl" }, { k: "schritt", l: "Schritt", t: "zahl" }, { k: "beschriftung", l: "jede n-te beschriften", t: "zahl" }, { k: "leer", l: "nur Anfang und Ende beschriften", t: "bool" }] },
    koordinatensystem: { name: "Koordinatensystem", gruppe: 5, umbruch: false, d: { x: "-5:5", y: "-5:5", einheit: 5 },
      f: [{ k: "x", l: "x-Bereich (a:b)", t: "text" }, { k: "y", l: "y-Bereich (a:b)", t: "text" }, { k: "einheit", l: "Einheit (mm)", t: "zahl" }] },
    erwartungshorizont: { name: "Erwartungshorizont", gruppe: 6, umbruch: true, d: {}, f: [] },
    punktefeld: { name: "Punktefeld", gruppe: 6, umbruch: false, d: {}, f: [] },
    glueckauf: { name: "Glückauf", gruppe: 6, umbruch: false, d: { oben: "", text: "Glück auf!", groesse: 22, ausrichtung: "mitte" },
      f: [{ k: "oben", l: "Zeile darüber (z. B. Viel Erfolg!)", t: "text" }, { k: "text", l: "Text darunter", t: "text" }, { k: "groesse", l: "Größe des Symbols (mm)", t: "zahl" },
        { k: "ausrichtung", l: "Ausrichtung", t: "wahl", w: [["links", "links"], ["mitte", "mittig"], ["rechts", "rechts"]] }] },
    notenspiegel: { name: "Notenspiegel", gruppe: 6, umbruch: false, d: { stufe: "sek1", prozent: "", liste: "" },
      f: [{ k: "stufe", l: "Stufe", t: "wahl", w: [["sek1", "Sek I (Noten 1–6)"], ["sek2", "Sek II (Punkte 15–0)"]] },
        { k: "prozent", l: "eigene Prozentgrenzen (Komma-Liste)", t: "text" }, { k: "liste", l: "oder feste Liste (1=45,2=38,…)", t: "text" }] }
  };
  // Kurzbeschreibungen fuer die Palette
  var INFO = {
    kopf: "Name-/Klasse-/Datumszeile, Fach und Titel des Blatts", deckblatt: "eigene erste Seite für Klausuren", titel: "farbiger Zwischentitel",
    abschnitt: "Überschrift mit Linie", text: "einfacher Fließtext, bricht über Seiten um", trennlinie: "dünne Linie über die Breite",
    abstand: "senkrechter Leerraum in mm", neueseite: "erzwingt einen Seitenwechsel", aufgabe: "nummerierte Aufgabe mit Teilaufgaben, Punkten, Niveau",
    loesung: "Musterlösung (nur Lösungsblatt), sonst Linien oder Platz", linien: "Schreiblinien für Antworten", karo: "Kästchenfeld",
    schreiblinien: "Lineatur mit Mittelband (Grundschule)", notenlinien: "Notensysteme mit fünf Linien", leerfeld: "umrandeter Freiraum, z. B. für Zeichnungen",
    hinweis: "farbiger Hinweiskasten mit Titel", definition: "Definitionskasten mit Kopfleiste", klebezettel: "gelber, leicht gedrehter Merkzettel",
    sprechblase: "Sprechblase mit Spitze", zitat: "Zitat mit großem Anführungszeichen", info: "grauer Infotext, optional Zeilennummern und Anmerkungen",
    quelle: "Material M1, M2 … mit Zeilennummern, Anmerkungen und Nachweis; auch Dramentext mit Sprechern und Verszählung", uebersetzung: "Übersetzungstext mit Zeilennummern und Vokabelangaben",
    luecken: "Lückentext mit gemischter Wortliste", kurzantwort: "Vorgaben mit Antwortlinie, z. B. Formen bestimmen (Vorgabe | Lösung)", auswahl: "Ankreuzaufgabe (Multiple Choice)", wahrfalsch: "Aussagen als wahr oder falsch ankreuzen",
    zuordnung: "Begriffe per Linie zuordnen (rechte Seite gemischt)", reihenfolge: "Schritte gemischt, Reihenfolge nummerieren",
    kreuzwort: "Kreuzworträtsel aus Wörtern und Hinweisen", suchsel: "Buchstabengitter mit versteckten Wörtern", bild: "Bild mit Titel und Bildnachweis; zuschneiden, Qualitätsstufe", skizze: "Zeichnung mit Maus, Finger oder Stift (wird als Bild gespeichert)",
    bildnachweise: "Liste aller Bildnachweise", tabelle: "Tabelle mit Kopfzeile und Beschriftung", qr: "QR-Code mit Link und Erklärung",
    code: "Programmcode mit Hervorhebung, Zeilennummern und §Lücken§", formel: "abgesetzte Formel (LaTeX)", graph: "Funktionsgraphen im Koordinatensystem",
    wertetabelle: "Wertetabelle, Werte im Lösungsblatt", rechnen: "zufällige Rechenaufgaben", zahlenstrahl: "Zahlenstrahl mit Teilstrichen",
    koordinatensystem: "leeres Koordinatensystem mit Gitter", erwartungshorizont: "sammelt die Erwartungen aller Aufgaben mit Punkten",
    punktefeld: "Feld für Punkte, Note und Unterschrift", notenspiegel: "Notenstufen aus der Gesamtpunktzahl",
    glueckauf: "Schlägel und Eisen mit „Glück auf!“, z. B. am Ende einer Klausur"
  };
  // Listenfelder: Modell <-> Textzeilen im Seitenpanel
  var ZEILEN = {
    liste: { aus: function (v) { return (v || []).join("\n"); }, ein: function (s) { return s.split("\n").map(function (z) { return z.trim(); }).filter(Boolean); } },
    optionen: { aus: function (v) { return (v || []).map(function (o) { return (o.richtig ? "+ " : "- ") + o.text; }).join("\n"); },
      ein: function (s) { return s.split("\n").filter(function (z) { return z.trim(); }).map(function (z) { var m = /^\s*([+-])\s*(.*)$/.exec(z); return m ? { text: m[2], richtig: m[1] === "+" } : { text: z.trim(), richtig: false }; }); } },
    aussagen: { aus: function (v) { return (v || []).map(function (o) { return (o.wahr ? "w: " : "f: ") + o.text; }).join("\n"); },
      ein: function (s) { return s.split("\n").filter(function (z) { return z.trim(); }).map(function (z) { var m = /^\s*([wf]):\s*(.*)$/i.exec(z); return m ? { text: m[2], wahr: m[1].toLowerCase() === "w" } : { text: z.trim(), wahr: true }; }); } },
    paare: { aus: function (v) { return (v || []).map(function (p) { return p[0] + " = " + p[1]; }).join("\n"); },
      ein: function (s) { return s.split("\n").filter(function (z) { return z.trim(); }).map(function (z) { var i = z.indexOf("="); return i < 0 ? [z.trim(), ""] : [z.slice(0, i).trim(), z.slice(i + 1).trim()]; }); } },
    woerter: { aus: function (v) { return (v || []).map(function (w) { return w.wort + (w.hinweis ? " = " + w.hinweis : ""); }).join("\n"); },
      ein: function (s) { return s.split("\n").filter(function (z) { return z.trim(); }).map(function (z) { var i = z.indexOf("="); return i < 0 ? { wort: z.trim(), hinweis: "" } : { wort: z.slice(0, i).trim(), hinweis: z.slice(i + 1).trim() }; }); } },
    zellen: { aus: function (v) { return (v || []).map(function (r) { return r.join(" | "); }).join("\n"); },
      ein: function (s) { return s.split("\n").map(function (z) { return z.split("|").map(function (c) { return c.trim(); }); }); } }
  };
  function kopie(o) { return JSON.parse(JSON.stringify(o)); }
  function neuerBlock(typ, breite) {
    var def = T[typ]; var b = kopie(def.d); b.id = neueId("b"); b.typ = def.alsTyp || typ;
    b.spalte = 1; b.breite = breite || def.standardBreite || 8;
    return b;
  }
  function neueZeile(bloecke) { return { id: neueId("z"), ausrichtung: "oben", bloecke: bloecke || [] }; }
  function neuesDokument() {
    return {
      format: "tblatt", version: 1,
      einstellungen: { seitenformat: "a4hoch", anrede: "du", schrift: "standard", farbe: "gruen", seed: 1, loesung: false, lochhilfe: false, schule: "Musterschule", kurs: "", schuljahr: "", kopfrechts: "", bildqualitaet: "normal" },
      zeilen: [neueZeile([neuerBlock("kopf")]), neueZeile([neuerBlock("aufgabe")])],
      medien: {}
    };
  }
  // alle Blocklisten durchlaufen: fn(block, liste, index, zeile|null, eltern|null)
  function jedeListe(doc, fn) {
    function inhalt(b) {
      if (b.typ !== "aufgabe") return;
      (b.inhalt || []).forEach(function (k, i) { fn(k, b.inhalt, i, null, b); inhalt(k); });
      (b.teile || []).forEach(function (t) { (t.inhalt || []).forEach(function (k, i) { fn(k, t.inhalt, i, null, b, t); inhalt(k); }); });
    }
    doc.zeilen.forEach(function (z) { z.bloecke.forEach(function (b, i) { fn(b, z.bloecke, i, z, null); inhalt(b); }); });
  }
  function finde(doc, id) {
    var r = null;
    jedeListe(doc, function (b, liste, i, zeile, eltern, teil) { if (b.id === id) r = { block: b, liste: liste, index: i, zeile: zeile, eltern: eltern, teil: teil }; });
    return r;
  }
  function zeileVon(doc, zid) { for (var i = 0; i < doc.zeilen.length; i++) if (doc.zeilen[i].id === zid) return i; return -1; }
  // Punkte einer Aufgabe: eigene Punkte, sonst verknuepfte Uebungen (auto, siehe verknuepfung.js) plus Summe der Teile
  function zahl(v) { var n = parseFloat(String(v).replace(",", ".")); return isNaN(n) ? 0 : n; }
  function gesetzt(v) { return v != null && String(v).trim() !== ""; }
  function autoPunkte(o, auto) { return auto && o.id && auto[o.id] ? auto[o.id].punkte : 0; }
  function teilPunkte(t, auto) { return gesetzt(t.punkte) ? zahl(t.punkte) : autoPunkte(t, auto); }
  function aufgabePunkte(a, auto) {
    if (gesetzt(a.punkte)) return zahl(a.punkte);
    return (a.teile || []).reduce(function (s, t) { return s + teilPunkte(t, auto); }, autoPunkte(a, auto));
  }
  function gesamtpunkte(doc, auto) {
    var s = 0; auto = auto || TS.verknuepfung.sammeln(doc);
    jedeListe(doc, function (b) { if (b.typ === "aufgabe") s += aufgabePunkte(b, auto); });
    return Math.round(s * 100) / 100;
  }
  function holen(o, pfad) { return pfad.split(".").reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setzen(o, pfad, v) {
    var t = pfad.split("."), last = t.pop();
    t.forEach(function (k) { if (o[k] == null || typeof o[k] !== "object") o[k] = {}; o = o[k]; });
    o[last] = v;
  }
  // Ids neu vergeben (Duplizieren). Verknuepfungen innerhalb der Kopie zeigen auf die Kopie, alle anderen entfallen.
  function neueIds(b) {
    var karte = {}, alle = [];
    function neu(o, art) { var n = neueId(art); if (o.id) karte[o.id] = n; o.id = n; }
    (function lauf(x) {
      neu(x, "b"); alle.push(x);
      (x.inhalt || []).forEach(lauf);
      (x.teile || []).forEach(function (t) { if (t.id) neu(t, "t"); (t.inhalt || []).forEach(lauf); });
    })(b);
    alle.forEach(function (x) { if (!x.gehoertzu) return; if (karte[x.gehoertzu]) x.gehoertzu = karte[x.gehoertzu]; else delete x.gehoertzu; });
    return b;
  }
  // Ein Dokument reparieren/ergaenzen (beim Oeffnen)
  function normalisieren(doc) {
    var n = neuesDokument();
    doc.einstellungen = Object.assign({}, n.einstellungen, doc.einstellungen || {});
    doc.zeilen = (doc.zeilen || []).map(function (z) {
      z.id = z.id || neueId("z"); z.bloecke = (z.bloecke || []).filter(function (b) { return T[b.typ]; });
      z.bloecke.forEach(function (b) {
        var d = T[b.typ].d; Object.keys(d).forEach(function (k) { if (b[k] === undefined) b[k] = kopie(d[k]); });
        b.id = b.id || neueId("b"); b.spalte = Math.max(1, Math.min(8, +b.spalte || 1)); b.breite = Math.max(1, Math.min(9 - b.spalte, +b.breite || 8));
      });
      return z;
    });
    doc.medien = doc.medien || {};
    doc.format = "tblatt"; doc.version = 1;
    return doc;
  }
  return { TYPEN: T, INFO: INFO, GRUPPEN: GRUPPEN, ZEILEN: ZEILEN, neueId: neueId, neuerBlock: neuerBlock, neueZeile: neueZeile, neuesDokument: neuesDokument,
    jedeListe: jedeListe, finde: finde, zeileVon: zeileVon, aufgabePunkte: aufgabePunkte, teilPunkte: teilPunkte, autoPunkte: autoPunkte, gesetzt: gesetzt, gesamtpunkte: gesamtpunkte, zahl: zahl,
    holen: holen, setzen: setzen, kopie: kopie, neueIds: neueIds, normalisieren: normalisieren };
})();
