/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Verknuepfung Uebung -> Aufgabe (ab 0.8.0)
   Eine Uebung verweist mit "gehoertzu" auf die id einer Aufgabe oder Teilaufgabe; "punkteje" = Punkte je Element (Standard 1).
   Punkte und Loesungen werden bei jedem Satz neu berechnet und nie in die Aufgabe geschrieben. Von Hand gesetzte Punkte haben Vorrang. */
var TS = window.TS || (window.TS = {});
TS.verknuepfung = (function () {
  var MO = TS.modell, A = TS.ausdruck;
  function rein(s) { return String(s == null ? "" : s).replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\s*\n\s*/g, " ").trim(); }
  function voll(x) { return rein(x) !== ""; }
  function nummeriert(l) { return l.length === 1 ? l[0] : l.map(function (x, i) { return "(" + (i + 1) + ") " + x; }).join("; "); }
  // Loesungswoerter aus [[…]]; Code im Text zaehlt nicht als Luecke, darf aber in einer Luecke stehen
  function luecken(text) {
    var code = [], s = String(text == null ? "" : text).replace(/`([^`]+)`/g, function (m) { code.push(m); return "\u0001" + (code.length - 1) + "\u0002"; }), l = [];
    s.replace(/\[\[([^\]]+)\]\]/g, function (_, w) { l.push(rein(w.replace(/\u0001(\d+)\u0002/g, function (_, n) { return code[+n]; }))); });
    return l;
  }
  function ausLuecken(l) { return { n: l.length, text: nummeriert(l) }; }
  function nurLoesung(b) { return { n: 0, text: String(b.loesung || "").trim() }; }
  // je Bausteintyp: n = Anzahl der Elemente, text = Loesungen fuer den Erwartungshorizont, e = Bezeichnung [Einzahl, Mehrzahl]
  var ART = {
    luecken: { e: ["Lücke", "Lücken"], f: function (b) { return ausLuecken(luecken(b.text)); } },
    text: { e: ["Lücke", "Lücken"], f: function (b) { return ausLuecken(luecken(b.text)); } },
    tabelle: { e: ["Lücke", "Lücken"], f: function (b) {
      return ausLuecken((b.zellen || []).reduce(function (l, z) { return z.reduce(function (m, c) { return m.concat(luecken(c)); }, l); }, [])); } },
    code: { e: ["Lücke", "Lücken"], f: function (b) {
      var l = [];
      String(b.code || "").split("\n").forEach(function (z) { z.replace(/§(.*?)§/g, function (_, c) { l.push(c.trim() && c.indexOf("`") < 0 ? "`" + c.trim() + "`" : c.trim()); }); });
      return ausLuecken(l);
    } },
    wahrfalsch: { e: ["Aussage", "Aussagen"], f: function (b) {
      return ausLuecken((b.aussagen || []).map(function (a) { return a.wahr ? "wahr" : "falsch"; })); } },
    auswahl: { e: ["richtige Option", "richtige Optionen"], f: function (b) {
      var l = (b.optionen || []).filter(function (o) { return o.richtig; }).map(function (o) { return rein(o.text); });
      return { n: l.length, text: l.join("; ") };
    } },
    zuordnung: { e: ["Paar", "Paare"], f: function (b) {
      var l = (b.paare || []).filter(function (p) { return voll(p[0]) || voll(p[1]); }).map(function (p) { return rein(p[0]) + " → " + rein(p[1]); });
      return { n: l.length, text: l.join("; ") };
    } },
    reihenfolge: { e: ["Schritt", "Schritte"], f: function (b) {
      var l = (b.schritte || []).map(rein);
      return { n: l.length, text: l.map(function (s, i) { return (i + 1) + ". " + s; }).join("; ") };
    } },
    // Nummern wie auf dem Blatt (auch gemischt)
    kurzantwort: { e: ["Eintrag", "Einträge"], f: function (b, doc) {
      var l = [];
      TS.bloecke.kurzantwortRaster(doc, b).zeilen.forEach(function (z) { z.forEach(function (x) { if (x) l.push(x); }); });
      l.sort(function (x, y) { return x.i - y.i; });
      return { n: l.length, text: l.map(function (x) { return (x.nr ? x.nr + " " : "") + rein(x.vorgabe) + (voll(x.loesung) ? " – " + rein(x.loesung) : ""); }).join("; ") };
    } },
    kreuzwort: { e: ["Wort", "Wörter"], f: function (b) {
      var k = TS.raetsel.kreuzwort(b.woerter || []);
      if (!k) return { n: 0, text: "" };
      var t = [["h", "waagerecht"], ["v", "senkrecht"]].map(function (r) {
        var l = k.gesetzt.filter(function (x) { return x.dir === r[0]; });
        return l.length ? r[1] + ": " + l.map(function (x) { return x.nr + " " + rein(x.w.text); }).join(", ") : "";
      }).filter(Boolean).join("; ");
      return { n: k.gesetzt.length, text: t };
    } },
    suchsel: { e: ["Wort", "Wörter"], f: function (b, doc) {
      var r = TS.raetsel.suchsel(b.woerter || [], b.groesse, b.richtungen, TS.zufall.fuer(doc, b, "suchsel"));
      var l = r.woerter.map(function (w) { return w.text; }).filter(function (w) { return r.fehlt.indexOf(w) < 0; });
      return { n: l.length, text: l.map(rein).join(", ") };
    } },
    rechnen: { e: ["Ergebnis", "Ergebnisse"], f: function (b, doc) {
      var l = TS.bloecke.rechnenListe(doc, b);
      return { n: l.length, text: l.map(function (r) { return r.a + " " + r.op + " " + r.c + " = " + r.e; }).join("; ") };
    } },
    wertetabelle: { e: ["Wert", "Werte"], f: function (b) {
      var f, l;
      try { f = A.compile(b.funktion); } catch (e) { return { n: 0, text: "" }; }
      l = A.werteliste(b.xwerte).map(function (x) { var y; try { y = f(x); } catch (e) { y = NaN; } return A.zahl(x) + " → " + (isFinite(y) ? A.zahl(y) : "–"); });
      return { n: l.length, text: l.length ? "x → " + rein(b.name || "y").replace(/\$/g, "") + ": " + l.join("; ") : "" };
    } },
    loesung: { f: function (b) { return { n: 0, text: String(b.text || "").trim() }; } },
    linien: { f: nurLoesung }, karo: { f: nurLoesung }, schreiblinien: { f: nurLoesung }, notenlinien: { f: nurLoesung }, leerfeld: { f: nurLoesung }
  };
  // Text und Tabelle nur anbieten, wenn sie Luecken enthalten oder schon verknuepft sind
  function moeglich(b) {
    if (!ART[b.typ]) return false;
    return (b.typ !== "text" && b.typ !== "tabelle") || !!b.gehoertzu || ART[b.typ].f(b).n > 0;
  }
  function runde(n) { return Math.round(n * 100) / 100; }
  function je(b) { return b.punkteje == null || String(b.punkteje).trim() === "" ? 1 : Math.max(0, MO.zahl(b.punkteje)); }
  function auswerten(doc, b) {
    var r = ART[b.typ].f(b, doc);
    return { n: r.n, je: je(b), punkte: runde(r.n * je(b)), text: r.text, einheit: ART[b.typ].e ? ART[b.typ].e[r.n === 1 ? 0 : 1] : "" };
  }
  // alle Ziele in Dokumentreihenfolge: { id, aufgabe, teil }
  function ziele(doc) {
    var l = [];
    MO.jedeListe(doc, function (b) {
      if (b.typ !== "aufgabe") return;
      l.push({ id: b.id, aufgabe: b, teil: null });
      (b.teile || []).forEach(function (t, i) { l.push({ id: t.id || null, aufgabe: b, teil: t, index: i }); });
    });
    return l;
  }
  // id des Ziels -> { punkte, texte, bloecke }; Verweise ins Leere werden uebergangen
  function sammeln(doc) {
    var r = {}, gibt = {}, irgend = false;
    MO.jedeListe(doc, function (b) { if (b.gehoertzu && ART[b.typ]) irgend = true; });
    if (!irgend) return r;
    ziele(doc).forEach(function (z) { if (z.id) gibt[z.id] = 1; });
    MO.jedeListe(doc, function (b) {
      if (!b.gehoertzu || !ART[b.typ] || !gibt[b.gehoertzu]) return;
      var a = auswerten(doc, b), z = r[b.gehoertzu] || (r[b.gehoertzu] = { punkte: 0, texte: [], bloecke: [] });
      z.punkte = runde(z.punkte + a.punkte); if (a.text) z.texte.push(a.text); z.bloecke.push({ block: b, wert: a });
    });
    return r;
  }
  // Zeile des Erwartungshorizonts fuer Aufgabe oder Teilaufgabe (o); null = keine Zeile
  function erwartung(o, auto, mitTeilen) {
    var e = o.erwartung || {}, text = String(e.text || "").trim(), pkt = String(e.punkte == null ? "" : e.punkte).trim();
    if (auto) {
      text = [text].concat(auto.texte).filter(Boolean).join("\n");
      if (!pkt && !mitTeilen) pkt = String(o.punkte == null ? "" : o.punkte).trim();
      if (!pkt && auto.punkte > 0) pkt = String(auto.punkte);
    }
    return text || pkt ? { text: text, punkte: pkt } : null;
  }
  // naechste Aufgabe oberhalb des Blocks; steht er in einer Aufgabe, dann diese (bzw. ihre Teilaufgabe)
  function darueber(doc, id) {
    var letzte = null, r = null;
    MO.jedeListe(doc, function (b, liste, i, zeile, eltern, teil) {
      if (b.id === id) r = eltern ? { aufgabe: eltern, teil: teil || null } : letzte;
      if (!r && b.typ === "aufgabe") letzte = { aufgabe: b, teil: null };
    });
    return r;
  }
  // Verweise auf geloeschte Aufgaben entfernen
  function bereinigen(doc) {
    var gibt = {}; ziele(doc).forEach(function (z) { if (z.id) gibt[z.id] = 1; });
    MO.jedeListe(doc, function (b) { if (b.gehoertzu && !gibt[b.gehoertzu]) delete b.gehoertzu; });
  }
  return { moeglich: moeglich, auswerten: auswerten, ziele: ziele, sammeln: sammeln, erwartung: erwartung, darueber: darueber, bereinigen: bereinigen };
})();
