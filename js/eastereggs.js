/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – kleine Ueberraschungen. Nur in der Oberflaeche: nie im Dokument, Druck oder Export. Abschaltbar. */
var TS = window.TS || (window.TS = {});
TS.eastereggs = (function () {
  var AN = "terbiblatt-eastereggs";
  function an() { try { return localStorage.getItem(AN) !== "aus"; } catch (e) { return true; } }
  function setzeAn(v) { try { localStorage.setItem(AN, v ? "an" : "aus"); } catch (e) { } if (!v) aufraeumen(); else countdown(); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function heute() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  // ---------------------------------------------------------------- Kaffee (Konami-Code)
  var KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"], pos = 0;
  document.addEventListener("keydown", function (e) {
    var t = e.target; if (t && (/^(input|textarea|select)$/i.test(t.tagName) || t.isContentEditable)) { pos = 0; return; }
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === KONAMI[pos] ? pos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (pos === KONAMI.length) { pos = 0; if (an()) kaffee(); }
  });
  function kaffee() {
    var schluessel = "terbiblatt-kaffee-" + heute(), n = 1;
    try { n = (+localStorage.getItem(schluessel) || 0) + 1; localStorage.setItem(schluessel, n); } catch (e) { }
    var b = el("div", "ee-kaffee", '<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><defs><clipPath id="ee-tasse"><path d="M12 22h34v20a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12z"/></clipPath></defs>' +
      '<rect class="ee-fuellung" x="10" y="56" width="40" height="34" clip-path="url(#ee-tasse)"/>' +
      '<path d="M12 22h34v20a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M46 27h4a6 6 0 0 1 0 12h-4" fill="none" stroke="currentColor" stroke-width="3"/>' +
      '<path class="ee-dampf" d="M22 16c0-4 4-4 4-8M30 16c0-4 4-4 4-8M38 16c0-4 4-4 4-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
      '<div><b>Kaffee Nr. ' + n + " heute.</b><br>DocTERBi wäre stolz.</div>");
    document.body.appendChild(b);
    setTimeout(function () { b.classList.add("weg"); }, 3600); setTimeout(function () { b.remove(); }, 4200);
  }
  // ---------------------------------------------------------------- Logo: Schwebebahn + Glueck auf
  var klicks = [];
  function logoKlick() {
    if (!an()) return;
    var t = Date.now(); klicks = klicks.filter(function (x) { return t - x < 1500; }); klicks.push(t);
    if (klicks.length >= 4) { klicks = []; schwebebahn(); }
  }
  var BAHN = '<svg viewBox="0 0 220 60" width="150" height="41" aria-hidden="true">' +
    '<path d="M60 4h112" stroke="#5a6470" stroke-width="3"/><path d="M96 4v10M140 4v10" stroke="#5a6470" stroke-width="2.4"/><path d="M90 14h56" stroke="#5a6470" stroke-width="2.4"/>' +
    '<rect x="40" y="18" width="150" height="34" rx="9" fill="#1d5fa8"/><rect x="40" y="40" width="150" height="6" fill="#f4c20d"/>' +
    '<g fill="#dfe9f5"><rect x="52" y="24" width="18" height="12" rx="2"/><rect x="76" y="24" width="18" height="12" rx="2"/><rect x="100" y="24" width="18" height="12" rx="2"/><rect x="124" y="24" width="18" height="12" rx="2"/><rect x="148" y="24" width="18" height="12" rx="2"/></g>' +
    '<path d="M190 22q10 4 10 15t-10 15" fill="#1d5fa8"/><rect x="194" y="27" width="5" height="10" rx="1.5" fill="#dfe9f5"/></svg>';
  var GLUECKAUF = '<svg viewBox="-2.2 -2.6 4.4 4.6" width="96" height="100" aria-hidden="true">' +
    '<g transform="rotate(-40)"><path d="M0 1.5V-1.15" stroke="#6b3e17" stroke-width=".2" stroke-linecap="round"/><rect x="-.42" y="-1.55" width=".84" height=".5" fill="#333"/></g>' +
    '<g transform="rotate(40)"><path d="M0 1.5V-1.15" stroke="#6b3e17" stroke-width=".2" stroke-linecap="round"/><path d="M-.28 -1.05H.3L.95 -1.3L.3 -1.55H-.28z" fill="#333"/></g></svg>';
  function schwebebahn() {
    var leiste = document.getElementById("leiste");
    var b = el("div", "ee-bahn", BAHN); leiste.appendChild(b);
    setTimeout(function () { b.remove(); glueckauf(); }, 4300);
  }
  function glueckauf() {
    var o = el("div", "ee-glueckauf", GLUECKAUF + '<div class="ee-ga-titel">Glück auf!</div><div class="ee-ga-text">Blau und Weiß, ein Leben lang.</div>');
    document.body.appendChild(o);
    if (TS.S) { TS.S.blauAnsicht = true; if (TS.editor) TS.editor.satz(); }
    setTimeout(function () { o.classList.add("weg"); }, 4200); setTimeout(function () { o.remove(); }, 4900);
  }
  // ---------------------------------------------------------------- Suchfeld
  var SUCHE = {
    kaffee: { kachel: "Kaffeepause", info: "nicht einfügbar", meldung: "Kaffeepause ist nicht einfügbar. Leider." },
    feierabend: { text: "Erst Korrekturen." },
    "42": { text: "Die Antwort. Jetzt fehlt nur noch die Aufgabe." }
  };
  function suche(q) { return an() ? SUCHE[String(q || "").trim().toLowerCase()] || null : null; }
  // ---------------------------------------------------------------- Leeres Blatt
  function nachSatz(doc, seitenEl) {
    var alt = seitenEl.querySelector(".ee-leer"); if (alt) alt.remove();
    if (!an()) return;
    var leer = !doc.zeilen.some(function (z) { return z.bloecke.length; });
    var s = seitenEl.querySelector(".seite");
    if (leer && s) s.appendChild(el("div", "ee-leer", "Ein leeres Blatt hat noch nie eine Klassenarbeit bestanden."));
  }
  // ---------------------------------------------------------------- Ferien-Countdown NRW
  // Quelle: Ferienordnung NRW (Schulministerium NRW, Schuljahre 2026/27 bis 2029/30). Erster Ferientag je Ferien.
  // Nach 2030 hier ergaenzen.
  var FERIEN = [
    ["2026-07-20", "Sommerferien"], ["2026-10-17", "Herbstferien"], ["2026-12-23", "Weihnachtsferien"], ["2027-03-22", "Osterferien"],
    ["2027-07-19", "Sommerferien"], ["2027-10-23", "Herbstferien"], ["2027-12-24", "Weihnachtsferien"], ["2028-04-10", "Osterferien"],
    ["2028-07-10", "Sommerferien"], ["2028-10-23", "Herbstferien"], ["2028-12-21", "Weihnachtsferien"], ["2029-03-26", "Osterferien"],
    ["2029-07-02", "Sommerferien"], ["2029-10-15", "Herbstferien"], ["2029-12-20", "Weihnachtsferien"], ["2030-04-15", "Osterferien"],
    ["2030-06-24", "Sommerferien"]
  ];
  function tag(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function letzterSchultag(beginn) {
    var d = new Date(beginn.getTime()); do { d.setDate(d.getDate() - 1); } while (d.getDay() === 0 || d.getDay() === 6);
    return d;
  }
  function countdownText(jetzt) {
    var h = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());
    for (var i = 0; i < FERIEN.length; i++) {
      var b = tag(FERIEN[i][0]), n = Math.round((b - h) / 86400000);
      if (n < 1) continue;
      if (n > 7) return null;
      if (letzterSchultag(b).getTime() === h.getTime()) return "Schöne Ferien!";
      return "Noch " + n + (n === 1 ? " Tag" : " Tage") + " bis zu den " + FERIEN[i][1];
    }
    return null;
  }
  function countdown() {
    var alt = document.getElementById("ee-countdown"); if (alt) alt.remove();
    if (!an()) return;
    var t = countdownText(new Date()); if (!t) return;
    var e = el("span", "ee-countdown", (t === "Schöne Ferien!" ? "☀ " : "⏳ ") + t); e.id = "ee-countdown";
    var ziel = document.querySelector("#leiste .gruppe.rechts"); if (ziel) ziel.parentNode.insertBefore(e, ziel);
  }
  function aufraeumen() {
    ["ee-countdown"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    Array.prototype.forEach.call(document.querySelectorAll(".ee-leer, .ee-kaffee, .ee-bahn, .ee-glueckauf"), function (e) { e.remove(); });
    if (TS.S && TS.S.blauAnsicht) { TS.S.blauAnsicht = false; if (TS.editor) TS.editor.satz(); }
  }
  function start() {
    var logo = document.querySelector("#leiste .marke"); if (logo) logo.addEventListener("click", logoKlick);
    countdown();
    setInterval(countdown, 30 * 60 * 1000);
  }
  return { an: an, setzeAn: setzeAn, suche: suche, nachSatz: nachSatz, start: start, countdownText: countdownText, kaffee: kaffee, schwebebahn: schwebebahn };
})();
