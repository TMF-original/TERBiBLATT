/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Bedienung: Auswahl, Seitenpanel, Inline-Editor, Ziehen, Speichern */
var TS = window.TS || (window.TS = {});
(function () {
  var MO = TS.modell, M = TS.markup, T = MO.TYPEN, VK = TS.verknuepfung, BL = TS.blaetter;
  var SPEICHER = "terbiblatt-dokument", SPEICHER_ALT = "tutorski-editor-dokument";
  var S = { doc: null, auswahl: null, modus: "ab", ansicht: "scroll", seite: 1, zoom: 1, verlauf: [], zukunft: [], letzterSchluessel: null, letzteZeit: 0, handle: null, palZiel: "zeile", zu: true, fach: null, stand: 0, darf: true };
  TS.S = S;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, attrs, kinder) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k]; else if (k === "html") e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    });
    (kinder || []).forEach(function (k) { if (k) e.appendChild(typeof k === "string" ? document.createTextNode(k) : k); });
    return e;
  }
  function meldung(t) { var m = $("#meldung"); m.textContent = t; m.classList.add("zeigen"); clearTimeout(meldung.t); meldung.t = setTimeout(function () { m.classList.remove("zeigen"); }, 2600); }
  TS.meldung = meldung;
  // ---------------------------------------------------------------- Aenderungen, Verlauf
  function aendern(fn, schluessel, ohneSatz) {
    var jetzt = Date.now();
    if (!(schluessel && schluessel === S.letzterSchluessel && jetzt - S.letzteZeit < 1500)) {
      S.verlauf.push(JSON.stringify(S.doc)); if (S.verlauf.length > 150) S.verlauf.shift(); S.zukunft = [];
    }
    S.letzterSchluessel = schluessel || null; S.letzteZeit = jetzt;
    fn();
    veraendert();
    if (!ohneSatz) satzSpaeter(schluessel ? 250 : 0);
  }
  function veraendert() { S.geaendert = true; S.stand++; sichern(); dateiStatus(); autoSpeichernSpaeter(); }
  function rueckgaengig() { if (!S.verlauf.length) return; S.zukunft.push(JSON.stringify(S.doc)); S.doc = JSON.parse(S.verlauf.pop()); S.letzterSchluessel = null; veraendert(); nachLaden(); }
  function wiederholen() { if (!S.zukunft.length) return; S.verlauf.push(JSON.stringify(S.doc)); S.doc = JSON.parse(S.zukunft.pop()); S.letzterSchluessel = null; veraendert(); nachLaden(); }
  function nachLaden() { if (S.auswahl && !MO.finde(S.doc, S.auswahl)) S.auswahl = null; sichern(); satz(); panel(); palette(); }
  // Blatt laufend im eigenen Fach dieses Tabs sichern; ohne IndexedDB wie frueher im localStorage
  var sicherLauf = null, sicherOffen = false;
  function sichern() {
    if (S.zu) return;
    if (!S.fach) { try { localStorage.setItem(SPEICHER, JSON.stringify(S.doc)); } catch (e) { meldung("Browser-Speicher voll – bitte als Datei speichern."); } return; }
    sicherOffen = true;
    if (!sicherLauf) sicherLauf = sicherRunde().then(function () { sicherLauf = null; if (sicherOffen && !S.zu) sichern(); });
  }
  function sicherRunde() {
    if (!sicherOffen || S.zu || !S.fach) return Promise.resolve();
    sicherOffen = false;
    return BL.schreiben(fachInhalt(S.fach, S)).catch(function () { meldung("Browser-Speicher voll – bitte als Datei speichern."); }).then(sicherRunde);
  }
  function fachInhalt(id, x) {
    return { id: id, doc: x.doc, handle: x.handle || null, zeit: x.dateiZeit || 0, geaendert: !!x.geaendert, auto: x.auto !== false, titel: x.handle ? x.handle.name : dateiname("", x.doc), am: Date.now() };
  }
  // ---------------------------------------------------------------- Satz
  var satzTimer = null;
  function satzSpaeter(ms) { clearTimeout(satzTimer); satzTimer = setTimeout(satz, ms || 0); }
  function satz() {
    clearTimeout(satzTimer);
    if (S.zu) return;
    var vor = $("#vorschau"), scroll = vor.scrollTop, bereich = $("#satzbereich"), ziel = $("#seiten");
    var r = TS.seiten.setzen(S.doc, S.modus === "lsg", bereich);
    ziel.innerHTML = "";
    ziel.className = bereich.className + (S.ansicht === "blaettern" ? " blaettern" : "");
    ziel.setAttribute("style", bereich.getAttribute("style") || "");
    ziel.style.zoom = S.zoom;
    if (S.blauAnsicht) ziel.style.setProperty("--akzent", "#004D9D"); // Easteregg: nur Ansicht
    while (bereich.firstChild) ziel.appendChild(bereich.firstChild);
    if (TS.eastereggs) TS.eastereggs.nachSatz(S.doc, ziel);
    S.seitenzahl = r.seiten.length;
    if (S.seite > S.seitenzahl) S.seite = S.seitenzahl;
    seitenAnzeigen(false);
    vor.scrollTop = scroll;
    auswahlZeigen();
    verknuepfungInfo();
  }
  // ---------------------------------------------------------------- Seiten, Zoom
  function seitenAnzeigen(scrollen) {
    var seiten = $$("#seiten .seite");
    seiten.forEach(function (s, i) { s.classList.toggle("aktuell", i + 1 === S.seite); });
    $("#seitenanzeige").textContent = S.seite + "/" + (S.seitenzahl || 1);
    if (scrollen && S.ansicht === "scroll" && seiten[S.seite - 1]) seiten[S.seite - 1].scrollIntoView({ block: "start" });
    if (scrollen && S.ansicht === "blaettern") $("#vorschau").scrollTop = 0;
  }
  function blaettern(d) { S.seite = Math.max(1, Math.min(S.seitenzahl || 1, S.seite + d)); seitenAnzeigen(true); }
  function zoom(f) { S.zoom = Math.max(0.4, Math.min(2.5, Math.round(S.zoom * f * 10) / 10)); $("#seiten").style.zoom = S.zoom; $("#zoomanzeige").textContent = Math.round(S.zoom * 100) + " %"; }
  $("#vorschau").addEventListener("scroll", function () {
    if (S.ansicht !== "scroll") return;
    var v = $("#vorschau").getBoundingClientRect(), best = 1;
    $$("#seiten .seite").forEach(function (s, i) { if (s.getBoundingClientRect().top < v.top + v.height * 0.4) best = i + 1; });
    if (best !== S.seite) { S.seite = best; $("#seitenanzeige").textContent = S.seite + "/" + (S.seitenzahl || 1); }
  });
  // ---------------------------------------------------------------- Auswahl
  function waehle(id) { schliesseEditor(true); S.auswahl = id; auswahlZeigen(); panel(); palette(); }
  function istOben(id) { var f = MO.finde(S.doc, id); return f && f.zeile; }
  function auswahlZeigen() {
    $$("#seiten .gewaehlt, #seiten .gewaehlt-kind").forEach(function (e) { e.classList.remove("gewaehlt", "gewaehlt-kind"); });
    $$("#seiten .griff, #seiten .blockleiste").forEach(function (e) { e.remove(); });
    if (!S.auswahl) return;
    var f = MO.finde(S.doc, S.auswahl); if (!f) return;
    var els = $$('#seiten [data-block="' + S.auswahl + '"]');
    els.forEach(function (e) { e.classList.add(f.zeile ? "gewaehlt" : "gewaehlt-kind"); });
    var erste = els[0]; if (!erste) return;
    var leiste = el("div", { class: "blockleiste" });
    leiste.appendChild(el("span", { class: "typ", text: T[f.block.typ].name }));
    if (f.zeile) leiste.appendChild(el("button", { class: "zieh", title: "Ziehen zum Verschieben", text: "⠿", onpointerdown: ziehStart }));
    [["↑", "Nach oben (Alt+↑)", function () { bewegen(-1); }], ["↓", "Nach unten (Alt+↓)", function () { bewegen(1); }]].concat(f.zeile ? [
      ["←", "Eine Spalte nach links", function () { seitwaerts(-1); }], ["→", "Eine Spalte nach rechts", function () { seitwaerts(1); }]] : []).concat([
      ["✎", "Text bearbeiten (Doppelklick)", function () { oeffneEditor(S.auswahl); }],
      ["⧉", "Duplizieren (Strg+D)", duplizieren], ["🗑", "Löschen (Entf)", loeschen]]).forEach(function (k) {
      leiste.appendChild(el("button", { title: k[1], text: k[0], onclick: function (ev) { ev.stopPropagation(); k[2](); } }));
    });
    leiste.addEventListener("dblclick", function (ev) { ev.stopPropagation(); });
    if (getComputedStyle(erste).position === "static") erste.style.position = "relative";
    erste.appendChild(leiste);
    if (f.zeile) {
      ["l", "r"].forEach(function (s) { var g = el("div", { class: "griff " + s, title: "Breite ändern" }); g.addEventListener("pointerdown", function (ev) { griffStart(ev, s); }); erste.appendChild(g); });
    }
  }
  $("#seiten").addEventListener("click", function (ev) {
    if (S.blauAnsicht) { S.blauAnsicht = false; satz(); }
    if (S.nachZug && Date.now() - S.nachZug < 400) return;
    if (ev.target.closest(".inline-editor, .blockleiste, .griff")) return;
    var b = ev.target.closest("[data-block]");
    waehle(b ? b.getAttribute("data-block") : null);
  });
  $("#seiten").addEventListener("dblclick", function (ev) {
    if (ev.target.closest(".inline-editor, .blockleiste")) return;
    var b = ev.target.closest("[data-block]"); if (!b) return;
    var fb = MO.finde(S.doc, b.getAttribute("data-block")), mb = fb && fb.block.typ === "bild" && S.doc.medien[fb.block.medium];
    if (mb && TS.bilder.istSvg(mb) && TS.bilder.istSkizze(TS.bilder.svgText(mb)) && ev.target.closest("img")) { waehle(fb.block.id); skizzeOeffnen(fb.block); return; }
    var feldEl = ev.target.closest("[data-feld]");
    if (feldEl && !b.contains(feldEl)) feldEl = null;
    waehle(b.getAttribute("data-block"));
    oeffneEditor(b.getAttribute("data-block"), feldEl ? feldEl.getAttribute("data-feld") : null, feldEl);
  });
  $("#vorschau").addEventListener("click", function (ev) { if (ev.target === $("#vorschau") || ev.target === $("#seiten")) waehle(null); });
  // ---------------------------------------------------------------- Belegung und Bewegen
  function belegt(zeile, ohne) {
    var b = [false, false, false, false, false, false, false, false, false];
    zeile.bloecke.forEach(function (x) { if (x.id === ohne) return; for (var i = x.spalte; i < x.spalte + x.breite; i++) b[i] = true; });
    return b;
  }
  function sortiere(z) { z.bloecke.sort(function (a, b) { return a.spalte - b.spalte; }); }
  function bewegen(d) {
    var f = MO.finde(S.doc, S.auswahl); if (!f) return;
    aendern(function () {
      if (!f.zeile) {
        var j = f.index + d; if (j < 0 || j >= f.liste.length) return;
        var t = f.liste[j]; f.liste[j] = f.block; f.liste[f.index] = t; return;
      }
      var zi = MO.zeileVon(S.doc, f.zeile.id);
      if (f.zeile.bloecke.length === 1) {
        var j2 = zi + d; if (j2 < 0 || j2 >= S.doc.zeilen.length) return;
        var t2 = S.doc.zeilen[j2]; S.doc.zeilen[j2] = f.zeile; S.doc.zeilen[zi] = t2;
      } else {
        f.zeile.bloecke.splice(f.index, 1);
        S.doc.zeilen.splice(d < 0 ? zi : zi + 1, 0, MO.neueZeile([f.block]));
      }
    });
  }
  function seitwaerts(d) {
    var f = MO.finde(S.doc, S.auswahl); if (!f || !f.zeile) return;
    var b = f.block, bel = belegt(f.zeile, b.id), neu = b.spalte + d;
    if (neu < 1 || neu + b.breite - 1 > 8) return;
    for (var i = neu; i < neu + b.breite; i++) if (bel[i]) return meldung("Dort ist kein Platz.");
    aendern(function () { b.spalte = neu; sortiere(f.zeile); });
  }
  function duplizieren() {
    var f = MO.finde(S.doc, S.auswahl); if (!f) return;
    var k = MO.neueIds(MO.kopie(f.block));
    if (f.block.gehoertzu && !k.gehoertzu) meldung("Die Kopie ist mit keiner Aufgabe verknüpft.");
    aendern(function () {
      if (f.zeile) { k.spalte = 1; k.breite = f.block.breite; S.doc.zeilen.splice(MO.zeileVon(S.doc, f.zeile.id) + 1, 0, MO.neueZeile([k])); }
      else f.liste.splice(f.index + 1, 0, k);
      S.auswahl = k.id;
    });
    panel();
  }
  function loeschen() {
    var f = MO.finde(S.doc, S.auswahl); if (!f) return;
    aendern(function () {
      f.liste.splice(f.index, 1);
      if (f.zeile && !f.zeile.bloecke.length) S.doc.zeilen.splice(MO.zeileVon(S.doc, f.zeile.id), 1);
      VK.bereinigen(S.doc);
      S.auswahl = null;
    });
    panel(); palette();
  }
  // In vorherige / naechste Zeile setzen
  function inZeile(d) {
    var f = MO.finde(S.doc, S.auswahl); if (!f || !f.zeile) return;
    var zi = MO.zeileVon(S.doc, f.zeile.id), ziel = S.doc.zeilen[zi + d]; if (!ziel) return;
    var bel = belegt(ziel), best = null;
    for (var s = 1; s <= 8; s++) { if (bel[s]) continue; var l = 0; while (s + l <= 8 && !bel[s + l]) l++; if (!best || l > best.l) best = { s: s, l: l }; }
    if (!best) return meldung("In dieser Zeile ist keine Spalte frei.");
    aendern(function () {
      f.zeile.bloecke.splice(f.index, 1);
      if (!f.zeile.bloecke.length) S.doc.zeilen.splice(zi, 1);
      f.block.spalte = best.s; f.block.breite = Math.min(f.block.breite, best.l);
      ziel.bloecke.push(f.block); sortiere(ziel);
    });
  }
  function eigeneZeile() {
    var f = MO.finde(S.doc, S.auswahl); if (!f || !f.zeile || f.zeile.bloecke.length < 2) return;
    aendern(function () { f.zeile.bloecke.splice(f.index, 1); f.block.spalte = 1; f.block.breite = 8; S.doc.zeilen.splice(MO.zeileVon(S.doc, f.zeile.id) + 1, 0, MO.neueZeile([f.block])); });
  }
  // ---------------------------------------------------------------- Breitengriffe
  function raster(zeileEl) {
    var r = el("div", { class: "spalten-raster" }); for (var i = 0; i < 8; i++) r.appendChild(el("div")); zeileEl.appendChild(r);
    return $$("div", r).map(function (d) { var rc = d.getBoundingClientRect(); return { l: rc.left, r: rc.right }; });
  }
  function griffStart(ev, seite) {
    ev.preventDefault(); ev.stopPropagation();
    var f = MO.finde(S.doc, S.auswahl); if (!f || !f.zeile) return;
    var zelle = ev.target.closest(".ts-zelle"), zeileEl = zelle.closest(".ts-zeile"), spalten = raster(zeileEl), bel = belegt(f.zeile, f.block.id);
    var a = f.block.spalte, e = f.block.spalte + f.block.breite - 1;
    function zug(m) {
      var x = m.clientX, k, d, best = 1, bd = 1e9;
      for (k = 1; k <= 8; k++) { d = Math.abs((seite === "l" ? spalten[k - 1].l : spalten[k - 1].r) - x); if (d < bd) { bd = d; best = k; } }
      if (seite === "l") { var na = Math.min(best, f.block.spalte + f.block.breite - 1); while (na < f.block.spalte && bel[na]) na++; for (var i = na; i < f.block.spalte; i++) if (bel[i]) na = i + 1; a = na; }
      else { var ne = Math.max(best, f.block.spalte); for (var j = f.block.spalte + f.block.breite; j <= ne; j++) if (bel[j]) { ne = j - 1; break; } e = ne; }
      zelle.style.gridColumn = a + " / span " + (e - a + 1);
    }
    function ende() {
      document.removeEventListener("pointermove", zug); document.removeEventListener("pointerup", ende); S.nachZug = Date.now();
      var r = $(".spalten-raster", zeileEl); if (r) r.remove();
      if (a !== f.block.spalte || e - a + 1 !== f.block.breite) aendern(function () { f.block.spalte = a; f.block.breite = e - a + 1; sortiere(f.zeile); });
      panel();
    }
    document.addEventListener("pointermove", zug); document.addEventListener("pointerup", ende);
  }
  // ---------------------------------------------------------------- Ziehen (Verschieben)
  // Ablageziel unter dem Mauszeiger: zwischen Zeilen (vor/nach) oder in freie Spalten einer Zeile
  function ablageZiel(m, breite, ohneId, marke) {
    marke.style.display = "none";
    var unter = document.elementFromPoint(m.clientX, m.clientY), ze = unter && unter.closest("#seiten .ts-zeile");
    if (!ze) return null;
    var rc = ze.getBoundingClientRect(), rel = (m.clientY - rc.top) / rc.height;
    var zeile = S.doc.zeilen[MO.zeileVon(S.doc, ze.getAttribute("data-zeile"))]; if (!zeile) return null;
    var art = rel < 0.25 ? "vor" : rel > 0.75 ? "nach" : "in";
    if (art === "in") {
      var bel = belegt(zeile, ohneId), sp = Math.max(1, Math.min(8, Math.floor((m.clientX - rc.left) / (rc.width / 8)) + 1));
      if (bel[sp]) art = rel < 0.5 ? "vor" : "nach";
      else {
        var s0 = sp; while (s0 > 1 && !bel[s0 - 1] && s0 > sp - breite + 1) s0--;
        var l = 0; while (s0 + l <= 8 && !bel[s0 + l] && l < breite) l++;
        var sw = rc.width / 8;
        marke.className = "ablage-marke";
        Object.assign(marke.style, { display: "block", left: rc.left + (s0 - 1) * sw + "px", top: rc.top + "px", width: l * sw + "px", height: rc.height + "px" });
        return { art: "in", zeile: zeile, spalte: s0, breite: l };
      }
    }
    marke.className = "ablage-marke linie";
    Object.assign(marke.style, { display: "block", left: rc.left + "px", width: rc.width + "px", height: "0", top: (art === "vor" ? rc.top - 2 : rc.bottom + 2) + "px" });
    return { art: art, zeile: zeile };
  }
  // Block an ein Ablageziel setzen (Block ist bereits aus seiner alten Zeile entfernt)
  function ablegen(block, ziel) {
    if (ziel.art === "in") { block.spalte = ziel.spalte; block.breite = ziel.breite; ziel.zeile.bloecke.push(block); sortiere(ziel.zeile); return; }
    var zi = MO.zeileVon(S.doc, ziel.zeile.id); if (zi < 0) zi = S.doc.zeilen.length - 1;
    S.doc.zeilen.splice(ziel.art === "vor" ? zi : zi + 1, 0, MO.neueZeile([block]));
  }
  function ziehStart(ev) {
    ev.preventDefault(); ev.stopPropagation();
    var f = MO.finde(S.doc, S.auswahl); if (!f || !f.zeile) return;
    var marke = el("div", { class: "ablage-marke" }); document.body.appendChild(marke); marke.style.display = "none";
    var ziel = null;
    function zug(m) { ziel = ablageZiel(m, f.block.breite, f.block.id, marke); }
    function ende() {
      document.removeEventListener("pointermove", zug); document.removeEventListener("pointerup", ende); marke.remove(); S.nachZug = Date.now();
      if (!ziel) return;
      if (ziel.art !== "in" && ziel.zeile === f.zeile && f.zeile.bloecke.length === 1) return;
      aendern(function () {
        f.zeile.bloecke.splice(f.zeile.bloecke.indexOf(f.block), 1);
        var leer = !f.zeile.bloecke.length;
        if (leer && ziel.zeile !== f.zeile) S.doc.zeilen.splice(MO.zeileVon(S.doc, f.zeile.id), 1);
        ablegen(f.block, ziel);
      });
    }
    document.addEventListener("pointermove", zug); document.addEventListener("pointerup", ende);
  }
  // ---------------------------------------------------------------- Inline-Editor
  var ED = null;
  function hauptfeld(typ) {
    if (typ === "code") return null;
    var fs = T[typ].f || [], f = fs.filter(function (x) { return x.t === "markup"; })[0] || fs.filter(function (x) { return x.t === "text"; })[0];
    return f ? f.k : null;
  }
  function feldTyp(typ, pfad) {
    if (/^teile\.\d+\.text$/.test(pfad) || pfad === "erwartung.text") return "markup";
    var f = (T[typ].f || []).filter(function (x) { return x.k === pfad; })[0];
    return f ? f.t : "markup";
  }
  function oeffneEditor(id, feld, anker) {
    schliesseEditor(true);
    var f = MO.finde(S.doc, id); if (!f) return;
    var typ = f.block.typ;
    feld = feld || hauptfeld(typ);
    if (!feld) { var p = $("#panel textarea, #panel input[type=text]"); if (p) p.focus(); return meldung("Diesen Baustein bearbeitest du im Seitenpanel rechts."); }
    var art = feldTyp(typ, feld);
    if (art !== "markup" && art !== "text") { var q = $('#panel [data-pfad="' + feld + '"]'); if (q) q.focus(); return; }
    anker = anker || $('#seiten [data-block="' + id + '"]');
    if (!anker) return;
    var seite = anker.closest(".seite"), sr = seite.getBoundingClientRect(), ar = anker.getBoundingClientRect(), z = S.zoom;
    var box = el("div", { class: "inline-editor" });
    box.style.left = (ar.left - sr.left) / z - 4 + "px"; box.style.top = (ar.top - sr.top) / z - 4 + "px";
    box.style.width = Math.max(ar.width / z + 8, 180) + "px";
    var text = el("div", { class: "ie-text", contenteditable: "true", spellcheck: "true", lang: "de" });
    text.innerHTML = M.zuEditorHtml(MO.holen(f.block, feld) || "");
    text.style.minHeight = Math.min(ar.height / z, 400) + "px";
    var wz = el("div", { class: "ie-werkzeuge" });
    function knopf(t, titel, fn) { var b = el("button", { title: titel, html: t }); b.addEventListener("mousedown", function (e) { e.preventDefault(); fn(); }); wz.appendChild(b); }
    knopf("<b>F</b>", "Fett (Strg+B)", function () { document.execCommand("bold"); });
    knopf("<i>K</i>", "Kursiv (Strg+I)", function () { document.execCommand("italic"); });
    knopf("[ ]", "Lücke aus Markierung", function () { chip("luecke"); });
    knopf("°Anm", "Anmerkung (Lemma | Erklärung)", function () { chip("anm"); });
    knopf("∑", "Formel (LaTeX)", function () { chip("mathe"); });
    knopf("&lt;/&gt;", "Code", function () { var s = window.getSelection(); if (!s.rangeCount || s.isCollapsed) return; var r = s.getRangeAt(0), c = document.createElement("code"); c.appendChild(r.extractContents()); r.insertNode(c); });
    knopf("✓ Fertig", "Übernehmen (Strg+Enter)", function () { schliesseEditor(true); });
    knopf("✕", "Verwerfen (Esc)", function () { schliesseEditor(false); });
    box.appendChild(wz); box.appendChild(text); seite.appendChild(box);
    ED = { box: box, text: text, id: id, feld: feld, art: art };
    text.focus();
    var r0 = document.createRange(); r0.selectNodeContents(text); r0.collapse(false); var s0 = window.getSelection(); s0.removeAllRanges(); s0.addRange(r0);
    text.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); schliesseEditor(false); }
      else if (e.key === "Enter" && (e.ctrlKey || e.metaKey || art === "text")) { e.preventDefault(); schliesseEditor(true); }
      e.stopPropagation();
    });
    text.addEventListener("paste", function (e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData("text/plain"); document.execCommand("insertText", false, t); });
    text.addEventListener("click", function (e) {
      var c = e.target.closest(".ed-mathe, .ed-luecke, .ed-anm"); if (!c) return;
      if (c.classList.contains("ed-mathe")) { var t = prompt("Formel (LaTeX):", c.getAttribute("data-tex")); if (t === null) return; if (!t.trim()) return c.remove(); c.setAttribute("data-tex", t); c.innerHTML = M.mathe(t); }
      if (c.classList.contains("ed-luecke")) { var w = prompt("Lösungswort der Lücke (leer = Lücke entfernen):", c.getAttribute("data-wort")); if (w === null) return; if (!w.trim()) { c.replaceWith(document.createTextNode(c.getAttribute("data-wort"))); return; } c.setAttribute("data-wort", w); c.textContent = w; }
      if (c.classList.contains("ed-anm")) { var l = prompt("Lemma:", c.getAttribute("data-lemma")); if (l === null) return; var x = prompt("Erklärung (leer = Anmerkung entfernen):", c.getAttribute("data-text")); if (x === null) return; if (!x.trim()) return c.remove(); c.setAttribute("data-lemma", l); c.setAttribute("data-text", x); c.textContent = l || "Anm."; }
    });
  }
  function chip(art) {
    if (!ED) return;
    var s = window.getSelection(); if (!s.rangeCount) return;
    var r = s.getRangeAt(0); if (!ED.text.contains(r.commonAncestorContainer)) { r = document.createRange(); r.selectNodeContents(ED.text); r.collapse(false); }
    var markiert = r.toString(), c;
    if (art === "luecke") {
      var w = markiert || prompt("Lösungswort der Lücke:"); if (!w) return;
      c = el("span", { class: "ed-luecke", contenteditable: "false", "data-wort": w, text: w }); r.deleteContents();
    } else if (art === "anm") {
      var l = prompt("Lemma (Grundform, darf leer sein):", markiert); if (l === null) return;
      var x = prompt("Erklärung:"); if (!x) return;
      c = el("span", { class: "ed-anm", contenteditable: "false", "data-lemma": l, "data-text": x, text: l || "Anm." }); r.collapse(false);
    } else {
      var t = prompt("Formel (LaTeX), z. B. \\frac{1}{2}x^2:", markiert); if (!t) return;
      c = el("span", { class: "ed-mathe", contenteditable: "false", "data-tex": t, html: M.mathe(t) }); r.deleteContents();
    }
    r.insertNode(c);
    var nach = document.createTextNode("\u00a0"); c.after(nach);
    var r2 = document.createRange(); r2.setStartAfter(nach); r2.collapse(true); s.removeAllRanges(); s.addRange(r2);
  }
  function schliesseEditor(uebernehmen) {
    if (!ED) return;
    var e = ED; ED = null;
    if (uebernehmen) {
      var wert = M.ausEditorHtml(e.text);
      if (e.art === "text") wert = wert.replace(/\s*\n+\s*/g, " ");
      var f = MO.finde(S.doc, e.id);
      if (f && wert !== (MO.holen(f.block, e.feld) || "")) aendern(function () { MO.setzen(f.block, e.feld, wert); });
      panel();
    }
    e.box.remove();
  }
  document.addEventListener("mousedown", function (ev) { if (ED && !ev.target.closest(".inline-editor")) schliesseEditor(true); }, true);
  // ---------------------------------------------------------------- Palette
  var NICHT_IN_AUFGABE = { aufgabe: 1, kopf: 1, deckblatt: 1, neueseite: 1, erwartungshorizont: 1, punktefeld: 1, notenspiegel: 1, bildnachweise: 1 };
  function aufgabeKontext() {
    if (!S.auswahl) return null;
    var f = MO.finde(S.doc, S.auswahl); if (!f) return null;
    if (f.block.typ === "aufgabe") return { aufgabe: f.block, kind: null };
    if (f.eltern) return { aufgabe: f.eltern, kind: f };
    return null;
  }
  var SY = TS.symbole;
  function merk(k, d) { try { var v = JSON.parse(localStorage.getItem("terbiblatt-" + k)); return v == null ? d : v; } catch (e) { return d; } }
  function merke(k, v) { try { localStorage.setItem("terbiblatt-" + k, JSON.stringify(v)); } catch (e) { } }
  S.zuletzt = merk("zuletzt", ["aufgabe", "text", "linien", "quelle"]);
  S.gruppenAuf = merk("gruppen", { 1: true });
  S.palSuche = "";
  function kachel(typ) {
    var k = el("button", { class: "kachel", title: T[typ].name + " – " + (MO.INFO[typ] || ""), "data-typ": typ, html: SY.svg(typ, 20) + "<span>" + M.esc(T[typ].name) + "</span>" });
    k.addEventListener("pointerdown", function (ev) { kachelZug(ev, typ); });
    return k;
  }
  function palette() {
    var p = $("#palette"); p.innerHTML = "";
    if ($("#arbeitsflaeche").classList.contains("palette-zu")) {
      p.appendChild(el("button", { class: "rail-knopf", title: "Palette ausklappen", html: SY.svg("rechts", 18), onclick: function () { paletteZu(false); } }));
      MO.GRUPPEN.forEach(function (g, gi) {
        p.appendChild(el("button", { class: "rail-knopf", title: g, html: SY.svg("g" + gi, 20), onclick: function () { S.gruppenAuf[gi] = true; merke("gruppen", S.gruppenAuf); paletteZu(false); } }));
      });
      return;
    }
    var kopf = el("div", { class: "pal-kopf" });
    var such = el("label", { class: "pal-suche", html: SY.svg("suche", 16) });
    var inp = el("input", { type: "search", placeholder: "Baustein suchen …", value: S.palSuche, "aria-label": "Baustein suchen" });
    inp.addEventListener("input", function () { S.palSuche = inp.value; paletteListe(); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var erste = $("#pal-liste .kachel"); if (erste) { einfuegen(erste.getAttribute("data-typ")); inp.value = S.palSuche = ""; paletteListe(); } }
      if (e.key === "Escape") { inp.value = S.palSuche = ""; paletteListe(); inp.blur(); }
      e.stopPropagation();
    });
    such.appendChild(inp); kopf.appendChild(such);
    kopf.appendChild(el("button", { class: "pal-zu", title: "Palette einklappen", html: SY.svg("links", 16), onclick: function () { paletteZu(true); } }));
    p.appendChild(kopf);
    var k = aufgabeKontext();
    if (k) {
      var sel = el("select", { title: "Wohin wird eingefügt?" });
      sel.appendChild(el("option", { value: "zeile", text: "neue Zeile nach der Aufgabe" }));
      sel.appendChild(el("option", { value: "aufgabe", text: "in die Aufgabe" }));
      (k.aufgabe.teile || []).forEach(function (t, i) { sel.appendChild(el("option", { value: "teil:" + i, text: "in Teilaufgabe " + String.fromCharCode(97 + i) + ")" })); });
      if (k.kind) S.palZiel = k.kind.teil ? "teil:" + k.aufgabe.teile.indexOf(k.kind.teil) : "aufgabe";
      else if (!/^(zeile|aufgabe|teil:\d+)$/.test(S.palZiel)) S.palZiel = "aufgabe";
      sel.value = S.palZiel; if (sel.value !== S.palZiel) { sel.value = "aufgabe"; S.palZiel = "aufgabe"; }
      sel.addEventListener("change", function () { S.palZiel = sel.value; });
      p.appendChild(el("div", { class: "pal-ziel" }, [el("span", { text: "Einfügen " }), sel]));
    } else { S.palZiel = "zeile"; p.appendChild(el("div", { class: "pal-ziel", text: S.auswahl ? "Einfügen hinter dem ausgewählten Block – oder auf die Seite ziehen" : "Einfügen am Ende – oder auf die Seite ziehen" })); }
    p.appendChild(el("div", { id: "pal-liste" }));
    paletteListe();
  }
  function paletteListe() {
    var l = $("#pal-liste"); if (!l) return; l.innerHTML = "";
    var q = S.palSuche.trim().toLowerCase();
    var ei = q && TS.eastereggs && TS.eastereggs.suche(q);
    if (ei) {
      if (ei.kachel) {
        var g0 = el("div", { class: "kacheln" });
        g0.appendChild(el("button", { class: "kachel ee-kachel", title: ei.kachel + " – " + ei.info, html: '<svg class="sym" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4"/></svg><span>' + M.esc(ei.kachel) + '</span><small>' + M.esc(ei.info) + "</small>", onclick: function () { meldung(ei.meldung); } }));
        l.appendChild(g0);
      } else l.appendChild(el("div", { class: "ee-antwort", text: ei.text }));
      return;
    }
    if (q) {
      var treffer = Object.keys(T).filter(function (t) { return (T[t].name + " " + (MO.INFO[t] || "") + " " + t).toLowerCase().indexOf(q) >= 0; });
      var g = el("div", { class: "kacheln" }); treffer.forEach(function (t) { g.appendChild(kachel(t)); }); l.appendChild(g);
      if (!treffer.length) l.appendChild(el("div", { class: "hinweistext", text: "Kein Baustein gefunden." }));
      return;
    }
    l.appendChild(el("div", { class: "pal-zwischen", text: "Zuletzt genutzt" }));
    var z = el("div", { class: "kacheln" }); S.zuletzt.filter(function (t) { return T[t]; }).slice(0, 4).forEach(function (t) { z.appendChild(kachel(t)); }); l.appendChild(z);
    MO.GRUPPEN.forEach(function (g, gi) {
      var typen = Object.keys(T).filter(function (t) { return T[t].gruppe === gi; }), auf = !!S.gruppenAuf[gi];
      var h = el("button", { class: "pal-gruppe" + (auf ? " auf" : ""), "aria-expanded": auf ? "true" : "false",
        html: SY.svg(auf ? "auf" : "zu", 14) + '<span class="gn">' + M.esc(g) + '</span><span class="zahl">' + typen.length + "</span>",
        onclick: function () { S.gruppenAuf[gi] = !auf; merke("gruppen", S.gruppenAuf); paletteListe(); } });
      l.appendChild(h);
      if (auf) { var box = el("div", { class: "kacheln" }); typen.forEach(function (t) { box.appendChild(kachel(t)); }); l.appendChild(box); }
    });
  }
  function paletteZu(zu) { $("#arbeitsflaeche").classList.toggle("palette-zu", zu); merke("palettezu", zu); palette(); }
  // Kachel anklicken = einfuegen; ziehen = an die Stelle auf der Seite setzen
  function kachelZug(ev, typ) {
    if (ev.button !== 0) return;
    ev.preventDefault();
    var x0 = ev.clientX, y0 = ev.clientY, gezogen = false, ziel = null, marke = null, geist = null;
    var breite = T[typ].standardBreite || 8;
    function zug(m) {
      if (!gezogen && Math.abs(m.clientX - x0) + Math.abs(m.clientY - y0) < 6) return;
      if (!gezogen) {
        gezogen = true;
        marke = el("div", { class: "ablage-marke" }); document.body.appendChild(marke);
        geist = el("div", { class: "zieh-geist", html: SY.svg(typ, 18) + "<span>" + M.esc(T[typ].name) + "</span>" }); document.body.appendChild(geist);
      }
      geist.style.left = m.clientX + 12 + "px"; geist.style.top = m.clientY + 10 + "px";
      ziel = ablageZiel(m, breite, null, marke);
    }
    function ende() {
      document.removeEventListener("pointermove", zug); document.removeEventListener("pointerup", ende);
      if (marke) marke.remove(); if (geist) geist.remove();
      if (!gezogen) return einfuegen(typ);
      S.nachZug = Date.now();
      if (!ziel) return;
      var b = MO.neuerBlock(typ);
      if (ziel.art === "in") ziel.breite = Math.min(ziel.breite, breite);
      aendern(function () { ablegen(b, ziel); S.auswahl = b.id; });
      zuletztMerken(typ); panel(); palette();
      if (typ === "skizze") skizzeOeffnen(b);
    }
    document.addEventListener("pointermove", zug); document.addEventListener("pointerup", ende);
  }
  function zuletztMerken(typ) { S.zuletzt = [typ].concat(S.zuletzt.filter(function (t) { return t !== typ; })).slice(0, 4); merke("zuletzt", S.zuletzt); }
  function einfuegen(typ) {
    var k = aufgabeKontext(), b = MO.neuerBlock(typ);
    zuletztMerken(typ);
    if (k && S.palZiel !== "zeile") {
      if (NICHT_IN_AUFGABE[typ]) return meldung(T[typ].name + " kann nicht in einer Aufgabe stehen.");
      aendern(function () {
        var liste = S.palZiel === "aufgabe" ? (k.aufgabe.inhalt = k.aufgabe.inhalt || []) : (function () { var t = k.aufgabe.teile[+S.palZiel.split(":")[1]]; return (t.inhalt = t.inhalt || []); })();
        if (k.kind && k.kind.liste === liste) liste.splice(k.kind.index + 1, 0, b); else liste.push(b);
        S.auswahl = b.id;
      });
    } else {
      aendern(function () {
        var zi = S.doc.zeilen.length;
        if (S.auswahl) {
          var f = MO.finde(S.doc, S.auswahl), z = f && (f.zeile || (f.eltern && MO.finde(S.doc, f.eltern.id) && MO.finde(S.doc, topId(f.eltern.id)).zeile));
          if (z) zi = MO.zeileVon(S.doc, z.id) + 1;
        }
        S.doc.zeilen.splice(zi, 0, MO.neueZeile([b]));
        S.auswahl = b.id;
      });
    }
    panel(); palette();
    setTimeout(function () { var e = $('#seiten [data-block="' + b.id + '"]'); if (e) e.scrollIntoView({ block: "nearest" }); }, 30);
    if (typ === "skizze") skizzeOeffnen(b);
  }
  function topId(id) { var f = MO.finde(S.doc, id); while (f && !f.zeile && f.eltern) f = MO.finde(S.doc, f.eltern.id); return f ? f.block.id : id; }
  // ---------------------------------------------------------------- Seitenpanel
  function feldEl(objekt, def, schluessel, beiAenderung) {
    var wert = MO.holen(objekt, def.k), id = "f" + Math.random().toString(36).slice(2, 8);
    var box = el("div", { class: "feld" + (def.t === "bool" ? " check" : "") });
    function setze(v) { aendern(function () { MO.setzen(objekt, def.k, v); if (beiAenderung) beiAenderung(); }, schluessel + def.k); }
    if (def.t === "bool") {
      var cb = el("input", { type: "checkbox", id: id, "data-pfad": def.k }); cb.checked = !!wert;
      cb.addEventListener("change", function () { setze(cb.checked); });
      box.appendChild(el("label", { for: id }, [cb, def.l])); return box;
    }
    box.appendChild(el("label", { for: id, text: def.l }));
    var inp;
    if (def.t === "wahl") {
      inp = el("select", { id: id, "data-pfad": def.k });
      def.w.forEach(function (o) { inp.appendChild(el("option", { value: o[0], text: o[1] })); });
      inp.value = String(wert); inp.addEventListener("change", function () { setze(/^\d+$/.test(inp.value) && typeof wert === "number" ? +inp.value : inp.value); });
    } else if (def.t === "markup" || def.t === "code" || def.t === "zeilen") {
      inp = el("textarea", { id: id, "data-pfad": def.k, class: def.t === "code" ? "code" : "", spellcheck: def.t === "code" ? "false" : "true" });
      inp.value = def.t === "zeilen" ? MO.ZEILEN[def.z].aus(wert) : (wert || "");
      inp.addEventListener("input", function () { setze(def.t === "zeilen" ? MO.ZEILEN[def.z].ein(inp.value) : inp.value); });
      if (def.t === "code") inp.addEventListener("keydown", codeTasten);
    } else if (def.t === "bild") {
      var m = S.doc.medien[wert], BI = TS.bilder, sk = m && BI.istSvg(m) && BI.istSkizze(BI.svgText(m));
      inp = el("div", { class: "bild-feld" });
      inp.appendChild(el("div", { class: "zeile-knoepfe" }, [
        el("button", { text: m ? "Anderes Bild …" : "Bild wählen …", onclick: function () { bildWaehlen(objekt); } }),
        el("button", { text: sk ? "✎ Skizze bearbeiten …" : "✎ Skizze zeichnen …", title: sk ? "Skizze weiterbearbeiten (auch Doppelklick auf die Skizze)" : (m ? "ersetzt das Bild durch eine neue Skizze" : "neue Skizze zeichnen"), onclick: function () {
          if (m && !sk && !confirm("Das Bild durch eine neue Skizze ersetzen?")) return; skizzeOeffnen(objekt, m && !sk); } })]));
      if (m) {
        inp.appendChild(el("div", { class: "hinweistext", text: (sk ? "Skizze" : m.name) + " · " + BI.groesseText(BI.bytes(m)) + (BI.istSvg(m) ? "" : " · Stufe: " + (m.stufe || "original")) + (m.ursprung && m.ursprung > BI.bytes(m) ? " (Original " + BI.groesseText(m.ursprung) + ")" : "") }));
        var zk = el("div", { class: "zeile-knoepfe" }, [el("button", { text: "✂ Zuschneiden …", onclick: function () {
          BI.zuschneiden(m, objekt.zuschnitt, function (z) { aendern(function () { objekt.zuschnitt = z; }); panel(); }); } })]);
        if (BI.gueltig(objekt.zuschnitt)) zk.appendChild(el("button", { text: "Zuschnitt entfernen", onclick: function () { aendern(function () { objekt.zuschnitt = null; }); panel(); } }));
        inp.appendChild(zk);
        if (!BI.istSvg(m)) {
          var r = (BI.STUFEN[m.stufe] || BI.STUFEN.original).rang, ziele = BI.STUFEN_WAHL.filter(function (w) { return BI.STUFEN[w[0]].rang < r; });
          if (ziele.length) {
            var vs = el("select", { title: "Bild auf eine niedrigere Stufe bringen (Dateigröße)" });
            ziele.forEach(function (w) { vs.appendChild(el("option", { value: w[0], text: w[1] })); });
            inp.appendChild(el("div", { class: "zeile-knoepfe" }, [vs, el("button", { text: "Verkleinern", title: "nicht umkehrbar – für das Original das Bild neu einfügen" + (BI.gueltig(objekt.zuschnitt) ? "; der Zuschnitt wird eingerechnet" : ""), onclick: function () { verkleinern(objekt, vs.value); } })]));
          }
        }
      }
    } else {
      inp = el("input", { type: def.t === "zahl" ? "number" : "text", id: id, "data-pfad": def.k, step: "any" });
      inp.value = wert == null ? "" : wert;
      inp.addEventListener("input", function () { setze(def.t === "zahl" ? (inp.value === "" ? "" : +inp.value) : inp.value); });
    }
    box.appendChild(inp); return box;
  }
  // Code-Feld: Tab rueckt ein, Umschalt+Tab rueckt aus, Enter uebernimmt die Einrueckung der Zeile
  // (nach { oder : eine Stufe mehr)
  function codeTasten(e) {
    var t = e.target, pos = t.selectionStart, anfang = t.value.lastIndexOf("\n", pos - 1) + 1;
    if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); document.execCommand("insertText", false, "    "); }
    else if (e.key === "Tab" && e.shiftKey) {
      e.preventDefault();
      var weg = /^ {1,4}|^\t/.exec(t.value.slice(anfang));
      if (weg) { t.setSelectionRange(anfang, anfang + weg[0].length); document.execCommand("delete"); t.setSelectionRange(Math.max(anfang, pos - weg[0].length), Math.max(anfang, pos - weg[0].length)); }
    } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      var vor = t.value.slice(anfang, pos), einzug = /^[ \t]*/.exec(vor)[0];
      if (/[{:]\s*$/.test(vor)) einzug += "    ";
      document.execCommand("insertText", false, "\n" + einzug);
    }
  }
  function bildWaehlen(block) {
    var w = $("#bildwahl"); w.value = "";
    w.onchange = function () {
      var datei = w.files[0]; if (!datei) return;
      var stufe = S.doc.einstellungen.bildqualitaet || "normal";
      meldung("Bild wird eingefügt …");
      TS.bilder.ausDatei(datei, stufe).then(function (m) {
        var mid = MO.neueId("m");
        aendern(function () { S.doc.medien[mid] = m; block.medium = mid; block.zuschnitt = null; aufraeumenMedien(); });
        panel();
        meldung("Bild eingefügt: " + TS.bilder.groesseText(TS.bilder.bytes(m)) + (m.ursprung && m.ursprung > TS.bilder.bytes(m) ? " (vorher " + TS.bilder.groesseText(m.ursprung) + ")" : "") + ".");
      }, function (e) { meldung("Bild konnte nicht gelesen werden: " + e.message); });
    };
    w.click();
  }
  // Medium nur fuer diesen Block (falls ein duplizierter Block dasselbe Bild nutzt)
  function eigenesMedium(block) {
    var n = 0; MO.jedeListe(S.doc, function (b) { if (b.typ === "bild" && b.medium === block.medium) n++; });
    return n <= 1;
  }
  function bildSetzen(block, m, zuschnitt) {
    aendern(function () {
      var mid = eigenesMedium(block) && block.medium ? block.medium : MO.neueId("m");
      S.doc.medien[mid] = m; block.medium = mid; block.zuschnitt = zuschnitt || null; aufraeumenMedien();
    });
    panel();
  }
  function skizzeOeffnen(block, neu) {
    var m = !neu && S.doc.medien[block.medium], alt = m && TS.bilder.istSvg(m) ? TS.bilder.svgText(m) : "";
    if (alt && !TS.bilder.istSkizze(alt)) return meldung("Dieses SVG ist keine Skizze aus TERBiBLATT und kann nicht bearbeitet werden.");
    TS.bilder.skizze(alt, function (svg) {
      if (!svg) { if (!alt) meldung("Leere Skizze – nichts eingefügt."); return; }
      bildSetzen(block, TS.bilder.svgMedium(svg), null);
    });
  }
  function verkleinern(block, stufe) {
    var m = S.doc.medien[block.medium]; if (!m) return;
    var z = TS.bilder.gueltig(block.zuschnitt) ? block.zuschnitt : null;
    meldung("Bild wird verkleinert …");
    TS.bilder.komprimieren(m, stufe, z).then(function (neu) {
      bildSetzen(block, neu, null);
      meldung("Bild jetzt " + TS.bilder.groesseText(TS.bilder.bytes(neu)) + (z ? " – der Zuschnitt ist eingerechnet." : "."));
    }, function (e) { meldung("Verkleinern fehlgeschlagen: " + e.message); });
  }
  function alleVerkleinern(stufe) {
    var r = TS.bilder.STUFEN[stufe].rang, auftraege = [];
    MO.jedeListe(S.doc, function (b) {
      var m = b.typ === "bild" && S.doc.medien[b.medium];
      if (!m || TS.bilder.istSvg(m) || (TS.bilder.STUFEN[m.stufe] && TS.bilder.STUFEN[m.stufe].rang <= r)) return;
      auftraege.push(b);
    });
    if (!auftraege.length) return meldung("Alle Bilder sind schon auf dieser Stufe oder darunter.");
    var vorher = medienBytes();
    meldung(auftraege.length + " Bild(er) werden verkleinert …");
    var kette = Promise.resolve(), neu = {};
    auftraege.forEach(function (b) {
      kette = kette.then(function () {
        var z = TS.bilder.gueltig(b.zuschnitt) ? b.zuschnitt : null;
        return TS.bilder.komprimieren(S.doc.medien[b.medium], stufe, z).then(function (m) { neu[b.id] = { m: m, z: z }; }, function () {});
      });
    });
    kette.then(function () {
      aendern(function () {
        MO.jedeListe(S.doc, function (b) {
          var x = neu[b.id]; if (!x) return;
          var mid = eigenesMedium(b) ? b.medium : MO.neueId("m");
          S.doc.medien[mid] = x.m; b.medium = mid; if (x.z) b.zuschnitt = null;
        });
        aufraeumenMedien();
      });
      panel();
      meldung("Fertig: Bilder zusammen jetzt " + TS.bilder.groesseText(medienBytes()) + " (vorher " + TS.bilder.groesseText(vorher) + ").");
    });
  }
  function medienBytes() { return Object.keys(S.doc.medien).reduce(function (s, k) { return s + TS.bilder.bytes(S.doc.medien[k]); }, 0); }
  function aufraeumenMedien() {
    var genutzt = {}; MO.jedeListe(S.doc, function (b) { if (b.typ === "bild" && b.medium) genutzt[b.medium] = 1; });
    Object.keys(S.doc.medien).forEach(function (k) { if (!genutzt[k]) delete S.doc.medien[k]; });
  }
  // Breite des Seitenpanels: ziehen (240–600 px) oder schmal/breit
  var PANEL = { schmal: 280, breit: 440 };
  S.panelBreite = merk("panelbreite", PANEL.schmal);
  function panelBreite(w, merken) {
    S.panelBreite = Math.max(240, Math.min(600, Math.round(w)));
    $("#arbeitsflaeche").style.setProperty("--panel", S.panelBreite + "px");
    $$(".panel-breite span").forEach(function (x) { x.classList.toggle("an", x.getAttribute("data-w") === (S.panelBreite >= 360 ? "breit" : "schmal")); });
    if (merken !== false) merke("panelbreite", S.panelBreite);
  }
  function panelKopf(titel) {
    var seg = el("span", { class: "panel-breite", title: "Breite des Seitenpanels" });
    ["schmal", "breit"].forEach(function (w) { seg.appendChild(el("span", { text: w, "data-w": w, class: (S.panelBreite >= 360) === (w === "breit") ? "an" : null, onclick: function () { panelBreite(PANEL[w]); } })); });
    return el("div", { class: "panel-kopf" }, [el("h3", { text: titel }), seg]);
  }
  (function () {
    var g = $("#panelgriff");
    g.addEventListener("pointerdown", function (ev) {
      ev.preventDefault(); g.setPointerCapture(ev.pointerId); document.body.classList.add("zieht-panel");
      var rechts = $("#arbeitsflaeche").getBoundingClientRect().right;
      function zug(m) { panelBreite(rechts - m.clientX, false); }
      function ende() { g.removeEventListener("pointermove", zug); g.removeEventListener("pointerup", ende); document.body.classList.remove("zieht-panel"); merke("panelbreite", S.panelBreite); }
      g.addEventListener("pointermove", zug); g.addEventListener("pointerup", ende);
    });
    g.addEventListener("dblclick", function () { panelBreite(S.panelBreite >= 360 ? PANEL.schmal : PANEL.breit); });
  })();
  function panel() {
    var p = $("#panel"); p.innerHTML = "";
    var f = S.auswahl && MO.finde(S.doc, S.auswahl);
    if (!f) return panelDokument(p);
    var b = f.block, def = T[b.typ];
    p.appendChild(panelKopf(def.name));
    var kn = el("div", { class: "zeile-knoepfe" });
    [["↑", "nach oben", function () { bewegen(-1); }], ["↓", "nach unten", function () { bewegen(1); }], ["⧉ Duplizieren", "", duplizieren], ["🗑 Löschen", "", loeschen]].forEach(function (k) {
      kn.appendChild(el("button", { text: k[0], title: k[1], class: k[0].indexOf("Löschen") >= 0 ? "gefahr" : null, onclick: k[2] }));
    });
    p.appendChild(kn);
    def.f.forEach(function (d) { p.appendChild(feldEl(b, d, b.id)); });
    if (b.typ === "aufgabe") { p.appendChild(el("div", { class: "hinweistext vk-info", id: "vk-info" })); panelTeile(p, b); }
    else if (VK.moeglich(b)) panelVerknuepfung(p, b);
    verknuepfungInfo();
    if (f.zeile) {
      p.appendChild(el("h4", { text: "Lage im Raster" }));
      var lage = el("div", { class: "zeile-knoepfe" });
      lage.appendChild(feldEl(b, { k: "spalte", l: "Spalte (1–8)", t: "zahl" }, b.id, function () { b.spalte = Math.max(1, Math.min(8, +b.spalte || 1)); b.breite = Math.min(b.breite, 9 - b.spalte); }));
      lage.appendChild(feldEl(b, { k: "breite", l: "Breite (1–8)", t: "zahl" }, b.id, function () { b.breite = Math.max(1, Math.min(9 - b.spalte, +b.breite || 1)); }));
      p.appendChild(lage);
      if (f.zeile.bloecke.length > 1 || S.doc.zeilen.length > 1) {
        p.appendChild(feldEl(f.zeile, { k: "ausrichtung", l: "Ausrichtung in der Zeile", t: "wahl", w: [["oben", "oben"], ["mitte", "mittig"], ["unten", "unten"]] }, f.zeile.id));
        var zk = el("div", { class: "zeile-knoepfe" });
        zk.appendChild(el("button", { text: "In vorige Zeile", title: "Neben die Blöcke der vorigen Zeile setzen", onclick: function () { inZeile(-1); } }));
        zk.appendChild(el("button", { text: "In nächste Zeile", onclick: function () { inZeile(1); } }));
        if (f.zeile.bloecke.length > 1) zk.appendChild(el("button", { text: "Eigene Zeile", onclick: eigeneZeile }));
        p.appendChild(zk);
      }
      if (def.umbruch && b.breite < 8) p.appendChild(el("div", { class: "hinweistext", text: "Bricht nur bei voller Breite (8/8) über Seiten um." }));
    }
    p.appendChild(el("h4", { text: "Sichtbarkeit und Zufall" }));
    p.appendChild(feldEl(b, { k: "sichtbar", l: "sichtbar auf", t: "wahl", w: [["immer", "Arbeits- und Lösungsblatt"], ["ab", "nur Arbeitsblatt"], ["lsg", "nur Lösungsblatt"]] }, b.id));
    if (b.sichtbar === undefined) $("#panel select[data-pfad=sichtbar]").value = "immer";
    var sz = el("div", { class: "feld" }, [el("label", { text: "eigener Block-Seed (leer = keiner)" })]);
    var si = el("input", { type: "text", value: b.seed || "" }); si.addEventListener("input", function () { aendern(function () { b.seed = si.value; }, b.id + "seed"); });
    sz.appendChild(el("div", { class: "seed-zeile" }, [si, el("button", { text: "🎲", title: "neu mischen", onclick: function () { aendern(function () { b.seed = String(Math.floor(Math.random() * 1e6)); }); panel(); } })]));
    p.appendChild(sz);
  }
  // Uebung mit Aufgabe oder Teilaufgabe verknuepfen (Punkte und Loesungen wandern automatisch dorthin)
  function verknuepfe(b, z) {
    aendern(function () {
      if (!z) { delete b.gehoertzu; return; }
      var ziel = z.teil || z.aufgabe;
      if (!ziel.id) ziel.id = MO.neueId("t");
      b.gehoertzu = ziel.id;
    });
    panel();
  }
  function zielName(z, nr) {
    var t = M.klartext((z.teil || z.aufgabe).titel || (z.teil || z.aufgabe).text || "").replace(/\s+/g, " ").trim();
    return "Aufgabe " + nr + (z.teil ? " " + String.fromCharCode(97 + z.index) + ")" : "") + (t ? ": " + (t.length > 34 ? t.slice(0, 33) + "…" : t) : "");
  }
  function panelVerknuepfung(p, b) {
    p.appendChild(el("h4", { text: "Verknüpfung mit Aufgabe" }));
    var liste = VK.ziele(S.doc), id = "vk" + b.id, nr = 0, sel = el("select", { id: id, "data-vk": "ziel" });
    sel.appendChild(el("option", { value: "", text: "keine Verknüpfung" }));
    liste.forEach(function (z, i) {
      if (!z.teil && z.aufgabe.sichtbar !== "lsg") nr++;
      sel.appendChild(el("option", { value: String(i), text: zielName(z, z.aufgabe.sichtbar === "lsg" ? "(nur Lösungsblatt)" : nr) }));
      if (b.gehoertzu && z.id === b.gehoertzu) sel.value = String(i);
    });
    sel.addEventListener("change", function () { verknuepfe(b, sel.value === "" ? null : liste[+sel.value]); });
    p.appendChild(el("div", { class: "feld" }, [el("label", { for: id, text: "gehört zu" }), sel]));
    var d = sel.value === "" && VK.darueber(S.doc, b.id), f = MO.finde(S.doc, b.id);
    if (d) p.appendChild(el("div", { class: "zeile-knoepfe" }, [el("button", { text: f.eltern ? (d.teil ? "🔗 Mit dieser Teilaufgabe verknüpfen" : "🔗 Mit dieser Aufgabe verknüpfen") : "🔗 Mit Aufgabe darüber verknüpfen",
      title: "Punkte und Lösungen automatisch in die Aufgabe und den Erwartungshorizont übernehmen", "data-vk": "darueber", onclick: function () { verknuepfe(b, d); } })]));
    if (sel.value !== "" && VK.auswerten(S.doc, b).einheit) {
      var ein = el("input", { type: "text", id: id + "je", value: b.punkteje == null ? "1" : b.punkteje, inputmode: "decimal", "data-pfad": "punkteje" });
      ein.addEventListener("input", function () { aendern(function () { b.punkteje = ein.value; }, b.id + "punkteje"); });
      p.appendChild(el("div", { class: "feld" }, [el("label", { for: id + "je", text: "Punkte je Element (z. B. 1 oder 0,5)" }), ein]));
    }
    p.appendChild(el("div", { class: "hinweistext vk-info", id: "vk-info" }));
  }
  // Hinweis im Seitenpanel; laeuft nach jedem Satz mit, damit er beim Tippen stimmt
  function verknuepfungInfo() {
    var i = $("#vk-info"), f = i && S.auswahl && MO.finde(S.doc, S.auswahl); if (!f) return;
    var b = f.block, Z = TS.ausdruck.zahl, auto, t = [];
    function rechnung(w) { return w.einheit ? w.n + " " + w.einheit + " × " + Z(w.je) + " P. = " + Z(w.punkte) + " P." : (w.text ? "nur Lösungstext" : "noch kein Lösungstext"); }
    function ziel(o, name) {
      var a = o.id && auto[o.id]; if (!a) return;
      t.push(name + "verknüpft: " + a.bloecke.map(function (x) { return T[x.block.typ].name + " (" + rechnung(x.wert) + ")"; }).join(", ") + (MO.gesetzt(o.punkte) ? " – es gelten die " + Z(o.punkte) + " P. von Hand." : ""));
    }
    if (b.typ === "aufgabe") {
      auto = VK.sammeln(S.doc); ziel(b, "");
      var boxen = $$("#panel .teil-box"), mitTeilen = (b.teile || []).some(function (x) { return MO.gesetzt(x.punkte) || (x.id && auto[x.id]) || VK.erwartung(x); });
      autoAnzeige($("#panel"), b, auto[b.id], mitTeilen, MO.aufgabePunkte(Object.assign({}, b, { punkte: "" }), auto));
      (b.teile || []).forEach(function (x, k) {
        var a = x.id && auto[x.id]; ziel(x, String.fromCharCode(97 + k) + ") ");
        if (boxen[k]) autoAnzeige(boxen[k], x, a, false, a ? a.punkte : 0);
      });
    } else if (b.gehoertzu) {
      var z = VK.ziele(S.doc).filter(function (x) { return x.id === b.gehoertzu; })[0];
      if (z) { t.push(rechnung(VK.auswerten(S.doc, b))); if (MO.gesetzt((z.teil || z.aufgabe).punkte)) t.push("In der Aufgabe stehen " + Z((z.teil || z.aufgabe).punkte) + " P. von Hand, die haben Vorrang. Feld „Punkte“ dort leeren, dann rechnet TERBiBLATT."); }
    }
    i.textContent = t.join("\n");
  }
  // automatische Punkte und Loesungen grau in bzw. unter den Feldern der Aufgabe zeigen (nur Anzeige, nichts wird gespeichert)
  function autoAnzeige(box, o, a, mitTeilen, punkte) {
    function feld(pfad) { return $$('[data-pfad="' + pfad + '"]', box).filter(function (x) { return x.closest(".teil-box") === (box.id === "panel" ? null : box); })[0]; }
    function grau(pfad, wert) { var f = feld(pfad); if (f) f.placeholder = wert ? "automatisch: " + wert : ""; }
    var e = a && VK.erwartung({ punkte: o.punkte }, a, mitTeilen);
    grau("punkte", a && punkte > 0 ? TS.ausdruck.zahl(punkte) : ""); grau("erwartung.punkte", e && e.punkte ? TS.ausdruck.zahl(e.punkte) : "");
    var t = feld("erwartung.text"); if (!t) return;
    var h = $(".auto-loesung", t.parentNode);
    if (!e || !e.text) { if (h) h.remove(); return; }
    if (!h) { h = el("div", { class: "auto-loesung" }); t.parentNode.appendChild(h); }
    h.innerHTML = "<b>automatisch" + (MO.gesetzt(o.erwartung && o.erwartung.text) ? " darunter" : "") + ":</b> " + M.inline(e.text, {});
  }
  function panelTeile(p, b) {
    p.appendChild(el("h4", { text: "Teilaufgaben" }));
    (b.teile || []).forEach(function (t, i) {
      var box = el("div", { class: "teil-box" });
      box.appendChild(el("h5", {}, [String.fromCharCode(97 + i) + ")", el("span", {}, [
        el("button", { text: "↑", title: "nach oben", onclick: function () { if (i) aendern(function () { var x = b.teile.splice(i, 1)[0]; b.teile.splice(i - 1, 0, x); }); panel(); } }),
        el("button", { text: "🗑", class: "gefahr", title: "Teilaufgabe löschen", onclick: function () { if (confirm("Teilaufgabe " + String.fromCharCode(97 + i) + ") löschen?")) { aendern(function () { b.teile.splice(i, 1); VK.bereinigen(S.doc); }); panel(); palette(); } } })])]));
      [{ k: "text", l: "Text", t: "markup" }, { k: "punkte", l: "Punkte", t: "text" }, { k: "erwartung.text", l: "Erwartung", t: "markup" }, { k: "erwartung.punkte", l: "Erwartung: Punkte", t: "text" }].forEach(function (d) {
        box.appendChild(feldEl(t, d, b.id + "t" + i));
      });
      var kinder = (t.inhalt || []).map(function (k) { return T[k.typ].name; });
      box.appendChild(el("div", { class: "hinweistext", text: kinder.length ? "Enthält: " + kinder.join(", ") : "Bausteine fügst du über die Palette ein (Ziel „in Teilaufgabe …“)." }));
      p.appendChild(box);
    });
    p.appendChild(el("button", { text: "+ Teilaufgabe", onclick: function () { aendern(function () { b.teile = b.teile || []; b.teile.push({ punkte: "", text: "Teilaufgabe", erwartung: { text: "", punkte: "" }, inhalt: [] }); }); panel(); palette(); } }));
  }
  function panelDokument(p) {
    var e = S.doc.einstellungen;
    p.appendChild(panelKopf("Dokument"));
    p.appendChild(el("div", { class: "hinweistext", text: "Block anklicken, um ihn zu bearbeiten. Doppelklick bearbeitet den Text direkt auf der Seite." }));
    p.appendChild(el("h4", { text: "Seite" }));
    [{ k: "seitenformat", l: "Format", t: "wahl", w: [["a4hoch", "A4 hoch"], ["a4quer", "A4 quer"], ["folie43", "Folie 4:3"], ["folie169", "Folie 16:9"]] },
      { k: "farbe", l: "Schwerpunktfarbe", t: "wahl", w: [["gruen", "grün"], ["blau", "blau"], ["rot", "rot"], ["orange", "orange"], ["grau", "grau"]] },
      { k: "schrift", l: "Schrift", t: "wahl", w: [["standard", "Standard (serifenlos)"], ["serifen", "mit Serifen"], ["grundschule", "Grundschule (groß)"]] },
      { k: "anrede", l: "Anrede", t: "wahl", w: [["du", "du"], ["sie", "Sie"]] },
      { k: "lochhilfe", l: "Lochmarken", t: "bool" }].forEach(function (d) { p.appendChild(feldEl(e, d, "doc")); });
    p.appendChild(el("h4", { text: "Bilder" }));
    p.appendChild(feldEl(e, { k: "bildqualitaet", l: "Bildqualität beim Einfügen", t: "wahl", w: TS.bilder.STUFEN_WAHL }, "doc"));
    p.appendChild(el("div", { class: "hinweistext", text: "Bilder im Dokument: " + TS.bilder.groesseText(medienBytes()) + " (" + Object.keys(S.doc.medien).length + " Datei(en))." }));
    if (e.bildqualitaet !== "original") p.appendChild(el("div", { class: "zeile-knoepfe" }, [el("button", { text: "Alle Bilder auf „" + e.bildqualitaet + "“ verkleinern", title: "nur Bilder mit höherer Stufe; nicht umkehrbar", onclick: function () {
      if (confirm("Alle Bilder auf die Stufe „" + e.bildqualitaet + "“ verkleinern? Das lässt sich nur mit Rückgängig zurücknehmen.")) alleVerkleinern(e.bildqualitaet); } })]));
    p.appendChild(el("h4", { text: "Schulkopf" }));
    [{ k: "schule", l: "Schule (leer = kein Schulkopf)", t: "text" }, { k: "kurs", l: "Kurs", t: "text" }, { k: "schuljahr", l: "Schuljahr", t: "text" }, { k: "kopfrechts", l: "rechts im Kopf (z. B. Kürzel)", t: "text" }]
      .forEach(function (d) { p.appendChild(feldEl(e, d, "doc")); });
    p.appendChild(el("h4", { text: "Zufall" }));
    var sz = el("div", { class: "feld" }, [el("label", { text: "Seed (gleicher Seed = gleiches Blatt)" })]);
    var si = el("input", { type: "text", value: e.seed }); si.addEventListener("input", function () { aendern(function () { e.seed = si.value; }, "docseed"); });
    sz.appendChild(el("div", { class: "seed-zeile" }, [si, el("button", { text: "🎲", title: "Neuer Seed", onclick: function () { aendern(function () { e.seed = Math.floor(Math.random() * 100000); }); panel(); } })]));
    p.appendChild(sz);
    p.appendChild(el("h4", { text: "Editor" }));
    if (TS.eastereggs) {
      var ecb = el("input", { type: "checkbox", id: "eecb" }); ecb.checked = TS.eastereggs.an();
      ecb.addEventListener("change", function () { TS.eastereggs.setzeAn(ecb.checked); satz(); });
      p.appendChild(el("div", { class: "feld check" }, [el("label", { for: "eecb", title: "Kleine Überraschungen in der Oberfläche – nie im Dokument oder Export" }, [ecb, "Eastereggs"])]));
    }
    p.appendChild(el("h4", { text: "Übersicht" }));
    var n = 0; MO.jedeListe(S.doc, function () { n++; });
    p.appendChild(el("div", { class: "hinweistext", text: n + " Bausteine, " + (S.seitenzahl || 1) + " Seite(n), " + TS.ausdruck.zahl(MO.gesamtpunkte(S.doc)) + " Punkte gesamt." }));
    p.appendChild(el("div", { class: "hinweistext", text: "TERBiBLATT " + TS.VERSION }));
  }
  // ---------------------------------------------------------------- Dateien
  function dateiname(endung, doc) {
    var t = "";
    MO.jedeListe(doc || S.doc, function (b) { if (!t && (b.typ === "kopf" || b.typ === "deckblatt")) t = M.klartext(b.titel || ""); });
    t = (t || "Arbeitsblatt").replace(/[^\p{L}\p{N} ._-]+/gu, "").replace(/\s+/g, " ").trim().slice(0, 80) || "Arbeitsblatt";
    return t + endung;
  }
  TS.dateiname = dateiname;
  function herunterladen(blob, name) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  TS.herunterladen = herunterladen;
  // ---------------------------------------------------------------- Datei: Speichern, Oeffnen, Beobachten
  // S.handle: geoeffnete Datei (Chrome/Edge), S.dateiZeit: lastModified der zuletzt gelesenen/geschriebenen Fassung,
  // S.geaendert: Aenderungen seit dem letzten Laden/Speichern, S.auto: Auto-Speichern (bei jeder geoeffneten Datei zunaechst an),
  // S.darf: Schreiberlaubnis des Browsers, S.zu: kein Blatt offen (Startseite), S.fach: Fach in blaetter.js
  S.auto = true;
  function inhaltJson() { return JSON.stringify(S.doc, null, 1); }
  // Schreibvorgaenge laufen nacheinander; Aenderungen waehrend des Schreibens bleiben als offen vermerkt
  var schreibKette = Promise.resolve();
  function schreibeHandle(h) {
    var lauf = schreibKette.catch(function () { }).then(function () {
      S.schreibt = true;
      var text = inhaltJson(), stand = S.stand;
      return h.createWritable().then(function (w) { return w.write(new Blob([text], { type: "application/json" })).then(function () { return w.close(); }); })
        .then(function () { return h.getFile(); })
        .then(function (f) {
          S.schreibt = false; if (S.handle !== h) return;
          S.dateiZeit = f.lastModified; S.darf = true; S.gesperrt = false;
          if (S.stand === stand) S.geaendert = false; else autoSpeichernSpaeter();
          sichern(); dateiStatus();
        })
        .catch(function (e) { S.schreibt = false; if (e && e.name === "NotAllowedError") { S.darf = false; dateiStatus(); } throw e; });
    });
    schreibKette = lauf; return lauf;
  }
  function handleSetzen(h, zeit) {
    S.handle = h || null; S.dateiZeit = zeit || 0; S.gesperrt = false;
    if (h) idbSetzen("letzte", h);
    sichern(); dateiStatus();
  }
  // Schreiberlaubnis pruefen; fragen nur moeglich, solange ein Klick des Nutzers gilt
  function recht(h, fragen) {
    if (!h.queryPermission) return Promise.resolve(true);
    return h.queryPermission({ mode: "readwrite" }).then(function (r) { return r === "granted" || !fragen ? r : h.requestPermission({ mode: "readwrite" }); })
      .then(function (r) { return r === "granted"; }, function () { return false; });
  }
  function erlauben() {
    var h = S.handle; if (!h || S.darf || S.fragt) return Promise.resolve(false);
    S.fragt = true;
    return recht(h, true).then(function (ja) {
      S.fragt = false; if (S.handle !== h) return false;
      S.darf = ja; dateiStatus();
      if (!ja) { meldung("Ohne Erlaubnis bleibt das Auto-Speichern aus."); return false; }
      S.gesperrt = false;
      return Promise.resolve(beobachten()).then(function () { autoSpeichernSpaeter(); return true; });
    });
  }
  // Der Browser fragt nur nach einem Klick: beim ersten Klick ins Fenster einmal nachholen
  function beimErstenKlick() {
    if (!S.handle || S.darf) return;
    document.addEventListener("click", function () { if (S.auto) erlauben(); }, { once: true, capture: true });
  }
  // liefert true, wenn das Blatt danach in einer Datei steht
  function speichern(unter) {
    schliesseEditor(true);
    if (window.showSaveFilePicker) {
      if (S.handle && !unter) return recht(S.handle, true).then(function () { return schreibeHandle(S.handle); }).then(function () { meldung("Gespeichert: " + S.handle.name); return true; })
        .catch(function (e) { meldung("Speichern fehlgeschlagen: " + e.message); return false; });
      return window.showSaveFilePicker({ suggestedName: dateiname(".tblatt"), types: [{ description: "TERBiBLATT-Dokument", accept: { "application/json": [".tblatt"] } }] })
        .then(function (h) { S.auto = true; S.darf = true; S.geaendert = true; handleSetzen(h); return schreibeHandle(h).then(function () { meldung("Gespeichert: " + h.name + " – die Datei wird jetzt beobachtet."); return true; }); })
        .catch(function (e) { if (e.name !== "AbortError") meldung("Speichern fehlgeschlagen: " + e.message); return false; });
    }
    herunterladen(new Blob([inhaltJson()], { type: "application/json" }), dateiname(".tblatt")); S.geaendert = false; sichern(); dateiStatus(); meldung("Datei heruntergeladen.");
    return Promise.resolve(true);
  }
  function pruefeDoc(t) {
    var d;
    try { d = JSON.parse(t); } catch (e) { meldung("Die Datei ist kein gültiges TERBiBLATT-Dokument (JSON-Fehler: " + e.message + ")."); return null; }
    if (!d || (d.format !== "tblatt" && d.format !== "tski")) { meldung("Die Datei ist kein TERBiBLATT-Dokument (.tblatt oder .tski)."); return null; }
    return d;
  }
  // ---------------------------------------------------------------- Blaetter: ein Blatt je Tab, Startseite, Schliessen
  function istLeer() { return S.zu || (!S.handle && !S.geaendert); }
  function merkeFach(id) { try { sessionStorage.setItem("terbiblatt-fach", id); } catch (e) { } }
  // Blatt in diesem Tab zeigen (x wie ein Fach); vorhandenes Fach des Tabs wird weiterbenutzt
  function blattZeigen(x) {
    var vor = Promise.resolve();
    if (!S.fach && S.faecher) { var id = x.id || BL.neueId(); vor = (x.id ? Promise.resolve(true) : BL.sperren(id)).then(function () { S.fach = id; merkeFach(id); }); }
    if (!S.faecher) merkeFach("lokal");
    return vor.then(function () {
      S.doc = x.doc; S.zu = false; S.auswahl = null; S.verlauf = []; S.zukunft = []; S.letzterSchluessel = null; S.seite = 1; S.stand++;
      S.auto = x.auto !== false; S.darf = x.darf !== false; S.geaendert = !!x.geaendert;
      document.body.classList.remove("blatt-zu");
      handleSetzen(x.handle, x.zeit); nachLaden(); $("#vorschau").scrollTop = 0;
      if (S.geaendert) autoSpeichernSpaeter();
      beimErstenKlick();
    });
  }
  // verwaistes Fach (Tab wurde ohne „Schliessen“ beendet) in diesem Tab weiterfuehren
  function fachHolen(id, warten) {
    return BL.sperren(id).then(function (ok) {
      if (!ok) return warten > 0 ? new Promise(function (w) { setTimeout(w, 100); }).then(function () { return fachHolen(id, warten - 100); }) : false;
      return BL.lesen(id).then(function (f) {
        if (!f || !f.doc) { BL.entsperren(); return false; }
        f.doc = MO.normalisieren(f.doc);
        return (f.handle ? recht(f.handle, false) : Promise.resolve(true)).then(function (darf) { f.darf = darf; S.fach = null; return blattZeigen(f); }).then(function () { return true; });
      });
    });
  }
  function tabOeffnen(frage) { var w = window.open(location.pathname + "?" + frage, "_blank"); if (w) try { w.opener = null; } catch (e) { } return !!w; }
  // neuer Tab; blockiert der Browser ihn, hilft ein Knopf in einem Dialog
  function neuerTab(frage, name) {
    if (tabOeffnen(frage)) return Promise.resolve(true);
    return fragen("In neuem Tab öffnen", "Der Browser hat den neuen Tab blockiert. Mit einem Klick geht es weiter; dein offenes Blatt bleibt, wie es ist.", [["ja", "„" + name + "“ öffnen", "haupt"], ["", "Abbrechen"]])
      .then(function (a) { return a === "ja" && tabOeffnen(frage); });
  }
  // x hier zeigen, wenn kein Blatt offen ist, sonst in einem neuen Tab
  function blattOeffnen(x) {
    if (istLeer()) return blattZeigen(x);
    if (!S.faecher) return fragenVorErsetzen().then(function (ja) { if (ja) return blattZeigen(x); });
    var id = BL.neueId();
    return BL.schreiben(fachInhalt(id, { doc: x.doc, handle: x.handle, dateiZeit: x.zeit, geaendert: x.geaendert, auto: true })).then(function () { return neuerTab("blatt=" + id, x.handle ? x.handle.name : dateiname("", x.doc)); })
      .then(function (ok) { if (!ok) return BL.loeschen(id); });
  }
  function neuesBlatt(beispiel) {
    if (istLeer() || !S.faecher) return blattOeffnen({ doc: beispiel ? TS.beispiel() : MO.neuesDokument() });
    return neuerTab(beispiel ? "beispiel" : "neu", beispiel ? "Beispiel" : "Neues Blatt");
  }
  function ladeText(t, handle, zeit) {
    var d = pruefeDoc(t); if (!d) return Promise.resolve();
    return blattOeffnen({ doc: MO.normalisieren(d), handle: handle || null, zeit: zeit });
  }
  function ladeHandle(h, mitKlick) {
    var darf, datei;
    return recht(h, mitKlick).then(function (r) { darf = r; return BL.gleich(S.handle, h); }).then(function (hier) {
      if (hier) { meldung("„" + h.name + "“ ist hier schon geöffnet."); return; }
      return BL.schonOffen(h).then(function (offen) {
        if (offen) return fragen("Schon geöffnet", "„" + h.name + "“ ist bereits in einem anderen Tab oder Fenster von TERBiBLATT offen. Arbeite dort weiter, damit sich die Fassungen nicht überschreiben.", [["", "Verstanden", "haupt"]]);
        return h.getFile().then(function (f) { datei = f; return f.text(); }).then(function (t) {
          var d = pruefeDoc(t); if (!d) return;
          return fachAufraeumen(h).then(function () { return blattOeffnen({ doc: MO.normalisieren(d), handle: h, zeit: datei.lastModified, darf: darf }); })
            .then(function () { if (S.handle === h) meldung("Geöffnet: " + h.name + (S.darf ? " – Auto-Speichern ist an." : " – fürs Auto-Speichern fragt der Browser beim nächsten Klick.")); });
        });
      });
    });
  }
  // gespeicherte, verwaiste Faecher derselben Datei sind ueberfluessig
  function fachAufraeumen(h) {
    if (!S.faecher) return Promise.resolve();
    return BL.verwaiste().then(function (l) { return Promise.all(l.map(function (f) { return !f.geaendert && f.handle ? BL.gleich(f.handle, h).then(function (g) { if (g) return BL.loeschen(f.id); }) : null; })); });
  }
  // Android kennt die Endung .tblatt nicht und graut solche Dateien bei gesetztem Dateifilter aus (ab 0.9.3: dort kein Filter).
  // Grosse Tablets melden sich in der Desktop-Ansicht als Linux, daher zusaetzlich Linux mit Touch.
  function ohneDateifilter() { var u = navigator.userAgent; return /Android/i.test(u) || (/Linux/i.test(u) && navigator.maxTouchPoints > 0); }
  function oeffnen() {
    var frei = ohneDateifilter();
    if (window.showOpenFilePicker) {
      return window.showOpenFilePicker(frei ? {} : { types: [{ description: "TERBiBLATT-Dokument", accept: { "application/json": [".tblatt", ".tski", ".json"] } }] })
        .then(function (hs) { return ladeHandle(hs[0], true); })
        .catch(function (e) { if (e.name !== "AbortError") meldung(e.message); });
    }
    var w = $("#dateiwahl"); w.value = "";
    if (frei) w.removeAttribute("accept");
    w.onchange = function () { var f = w.files[0]; if (f) f.text().then(function (t) { ladeText(t, null); }); };
    w.click();
  }
  // Dialog mit Knoepfen [[wert, text, klasse]]; Esc = ""
  function fragen(titel, text, knoepfe) {
    return new Promise(function (ok) {
      var d = $("#frage"), wert = ""; if (d.open) return ok(""); d.innerHTML = "";
      d.appendChild(el("h2", { text: titel })); d.appendChild(el("p", { text: text }));
      d.appendChild(el("div", { class: "dialog-knoepfe" }, knoepfe.map(function (k) { return el("button", { text: k[1], class: k[2] || null, "data-wert": k[0], onclick: function () { wert = k[0]; d.close(); } }); })));
      d.onclose = function () { ok(wert); };
      d.showModal();
      var h = $(".haupt", d); if (h) h.focus();
    });
  }
  // true = Blatt darf weg (gespeichert oder verworfen)
  function fragenVorErsetzen(fehler) {
    return fragen("Änderungen speichern?", (fehler ? "Das Speichern hat nicht geklappt: " + fehler + " " : "") + "Das Blatt „" + (S.handle ? S.handle.name : dateiname("")) + "“ hat Änderungen, die in keiner Datei stehen. Ohne Speichern gehen sie verloren.",
      [["ja", "Speichern", "haupt"], ["nein", "Nicht speichern", "gefahr"], ["", "Abbrechen"]])
      .then(function (a) { return a === "ja" ? speichern(false) : a === "nein"; });
  }
  function schliessen() {
    if (S.zu) return Promise.resolve();
    schliesseEditor(true); clearTimeout(autoTimer);
    var frei;
    if (!S.geaendert) frei = schreibKette.then(function () { return true; }, function () { return true; });
    else if (S.handle && S.auto && S.darf) frei = schreibeHandle(S.handle).then(function () { return true; }, function (e) { return fragenVorErsetzen(e.message); });
    else frei = fragenVorErsetzen();
    return frei.then(function (ja) { if (!ja) { autoSpeichernSpaeter(); return; } return blattWeg(); });
  }
  function blattWeg() {
    var id = S.fach;
    S.zu = true; S.fach = null; S.handle = null; S.geaendert = false; S.auswahl = null; S.verlauf = []; S.zukunft = [];
    if (!S.faecher) try { localStorage.removeItem(SPEICHER); } catch (e) { }
    return Promise.resolve(sicherLauf).then(function () { return id && BL.loeschen(id); }).then(function () { if (id) BL.entsperren(); return startseite(); });
  }
  function startseite(hinweis) {
    S.zu = true; S.doc = S.doc || MO.neuesDokument(); $("#seiten").innerHTML = "";
    document.body.classList.add("blatt-zu"); merkeFach("-"); dateiStatus();
    return Promise.all([idbHolen("letzte"), S.faecher ? BL.verwaiste() : []]).then(function (x) {
      if (!S.zu) return;
      var p = $("#startseite"), k = el("div", { class: "start-karte" }); p.innerHTML = "";
      k.appendChild(el("h2", { text: hinweis || "Kein Blatt geöffnet" }));
      k.appendChild(el("button", { class: "haupt", text: "Neues Blatt", "data-start": "neu", onclick: function () { neuesBlatt(); } }));
      k.appendChild(el("button", { text: "Datei öffnen …", "data-start": "oeffnen", onclick: oeffnen }));
      if (x[0]) k.appendChild(el("button", { text: "Zuletzt: " + x[0].name, "data-start": "letzte", onclick: function () { ladeHandle(x[0], true).catch(function (e) { meldung("Datei nicht erreichbar: " + e.message); }); } }));
      var lokal = S.faecher ? null : altesDokument();
      if (lokal) k.appendChild(el("button", { text: "Weiterarbeiten: " + dateiname("", lokal), "data-start": "lokal", onclick: function () { blattZeigen({ doc: lokal, geaendert: true }); } }));
      var l = x[1].filter(function (f) { if (f.geaendert || f.handle) return true; BL.loeschen(f.id); return false; });
      if (l.length) k.appendChild(el("h3", { text: "Noch nicht geschlossen" }));
      l.forEach(function (f) {
        var z = new Date(f.am).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
        k.appendChild(el("div", { class: "start-zeile" }, [
          el("button", { text: f.titel, "data-fach": f.id, title: "In diesem Tab weiterarbeiten", onclick: function () { fachHolen(f.id, 0).then(function (ok) { if (!ok) startseite(); }); } }),
          el("span", { class: "hinweistext", text: (f.geaendert ? "nicht gespeichert" : "gespeichert") + ", " + z }),
          el("button", { text: "✕", title: "Aus der Liste entfernen", onclick: function () {
            (f.geaendert ? fragen("Blatt verwerfen?", "„" + f.titel + "“ hat Änderungen, die in keiner Datei stehen. Sie gehen verloren.", [["ja", "Verwerfen", "gefahr"], ["", "Abbrechen", "haupt"]]) : Promise.resolve("ja"))
              .then(function (a) { if (a === "ja") BL.loeschen(f.id).then(function () { startseite(); }); });
          } })]));
      });
      p.appendChild(k);
    });
  }
  // Datei beobachten: aendert sie sich auf der Festplatte (z. B. durch Claude), wird neu geladen
  function beobachten() {
    if (!S.handle || S.gesperrt || S.schreibt || S.prueft || document.visibilityState !== "visible") return;
    S.prueft = true;
    var h = S.handle;
    return h.getFile().then(function (f) {
      if (S.handle !== h) return;
      if (!S.dateiZeit || f.lastModified <= S.dateiZeit) return;
      return f.text().then(function (t) {
        if (S.handle !== h) return;
        if (t === inhaltJson()) { S.dateiZeit = f.lastModified; return; }
        if (ED) return; // erst nach dem Inline-Editor
        var d = pruefeDoc(t); if (!d) { S.dateiZeit = f.lastModified; return; }
        if (S.geaendert && !confirm("„" + S.handle.name + "“ wurde außerhalb des Editors geändert (z. B. von Claude).\n\nOK = geänderte Datei laden (deine letzten Änderungen hier lassen sich mit Strg+Z zurückholen)\nAbbrechen = deine Fassung behalten (überschreibt beim nächsten Speichern)")) { S.dateiZeit = f.lastModified; return; }
        var alteAuswahl = S.auswahl;
        aendern(function () { S.doc = MO.normalisieren(d); }, null, true);
        S.dateiZeit = f.lastModified; S.geaendert = false;
        S.auswahl = alteAuswahl && MO.finde(S.doc, alteAuswahl) ? alteAuswahl : null;
        sichern(); satz(); panel(); palette(); dateiStatus();
        meldung("Datei wurde außerhalb geändert – neu geladen (Strg+Z = vorherige Fassung).");
      });
    }).catch(function (e) {
      if (S.handle !== h) return;
      if (e && e.name === "NotAllowedError") { S.gesperrt = true; S.darf = false; dateiStatus(); beimErstenKlick(); return; }
      if (e && e.name === "NotFoundError") { S.geaendert = true; meldung("Die Datei ist nicht mehr erreichbar – Beobachten beendet."); S.handle = null; sichern(); dateiStatus(); }
    }).then(function () { S.prueft = false; });
  }
  setInterval(beobachten, 1200);
  var autoTimer = null;
  function autoSpeichernSpaeter() {
    clearTimeout(autoTimer);
    if (!S.auto || !S.handle || !S.darf) return;
    autoTimer = setTimeout(function () { if (!S.handle) return; if (S.geaendert && !ED) schreibeHandle(S.handle).catch(function (e) { meldung("Auto-Speichern fehlgeschlagen: " + e.message); }); else if (S.geaendert) autoSpeichernSpaeter(); }, 1500);
  }
  // Tab oder Fenster wird verlassen: ausstehende Aenderungen sofort in die Datei schreiben
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden" && !S.zu && S.geaendert && S.handle && S.auto && S.darf && !ED) { clearTimeout(autoTimer); schreibeHandle(S.handle).catch(function () { }); }
    if (document.visibilityState === "visible" && S.zu && S.bereit) startseite();
  });
  function dateiStatus() {
    var d = $("#dateistatus"); if (!d) return;
    d.innerHTML = "";
    document.title = S.zu ? "TERBiBLATT" : (S.geaendert ? "● " : "") + (S.handle ? S.handle.name : dateiname("")) + " – TERBiBLATT";
    if (S.zu) return;
    if (S.handle) {
      d.appendChild(el("span", { class: "datei-name", title: "Diese Datei wird beobachtet: Änderungen auf der Festplatte erscheinen hier automatisch.", html: '<span class="punkt ' + (S.geaendert ? "offen" : "ok") + '"></span>' + M.esc(S.handle.name) }));
      if (S.auto && !S.darf) d.appendChild(el("button", { class: "erlauben", text: "Auto-Speichern erlauben", title: "Der Browser fragt einmal, ob TERBiBLATT in diese Datei schreiben darf", onclick: function () { erlauben(); } }));
      var cb = el("input", { type: "checkbox", id: "autosp" }); cb.checked = !!S.auto;
      cb.addEventListener("change", function () { S.auto = cb.checked; sichern(); dateiStatus(); if (S.auto) { if (!S.darf) erlauben(); else if (S.geaendert) autoSpeichernSpaeter(); } });
      d.appendChild(el("label", { class: "auto", for: "autosp", title: "Jede Änderung nach 1,5 s in die Datei schreiben (gilt für diese Datei; nach dem Öffnen immer an)" }, [cb, "Auto-Speichern"]));
    } else d.appendChild(el("span", { class: "hinweistext", html: S.geaendert ? '<span class="punkt offen"></span>noch nicht gespeichert' : "keine Datei verbunden", title: "„Speichern“ verbindet das Blatt mit einer Datei, danach speichert TERBiBLATT automatisch" }));
  }
  // zuletzt geoeffnete Datei im Browser merken (IndexedDB kann Datei-Handles speichern)
  function idb() {
    return new Promise(function (ok, fehler) {
      if (!window.indexedDB) return fehler(new Error("keine IndexedDB"));
      var r = indexedDB.open("terbiblatt", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("dateien"); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { fehler(r.error); };
    });
  }
  function idbSetzen(k, v) { idb().then(function (db) { db.transaction("dateien", "readwrite").objectStore("dateien").put(v, k); }).catch(function () { }); }
  function idbHolen(k) { return idb().then(function (db) { return new Promise(function (ok) { var r = db.transaction("dateien").objectStore("dateien").get(k); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  // ---------------------------------------------------------------- Leiste und Tasten
  var AKTIONEN = {
    neu: function () { schliesseEditor(true); neuesBlatt(); }, schliessen: schliessen,
    oeffnen: oeffnen, speichern: function () { speichern(false); }, speichernunter: function () { speichern(true); },
    rueckgaengig: rueckgaengig, wiederholen: wiederholen,
    zurueck: function () { blaettern(-1); }, vor: function () { blaettern(1); },
    kleiner: function () { zoom(1 / 1.15); }, groesser: function () { zoom(1.15); },
    pdf: function () { schliesseEditor(true); TS.export.pdf(S.doc, S.modus === "lsg"); },
    html: function () { schliesseEditor(true); TS.export.html(S.doc, S.modus === "lsg"); },
    htmli: function () { schliesseEditor(true); TS.export.htmlInteraktiv(S.doc); },
    testen: function () { schliesseEditor(true); TS.export.testen(S.doc); },
    testneu: function () { TS.export.testen(S.doc); },
    testzu: function () { var d = document.getElementById("testfenster"); d.close(); document.getElementById("testrahmen").srcdoc = ""; },
    docx: function () { schliesseEditor(true); TS.export.docx(S.doc, S.modus === "lsg"); },
    beispiel: function () { schliesseEditor(true); neuesBlatt(true); },
    hilfe: function () { $("#hilfe").showModal(); },
    handbuch: function () { window.open("handbuch.html", "_blank"); }
  };
  $$("#leiste [data-aktion], #testfenster [data-aktion]").forEach(function (b) { b.addEventListener("click", function () { AKTIONEN[b.getAttribute("data-aktion")](); }); });
  $$("#modus button").forEach(function (b) { b.addEventListener("click", function () { S.modus = b.getAttribute("data-modus"); $$("#modus button").forEach(function (x) { x.classList.toggle("an", x === b); }); satz(); }); });
  $$("#ansicht button").forEach(function (b) { b.addEventListener("click", function () { S.ansicht = b.getAttribute("data-ansicht"); $$("#ansicht button").forEach(function (x) { x.classList.toggle("an", x === b); }); $("#seiten").classList.toggle("blaettern", S.ansicht === "blaettern"); seitenAnzeigen(true); }); });
  document.addEventListener("keydown", function (e) {
    var t = e.target, inFeld = t && (/^(input|textarea|select)$/i.test(t.tagName) || t.isContentEditable);
    var strg = e.ctrlKey || e.metaKey;
    if ($("#testfenster").open) { // Vorschau offen: keine Editor-Kuerzel, Drucken druckt die Vorschau
      if (strg && e.key.toLowerCase() === "p") { e.preventDefault(); $("#testrahmen").contentWindow.print(); }
      return;
    }
    if ($("dialog[open]")) return;
    if (strg && e.key.toLowerCase() === "o") { e.preventDefault(); oeffnen(); return; }
    if (S.zu) { if (strg && /^[sp]$/i.test(e.key)) e.preventDefault(); return; }
    if (strg && e.key.toLowerCase() === "s") { e.preventDefault(); speichern(e.shiftKey); return; }
    if (strg && e.key.toLowerCase() === "p") { e.preventDefault(); AKTIONEN.pdf(); return; }
    if (inFeld) return;
    if (strg && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? wiederholen() : rueckgaengig(); }
    else if (strg && e.key.toLowerCase() === "y") { e.preventDefault(); wiederholen(); }
    else if (strg && e.key.toLowerCase() === "d" && S.auswahl) { e.preventDefault(); duplizieren(); }
    else if ((e.key === "Delete" || e.key === "Backspace") && S.auswahl) { e.preventDefault(); loeschen(); }
    else if (e.altKey && e.key === "ArrowUp" && S.auswahl) { e.preventDefault(); bewegen(-1); }
    else if (e.altKey && e.key === "ArrowDown" && S.auswahl) { e.preventDefault(); bewegen(1); }
    else if (e.key === "Escape") waehle(null);
    else if (e.key === "Enter" && S.auswahl) { e.preventDefault(); oeffneEditor(S.auswahl); }
    else if (e.key === "PageDown") { e.preventDefault(); blaettern(1); }
    else if (e.key === "PageUp") { e.preventDefault(); blaettern(-1); }
  });
  // ---------------------------------------------------------------- Start
  // Dokument der Fassungen bis 0.8.1 (ein gemeinsamer Speicher im localStorage)
  function altesDokument() {
    var d = null;
    [SPEICHER, SPEICHER_ALT].forEach(function (k) { if (!d) try { d = JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { } });
    return d && (d.format === "tblatt" || d.format === "tski") ? MO.normalisieren(d) : null;
  }
  // Was zeigt dieser Tab? Auftrag in der Adresse > eigenes Fach (Neuladen) > Startseite (neuer Tab, App neu gestartet)
  function ersterInhalt() {
    var q = new URLSearchParams(location.search), eigenes = null, alt = altesDokument();
    if (location.search) try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { }
    try { eigenes = sessionStorage.getItem("terbiblatt-fach"); } catch (e) { }
    if (!S.faecher) return q.has("neu") ? blattZeigen({ doc: MO.neuesDokument() }) : alt && eigenes === "lokal" ? blattZeigen({ doc: alt, geaendert: true }) : startseite();
    if (q.has("blatt")) return fachHolen(q.get("blatt"), 500).then(function (ok) { if (!ok) return startseite(); });
    if (q.has("neu")) return blattZeigen({ doc: MO.neuesDokument() });
    if (q.has("beispiel")) return blattZeigen({ doc: TS.beispiel() });
    if (q.has("datei")) return startseite("Datei wird geöffnet …");
    function weiter() {
      // Blatt aus alten Fassungen in ein Fach legen: es steht dann auf der Startseite unter „Noch nicht geschlossen“
      if (alt) return BL.schreiben(fachInhalt(BL.neueId(), { doc: alt, geaendert: true })).then(function () { try { localStorage.removeItem(SPEICHER); localStorage.removeItem(SPEICHER_ALT); } catch (e) { } return startseite(); });
      return startseite();
    }
    if (!eigenes || eigenes === "-") return weiter();
    return fachHolen(eigenes, 1000).then(function (ok) {
      if (ok) return;
      // Tab wurde im Browser dupliziert: Kopie ohne Dateiverbindung
      return BL.lesen(eigenes).then(function (f) { return f && f.doc ? blattZeigen({ doc: MO.normalisieren(f.doc), geaendert: true }).then(function () { meldung("Kopie des Blatts – mit keiner Datei verbunden."); }) : weiter(); });
    });
  }
  function start() {
    S.doc = MO.neuesDokument(); dateiStatus();
    if (merk("palettezu", false)) $("#arbeitsflaeche").classList.add("palette-zu");
    panelBreite(S.panelBreite, false);
    if (TS.eastereggs) TS.eastereggs.start();
    $("#testfenster").addEventListener("close", function () { $("#testrahmen").srcdoc = ""; });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { satz(); });
    BL.antworten(function () { return S.handle; });
    TS.bilder.beiMass = function () { if (ED) setTimeout(TS.bilder.beiMass, 500); else satzSpaeter(30); };
    BL.geht().then(function (ja) { S.faecher = ja; return ersterInhalt(); }).catch(function (e) { console.error(e); return startseite(); }).then(function () {
      S.bereit = true;
      // .tblatt-/.tski-Dateien aus dem Explorer (installierte App): je Datei ein eigenes Fenster (manifest.json)
      if ("launchQueue" in window) window.launchQueue.setConsumer(function (p) { if (p.files && p.files[0]) ladeHandle(p.files[0], false).catch(function (e) { meldung("Datei nicht erreichbar: " + e.message); }).then(function () { if (S.zu) startseite(); }); });
    });
    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () { });
  }
  TS.editor = { satz: satz, waehle: waehle, aendern: aendern, oeffneEditor: oeffneEditor, S: S, ladeText: ladeText, ladeHandle: ladeHandle, beobachten: beobachten, schliessen: schliessen };
  start();
})();
