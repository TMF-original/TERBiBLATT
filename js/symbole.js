/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Strichsymbole fuer Palette und Leisten (24er-Raster, Strichfarbe = Textfarbe) */
var TS = window.TS || (window.TS = {});
TS.symbole = (function () {
  var P = {
    kopf: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M7 8h10M7 11h6"/><path d="M4 14h16" stroke-width="2"/>',
    deckblatt: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 9h8M9 12h6M8 17h8"/>',
    titel: '<path d="M6 6h12M12 6v13"/>',
    abschnitt: '<path d="M5 8h10M5 13h14" /><path d="M5 17h14" stroke-width="2.2"/>',
    text: '<path d="M5 7h14M5 11h14M5 15h14M5 19h9"/>',
    trennlinie: '<path d="M4 12h16"/><path d="M8 7h8M8 17h8" stroke-opacity=".4"/>',
    abstand: '<path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/>',
    neueseite: '<path d="M6 3h8l4 4v4M6 3v8M6 21v-4M18 21v-4"/><path d="M3 14h18" stroke-dasharray="2 2"/>',
    aufgabe: '<circle cx="7" cy="8" r="3"/><path d="M13 8h7M5 14h15M5 18h11"/>',
    loesung: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
    linien: '<path d="M4 8h16M4 13h16M4 18h16"/>',
    karo: '<rect x="4" y="4" width="16" height="16"/><path d="M4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>',
    schreiblinien: '<path d="M4 6h16M4 18h16"/><path d="M4 10h16M4 14h16" stroke-opacity=".5"/>',
    notenlinien: '<path d="M4 7h16M4 10h16M4 13h16M4 16h16M4 19h16" stroke-width="1.1"/>',
    leerfeld: '<rect x="4" y="5" width="16" height="14" rx="2"/>',
    hinweis: '<path d="M5 4v16" stroke-width="2.6"/><path d="M9 8h10M9 12h10M9 16h7"/>',
    definition: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16" stroke-width="2.4"/><path d="M8 13h8M8 16h6"/>',
    klebezettel: '<path d="M5 5h14v9l-5 5H5z"/><path d="M14 19v-5h5"/>',
    sprechblase: '<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
    zitat: '<path d="M9 8H6v5h3v3l-2 2M17 8h-3v5h3v3l-2 2"/>',
    info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.5"/>',
    quelle: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 13h6M9 16h4"/><path d="M3.5 9v1M3.5 14v1" stroke-width="1.2"/>',
    uebersetzung: '<path d="M4 6h8M8 4v2M5.5 6c.5 3 2.5 5.5 5.5 6.5M11 6c-.5 3-3 6-6 7"/><path d="M13 20l3.5-8 3.5 8M14.2 17h4.6"/>',
    luecken: '<path d="M4 15h4M10 15h4" /><path d="M16 15h4" stroke-dasharray="1.5 1.5"/><path d="M5 9h14" stroke-opacity=".5"/>',
    auswahl: '<rect x="4" y="5" width="5" height="5" rx="1"/><path d="M5.5 7.5l1 1 2-2M12 7.5h8"/><rect x="4" y="14" width="5" height="5" rx="1"/><path d="M12 16.5h8"/>',
    wahrfalsch: '<path d="M4 12l3 3 5-6"/><path d="M15 9l5 5M20 9l-5 5"/>',
    kurzantwort: '<path d="M3 8h4M3 16h4M10 9h11M10 17h11" /><path d="M3.5 5.5l1.2-1.5 1.2 1.5M3.5 13.5l1.2-1.5 1.2 1.5" stroke-width="1.2"/>',
    zuordnung: '<circle cx="7" cy="7" r="1.5"/><circle cx="7" cy="17" r="1.5"/><circle cx="17" cy="7" r="1.5"/><circle cx="17" cy="17" r="1.5"/><path d="M8.5 7.5l7 8.5M8.5 16.5l7-8.5"/>',
    reihenfolge: '<path d="M4 6h3M5.5 4.5v3M10 6h10M10 12h10M10 18h10"/><path d="M4 11h3l-3 3h3M4 17h3v3H4" stroke-width="1.2"/>',
    kreuzwort: '<rect x="3" y="9" width="6" height="6"/><rect x="9" y="9" width="6" height="6"/><rect x="15" y="9" width="6" height="6"/><rect x="9" y="3" width="6" height="6"/><rect x="9" y="15" width="6" height="6"/>',
    suchsel: '<circle cx="10" cy="10" r="5"/><path d="M14 14l5 5"/><path d="M8 10h4" />',
    skizze: '<path d="M4 18c3-6 5 2 8-3s4 1 7-4"/><path d="M15 4l5 5-9 9H6v-5z" stroke-opacity=".45"/>',
    bild: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/>',
    bildnachweise: '<rect x="4" y="4" width="9" height="7" rx="1"/><path d="M4 15h16M4 19h11"/>',
    tabelle: '<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M4 10h16M4 14.5h16M10 5v14"/>',
    qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
    code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5M13 5l-2 14"/>',
    formel: '<path d="M17 5H7l5 7-5 7h10"/>',
    graph: '<path d="M4 20V4M4 20h16"/><path d="M5 17c4 0 5-10 8-10s3 6 6 6"/>',
    wertetabelle: '<rect x="4" y="7" width="16" height="10" rx="1"/><path d="M4 12h16M9 7v10M14 7v10"/>',
    rechnen: '<path d="M6 8h5M8.5 5.5v5M14 8h5M6 16l4 0M14 14.5h5M14 17.5h5"/>',
    zahlenstrahl: '<path d="M3 13h17M17 10l3 3-3 3M6 11v4M10 11v4M14 11v4"/>',
    koordinatensystem: '<path d="M12 3v18M3 12h18"/><path d="M7 11v2M17 11v2M11 7h2M11 17h2" stroke-width="1.2"/>',
    erwartungshorizont: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 9h16M9 9v11M15 9v11"/>',
    punktefeld: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M6 13h4M13 13h5"/>',
    notenspiegel: '<path d="M5 19V13M10 19V9M15 19v-6M20 19V5"/>',
    glueckauf: '<path d="M7 19L17.5 6.5M17 19L6.5 6.5"/><path d="M15.2 4.8l4 3.4M4.8 4.8l3 2.6" stroke-width="3.2"/>',
    // Gruppen
    g0: '<path d="M4 6h16M4 12h10M4 18h16"/>',
    g1: '<circle cx="7" cy="8" r="3"/><path d="M13 8h7M5 14h15M5 18h11"/>',
    g2: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/>',
    g3: '<rect x="4" y="5" width="5" height="5" rx="1"/><path d="M5.5 7.5l1 1 2-2M12 7.5h8"/><rect x="4" y="14" width="5" height="5" rx="1"/><path d="M12 16.5h8"/>',
    g4: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/>',
    g5: '<path d="M4 20V4M4 20h16"/><path d="M5 17c4 0 5-10 8-10s3 6 6 6"/>',
    g6: '<path d="M5 19V13M10 19V9M15 19v-6M20 19V5"/>',
    suche: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
    links: '<path d="M15 6l-6 6 6 6"/>',
    rechts: '<path d="M9 6l6 6-6 6"/>',
    zu: '<path d="M9 6l6 6-6 6"/>',
    auf: '<path d="M6 9l6 6 6-6"/>'
  };
  function svg(name, groesse) {
    var g = groesse || 18;
    return '<svg class="sym" viewBox="0 0 24 24" width="' + g + '" height="' + g + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.text) + "</svg>";
  }
  return { svg: svg };
})();
