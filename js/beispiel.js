/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Beispieldokument mit allen Bausteinen */
var TS = window.TS || (window.TS = {});
TS.beispiel = function () {
  var MO = TS.modell, n = 0;
  function b(typ, felder, spalte, breite) {
    var x = MO.neuerBlock(typ); Object.assign(x, felder || {}); x.id = "x" + (++n);
    if (spalte) x.spalte = spalte; if (breite) x.breite = breite; return x;
  }
  function z() { return MO.neueZeile(Array.prototype.slice.call(arguments)); }
  var quelle = "Seit dem Ende des 19. Jahrhunderts wetteiferten die europäischen Großmächte um Kolonien, Rohstoffe und Absatzmärkte. Das Deutsche Reich, das erst 1871 gegründet worden war, verlangte nach einem „Platz an der Sonne“{{Platz an der Sonne|Formulierung Bernhard von Bülows im Reichstag 1897}} und baute seine Flotte massiv aus.\n\n" +
    "Großbritannien sah darin eine Bedrohung seiner Seeherrschaft. Es kam zu einem Wettrüsten, das die Beziehungen zwischen beiden Ländern dauerhaft belastete. Zugleich entstanden Bündnissysteme: Deutschland, Österreich-Ungarn und Italien schlossen den Dreibund, Frankreich, Russland und Großbritannien fanden sich in der Triple Entente{{Entente|frz. Einvernehmen, Bündnis}} zusammen.\n\n" +
    "Auf dem Balkan verschärften sich die Spannungen zusätzlich. Das Osmanische Reich verlor immer mehr an Einfluss, und die jungen Nationalstaaten der Region rangen um Gebiete. Serbien verstand sich als Vorkämpfer der Südslawen und stieß damit auf den Widerstand Österreich-Ungarns, das selbst viele slawische Völker beherrschte.\n\n" +
    "Als am 28. Juni 1914 der österreichische Thronfolger Franz Ferdinand in Sarajevo ermordet wurde, löste dies eine Kette von Ereignissen aus. Österreich-Ungarn stellte Serbien ein Ultimatum, Russland mobilisierte zur Unterstützung Serbiens, und das Deutsche Reich erklärte Russland und Frankreich den Krieg. Mit dem deutschen Einmarsch in das neutrale Belgien trat schließlich auch Großbritannien in den Krieg ein.\n\n" +
    "Viele Menschen in Europa glaubten im Sommer 1914 an einen kurzen Krieg. In den Städten kam es zu Szenen der Begeisterung, die man später als „Augusterlebnis“ bezeichnete. Doch schon nach wenigen Monaten erstarrte die Front im Westen im Stellungskrieg. Millionen Soldaten lagen sich in Schützengräben gegenüber, ohne dass eine Seite entscheidend vorankam.\n\n" +
    "Der Krieg wurde zum ersten industriell geführten Massenkrieg der Geschichte. Maschinengewehre, Artillerie, Giftgas und später Panzer und Flugzeuge veränderten die Art der Kriegsführung grundlegend. An der Heimatfront mussten Frauen in den Fabriken die Arbeit der eingezogenen Männer übernehmen, und die Versorgung mit Lebensmitteln wurde immer schwieriger.";
  var doc = MO.neuesDokument();
  doc.einstellungen.schule = "Musterschule"; doc.einstellungen.kurs = "9 GL"; doc.einstellungen.schuljahr = "2026/27"; doc.einstellungen.kopfrechts = "";
  doc.zeilen = [
    z(b("kopf", { titel: "Der Weg in den Ersten Weltkrieg", fach: "Gesellschaftslehre", klasse: "9" })),
    z(b("hinweis", { titel: "Ziel", text: "Du kannst **Ursachen** und **Anlass** des Ersten Weltkriegs unterscheiden." })),
    z(b("quelle", { titel: "Europa vor 1914", text: quelle, zeilen: 5, nachweis: "Autorentext" })),
    z(b("aufgabe", { punkte: "", niveau: 1, text: "Lies den Text M1 und bearbeite die Aufgaben.", erwartung: { text: "", punkte: "" },
      teile: [
        { punkte: "2", text: "Nenne zwei Bündnisse vor 1914.", erwartung: { text: "Dreibund, Triple Entente", punkte: "2" }, inhalt: [b("linien", { anzahl: 2 })] },
        { punkte: "4", text: "Erkläre, warum das Attentat von Sarajevo zum Krieg führte.", erwartung: { text: "Bündnisautomatismus, Ultimaten, Mobilmachung", punkte: "4" }, inhalt: [b("loesung", { text: "Durch die Bündnisse wurden aus einem regionalen Konflikt ...", linien: 4 })] }
      ] })),
    z(b("definition", { begriff: "Imperialismus", text: "Bestreben eines Staates, seine Macht über die eigenen Grenzen hinaus auszudehnen." }, 1, 5),
      b("klebezettel", { text: "**Merke:** Ursache ≠ Anlass!" }, 6, 3)),
    z(b("aufgabe", { punkte: "4", niveau: 2, text: "Ergänze den Lückentext.", erwartung: { text: "je Lücke 1 P.", punkte: "4" },
      inhalt: [b("luecken", { text: "Der Thronfolger [[Franz Ferdinand]] wurde in [[Sarajevo]] ermordet. Österreich-Ungarn stellte [[Serbien]] ein [[Ultimatum]]." })] })),
    z(b("aufgabe", { punkte: "3", text: "Kreuze an.", inhalt: [b("auswahl", { spalten: 2, optionen: [{ text: "Der Krieg begann 1914.", richtig: true }, { text: "Italien gehörte zur Entente.", richtig: false }, { text: "Belgien war neutral.", richtig: true }, { text: "Der Krieg war kurz.", richtig: false }] })] }, 1, 4),
      b("aufgabe", { punkte: "3", text: "Wahr oder falsch?", inhalt: [b("wahrfalsch", { aussagen: [{ text: "Bülow forderte einen Platz an der Sonne.", wahr: true }, { text: "Großbritannien gehörte zum Dreibund.", wahr: false }] })] }, 5, 4)),
    z(b("aufgabe", { punkte: "3", text: "Ordne zu.", inhalt: [b("zuordnung", { paare: [["Dreibund", "Deutschland, Österreich-Ungarn, Italien"], ["Entente", "Frankreich, Russland, Großbritannien"], ["Ultimatum", "letzte Forderung mit Frist"]] })] })),
    z(b("aufgabe", { punkte: "2", text: "Bringe in die richtige Reihenfolge.", inhalt: [b("reihenfolge", { schritte: ["Attentat von Sarajevo", "Ultimatum an Serbien", "Russische Mobilmachung", "Kriegserklärung an Russland"] })] }, 1, 4),
      b("sprechblase", { text: "„Weihnachten sind wir wieder zu Hause!“" }, 5, 4)),
    z(b("abschnitt", { text: "Rätsel" })),
    z(b("kreuzwort", { woerter: [{ wort: "Sarajevo", hinweis: "Ort des Attentats" }, { wort: "Entente", hinweis: "Bündnis mit Frankreich" }, { wort: "Flotte", hinweis: "Kriegsschiffe" }, { wort: "Serbien", hinweis: "Balkanstaat" }, { wort: "Kolonie", hinweis: "abhängiges Gebiet" }] }, 1, 5),
      b("suchsel", { groesse: 10, woerter: [{ wort: "Krieg" }, { wort: "Front" }, { wort: "Gas" }, { wort: "Panzer" }] }, 6, 3)),
    z(b("abschnitt", { text: "Weitere Bausteine" })),
    z(b("uebersetzung", { text: "Romani Galliam occupaverunt\\anm[occupare]{besetzen}. Caesar multa bella gessit et magnam gloriam sibi paravit. Postea Romam rediit, ubi senatores{{senator|Senator}} eum timebant.", zeilen: 1 })),
    z(b("code", { titel: "Hallo.java", markiere: "3" })),
    z(b("tabelle", { titel: "Bündnisse", zellen: [["Bündnis", "Mitglieder"], ["Dreibund", "D, Ö-U, I"], ["Entente", "F, R, GB"]] }, 1, 4),
      b("qr", { inhalt: "https://www.dhm.de", erklaerung: true, groesse: 20 }, 5, 4)),
    z(b("formel", { latex: "f(x) = \\frac{1}{4}x^2" }, 1, 4), b("wertetabelle", { funktion: "x^2/4", xwerte: "-2:2" }, 5, 4)),
    z(b("graph", { funktionen: ["x^2/4", "sin(x)"], groesse: 0.9 }, 1, 4), b("koordinatensystem", { x: "-4:4", y: "-3:3", einheit: 4 }, 5, 4)),
    z(b("zahlenstrahl", { von: 1910, bis: 1920, schritt: 1, beschriftung: 2 })),
    z(b("rechnen", { anzahl: 6, art: "gemischt", spalten: 3 })),
    z(b("karo", { hoehe: 20 }, 1, 4), b("schreiblinien", { anzahl: 2 }, 5, 4)),
    z(b("notenlinien", { anzahl: 1 }, 1, 4), b("leerfeld", { hoehe: 15 }, 5, 4)),
    z(b("zitat", { text: "In Europa gehen die Lichter aus.", autor: "Edward Grey, 1914" })),
    z(b("info", { titel: "Info", text: "Ein **Informationstext** ohne Zeilennummern." })),
    z(b("abschnitt", { text: "Bewertung" })),
    z(b("erwartungshorizont")),
    z(b("notenspiegel")),
    z(b("punktefeld")),
    z(b("glueckauf", { oben: "Viel Erfolg!" }))
  ];
  return doc;
};
