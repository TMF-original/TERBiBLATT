/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Export: PDF (Druck), HTML, DOCX (Annäherung) */
var TS = window.TS || (window.TS = {});
TS.export = (function () {
  var MO = TS.modell, M = TS.markup, A = TS.ausdruck;
  function meldung(t) { if (TS.meldung) TS.meldung(t); }
  // ---------------------------------------------------------------- PDF ueber den Druckdialog
  function pdf(doc, lsg) {
    var druck = document.getElementById("druck"), geo = TS.seiten.geometrie(doc.einstellungen);
    var stil = document.getElementById("druckseite") || document.head.appendChild(Object.assign(document.createElement("style"), { id: "druckseite" }));
    stil.textContent = "@page { size: " + geo.w + "mm " + geo.h + "mm; margin: 0; }";
    // Satz unsichtbar, aber mit Layout, dann in den Druckbereich
    var bereich = document.getElementById("satzbereich");
    TS.seiten.setzen(doc, lsg, bereich);
    druck.innerHTML = ""; druck.className = bereich.className; druck.setAttribute("style", bereich.getAttribute("style") || "");
    while (bereich.firstChild) druck.appendChild(bereich.firstChild);
    var titel = document.title; document.title = TS.dateiname(lsg ? " - Lösung" : "");
    function weg() { druck.innerHTML = ""; document.title = titel; window.removeEventListener("afterprint", weg); }
    window.addEventListener("afterprint", weg);
    setTimeout(function () { window.print(); }, 50);
  }
  // ---------------------------------------------------------------- HTML
  // Stile fuer den HTML-Export kommen aus js/stile.js (erst bei Bedarf geladen, funktioniert auch per Doppelklick/file://)
  function ladeStile() {
    if (TS.STILE) return Promise.resolve(TS.STILE);
    return new Promise(function (ok, fehler) {
      var s = document.createElement("script"); s.src = "js/stile.js";
      s.onload = function () { ok(TS.STILE); }; s.onerror = function () { fehler(new Error("js/stile.js nicht ladbar")); };
      document.head.appendChild(s);
    });
  }
  function html(doc, lsg) {
    var bereich = document.getElementById("satzbereich");
    TS.seiten.setzen(doc, lsg, bereich);
    var inhalt = '<div class="' + bereich.className + '" style="' + (bereich.getAttribute("style") || "") + '">' + bereich.innerHTML + "</div>";
    bereich.innerHTML = "";
    var geo = TS.seiten.geometrie(doc.einstellungen);
    ladeStile().then(function (st) {
      var t = "<!DOCTYPE html>\n<html lang=\"de\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<meta name=\"generator\" content=\"TERBiBLATT " + TS.VERSION + "\">\n<title>" + M.esc(TS.dateiname(lsg ? " - Lösung" : "")) + "</title>\n" +
        "<style>" + st.katex + "</style>\n<style>" + st.blatt + "</style>\n" +
        "<style>body{margin:0;padding:10mm 0;background:#e5e7eb}@page{size:" + geo.w + "mm " + geo.h + "mm;margin:0}@media print{body{padding:0;background:#fff}}</style>\n</head>\n<body>\n" + inhalt + "\n</body>\n</html>\n";
      TS.herunterladen(new Blob([t], { type: "text/html" }), TS.dateiname(lsg ? " - Loesung.html" : ".html"));
      meldung("HTML exportiert.");
    }).catch(function (e) { meldung("HTML-Export fehlgeschlagen: " + e.message); });
  }
  // ---------------------------------------------------------------- HTML interaktiv
  // Arbeitsblatt mit Eingabefeldern; Loesungen stecken versteckt in der Datei und werden per Knopf eingeblendet.
  // Drucken (Strg+P) nur ohne eingeblendete Loesungen.
  var I_CSS = [
    "body{margin:0;padding:64px 0 10mm;background:#e5e7eb}",
    ".i-leiste{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px;background:#fff;border-bottom:1px solid #d6d9de;font:14px system-ui,'Segoe UI',Arial,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.08)}",
    ".i-leiste b{color:#186238;margin-right:auto}",
    ".i-leiste button{font:inherit;padding:6px 14px;border-radius:6px;border:1px solid #c9ced6;background:#fff;cursor:pointer}",
    ".i-leiste button.haupt{background:#186238;color:#fff;border-color:#186238}",
    ".i-hinweis{display:none;color:#b42318;font-weight:600}",
    "body.zeige-lsg .i-hinweis{display:inline}",
    "body.zeige-lsg .ts-ilsg{display:revert !important}",
    ".seite{height:auto !important;box-sizing:border-box}",
    ".seite-inhalt{position:relative !important;left:auto !important;top:auto !important;height:auto !important;overflow:visible !important}",
    ".i-feld{border:none;outline:none;background:transparent;font:inherit;color:#1f3a93;width:100%;text-align:center;padding:0;margin:0}",
    ".i-feld:focus{background:rgba(31,58,147,.06)}",
    ".ts-luecke,.ts-code-luecke,.ts-rechnung .erg,.ts-rf-box,td.ts-wt-feld{position:relative}",
    ".ts-luecke .i-feld,.ts-code-luecke .i-feld{min-width:100%;box-sizing:border-box}",
    ".ts-code-luecke .i-feld{text-align:left;font-family:inherit}",
    ".i-lsg{display:none;position:absolute;left:0;right:0;bottom:100%;font-size:.72em;line-height:1.1;color:var(--lsg);text-align:center;white-space:nowrap;font-weight:600;pointer-events:none}",
    "body.zeige-lsg .i-lsg{display:block}",
    ".ts-rf-box .i-lsg{bottom:auto;top:50%;left:100%;right:auto;transform:translate(3px,-50%)}",
    ".ts-code-luecke .i-lsg,td.ts-wt-feld .i-lsg{bottom:auto;top:0;left:auto;right:2px;text-align:right;font-size:.8em}",
    "[contenteditable].i-schreib{outline:none;color:#1f3a93;font-family:'Segoe Print','Comic Sans MS',inherit;cursor:text}",
    "[contenteditable].i-schreib:focus{background:rgba(31,58,147,.05)}",
    ".ts-linie-zeile.i-schreib{display:flex;align-items:flex-end;white-space:nowrap;overflow:hidden;padding:0 1mm .6mm;box-sizing:border-box;text-align:left}",
    ".ts-schreiblinie .i-schreib{position:absolute;left:1mm;right:1mm;top:calc(var(--h)*.15);height:calc(var(--h)*2);font-size:calc(var(--h)*1.55);line-height:calc(var(--h)*2);white-space:nowrap;overflow:hidden;z-index:2;text-align:left}",
    ".ts-leerfeld.i-schreib,.ts-karo.i-schreib,.ts-platz.i-schreib{padding:2mm;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;height:auto !important}",
    ".ts-check{cursor:pointer}",
    ".ts-check.i-an::after{content:'';position:absolute;inset:.3mm;background:linear-gradient(45deg,transparent 43%,#1f3a93 43%,#1f3a93 57%,transparent 57%),linear-gradient(-45deg,transparent 43%,#1f3a93 43%,#1f3a93 57%,transparent 57%)}",
    "body.zeige-lsg .ts-check[data-lsg='1']{box-shadow:0 0 0 1.5pt var(--lsg)}",
    "body.zeige-lsg .ts-check[data-lsg='1']::before{content:'\\2717';position:absolute;left:78%;top:-62%;color:var(--lsg);font-weight:bold;font-size:.8em;line-height:1;background:#fff;border-radius:50%;padding:0 .5px}",
    ".ts-kw-gitter{position:relative}",
    ".i-kw{position:absolute;border:none;background:transparent;text-align:center;font:bold 1em inherit;color:#1f3a93;text-transform:uppercase;padding:0;outline:none}",
    ".i-kw:focus{background:rgba(31,58,147,.08)}",
    ".ts-ss-svg{touch-action:none;cursor:pointer;user-select:none;-webkit-user-select:none}",
    ".ts-ss-svg text{pointer-events:none}",
    ".ts-ss-svg .i-mark{stroke:#1f3a93;stroke-opacity:.28;stroke-width:.78;stroke-linecap:round;fill:none}",
    ".ts-ss-svg .i-mark.i-vorschau{stroke-opacity:.18;pointer-events:none}",
    ".ts-ss-svg .i-start{fill:#1f3a93;fill-opacity:.22;pointer-events:none}",
    "@media (hover:hover){.ts-ss-svg .i-mark:not(.i-vorschau):hover{stroke:#b42318;stroke-opacity:.3}}",
    ".i-sperre{display:none}",
    "@media print{body{padding:0;background:#fff}.i-leiste{display:none}body.zeige-lsg .satz{display:none !important}body.zeige-lsg .i-sperre{display:block;font:16pt system-ui,Arial,sans-serif;padding:30mm 20mm;text-align:center}.i-feld:focus,[contenteditable]:focus{background:none}}"
  ].join("\n");
  function iSkript() {
    // laeuft in der exportierten Datei
    var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    function feld(el, laenge) {
      var lsg = el.getAttribute("data-lsg"), i = document.createElement("input");
      i.className = "i-feld"; i.type = "text"; i.autocomplete = "off"; i.spellcheck = false; if (laenge) i.maxLength = laenge;
      el.innerHTML = ""; el.appendChild(i);
      if (lsg != null) { var s = document.createElement("span"); s.className = "i-lsg"; s.textContent = lsg; el.appendChild(s); }
    }
    $$(".seite").forEach(function (s) {
      var inh = s.querySelector(".seite-inhalt"), fuss = s.querySelector(".seite-fuss");
      s.style.minHeight = s.style.height; s.style.paddingTop = inh.style.top; s.style.paddingBottom = (parseFloat(fuss.style.bottom) + 12) + "mm";
      inh.style.marginLeft = inh.style.left; inh.style.minHeight = inh.style.height;
    });
    $$(".ts-luecke[data-lsg], .ts-code-luecke[data-lsg], .ts-rechnung .erg[data-lsg], td.ts-wt-feld").forEach(function (e) { feld(e); });
    $$(".ts-rf-box[data-lsg]").forEach(function (e) { feld(e, 2); });
    $$(".ts-check").forEach(function (c) { c.addEventListener("click", function () { c.classList.toggle("i-an"); }); });
    $$(".ts-linie-zeile").forEach(function (l) { l.contentEditable = "true"; l.classList.add("i-schreib"); });
    $$(".ts-schreiblinie").forEach(function (l) { var d = document.createElement("div"); d.contentEditable = "true"; d.className = "i-schreib"; l.appendChild(d); });
    $$(".ts-leerfeld, .ts-karo, .ts-platz").forEach(function (l) { if (!l.style.height && l.classList.contains("ts-platz")) return; l.style.minHeight = l.style.height; l.contentEditable = "true"; l.classList.add("i-schreib"); });
    // Enter in einer Linie springt zur naechsten
    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (e.key === "Enter" && t.classList && t.classList.contains("i-schreib") && !/leerfeld|karo|platz/.test(t.className)) {
        e.preventDefault();
        var alle = $$(".i-schreib, .i-feld").filter(function (x) { return !/leerfeld|karo|platz/.test(x.className); }), i = alle.indexOf(t);
        if (alle[i + 1]) alle[i + 1].focus();
      }
    });
    // Kreuzwortraetsel: Eingabefelder ueber die Kaestchen legen
    function kreuzwort() {
      $$(".ts-kw-gitter").forEach(function (g) {
        var svg = g.querySelector(".ts-kw-svg"); if (!svg) return;
        var gr = g.getBoundingClientRect();
        Array.prototype.forEach.call(svg.querySelectorAll("rect.zelle"), function (r, i) {
          var f = g.querySelectorAll(".i-kw")[i];
          if (!f) { f = document.createElement("input"); f.className = "i-kw"; f.maxLength = 1; g.appendChild(f); }
          var rr = r.getBoundingClientRect();
          f.style.left = rr.left - gr.left + rr.width * .12 + "px"; f.style.top = rr.top - gr.top + rr.height * .22 + "px";
          f.style.width = rr.width * .76 + "px"; f.style.height = rr.height * .7 + "px"; f.style.fontSize = rr.height * .5 + "px";
        });
      });
    }
    kreuzwort(); window.addEventListener("resize", kreuzwort);
    // Suchsel: Woerter durch Ziehen (oder Anfang und Ende anklicken) markieren; Klick auf eine Markierung entfernt sie
    var NS = "http://www.w3.org/2000/svg";
    $$(".ts-ss-svg").forEach(function (svg) {
      var n = Math.round(svg.viewBox.baseVal.width - 0.2), erstesText = function () { return svg.querySelector(".rahmen"); };
      var start = null, vorschau = null, startRect = null, gezogen = false, getroffen = null;
      function markeAn(z) { // Markierung, die durch diese Zelle laeuft (die zuletzt gesetzte zuerst)
        var m = Array.prototype.slice.call(svg.querySelectorAll(".i-mark:not(.i-vorschau)")).reverse();
        for (var i = 0; i < m.length; i++) {
          var x1 = +m[i].getAttribute("x1") + 0.4, y1 = +m[i].getAttribute("y1") + 0.4, x2 = +m[i].getAttribute("x2") + 0.4, y2 = +m[i].getAttribute("y2") + 0.4;
          var l = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)), sx = Math.sign(x2 - x1), sy = Math.sign(y2 - y1);
          for (var k = 0; k <= l; k++) if (Math.round(x1 + sx * k) === z.x && Math.round(y1 + sy * k) === z.y) return m[i];
        }
        return null;
      }
      function zelle(e) {
        var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        var q = pt.matrixTransform(svg.getScreenCTM().inverse());
        return { x: Math.min(n, Math.max(1, Math.round(q.x + 0.4))), y: Math.min(n, Math.max(1, Math.round(q.y + 0.4))) };
      }
      function einrasten(a, b) {
        var dx = b.x - a.x, dy = b.y - a.y; if (!dx && !dy) return { x: a.x, y: a.y };
        var w = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, l = Math.max(Math.abs(dx), Math.abs(dy));
        var sx = Math.round(Math.cos(w)), sy = Math.round(Math.sin(w));
        while (l > 0 && (a.x + sx * l < 1 || a.x + sx * l > n || a.y + sy * l < 1 || a.y + sy * l > n)) l--;
        return { x: a.x + sx * l, y: a.y + sy * l };
      }
      function linie(a, b, cls) {
        var l = document.createElementNS(NS, "line");
        l.setAttribute("x1", a.x - 0.4); l.setAttribute("y1", a.y - 0.4); l.setAttribute("x2", b.x - 0.4); l.setAttribute("y2", b.y - 0.4);
        l.setAttribute("class", cls); svg.insertBefore(l, erstesText()); return l;
      }
      function aufraeumen() { if (vorschau) vorschau.remove(); if (startRect) startRect.remove(); vorschau = startRect = null; start = null; }
      svg.addEventListener("pointerdown", function (e) {
        var z = zelle(e); e.preventDefault();
        if (start) { // zweiter Klick: Ende setzen
          var ende = einrasten(start, z);
          if (ende.x !== start.x || ende.y !== start.y) linie(start, ende, "i-mark");
          aufraeumen(); return;
        }
        start = z; gezogen = false; getroffen = markeAn(z); svg.setPointerCapture(e.pointerId);
        startRect = document.createElementNS(NS, "rect");
        startRect.setAttribute("x", z.x - 0.85); startRect.setAttribute("y", z.y - 0.85); startRect.setAttribute("width", 0.9); startRect.setAttribute("height", 0.9); startRect.setAttribute("rx", 0.45);
        startRect.setAttribute("class", "i-start"); svg.insertBefore(startRect, erstesText());
      });
      svg.addEventListener("pointermove", function (e) {
        if (!start) return;
        var ende = einrasten(start, zelle(e));
        if (ende.x === start.x && ende.y === start.y) { if (vorschau) { vorschau.remove(); vorschau = null; } return; }
        gezogen = true;
        if (vorschau) vorschau.remove();
        vorschau = linie(start, ende, "i-mark i-vorschau");
      });
      svg.addEventListener("pointerup", function (e) {
        if (start && !gezogen && getroffen) { getroffen.remove(); getroffen = null; aufraeumen(); return; } // Klick auf eine Markierung entfernt sie
        if (!start || !gezogen) return; // ohne Ziehen: auf zweiten Klick warten
        var ende = einrasten(start, zelle(e));
        if (ende.x !== start.x || ende.y !== start.y) linie(start, ende, "i-mark");
        aufraeumen();
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") aufraeumen(); });
    });
    var knopf = document.getElementById("i-lsg");
    knopf.addEventListener("click", function () {
      var an = document.body.classList.toggle("zeige-lsg");
      knopf.textContent = an ? "Lösungen ausblenden" : "Lösungen einblenden";
      setTimeout(kreuzwort, 0);
    });
    document.getElementById("i-leeren").addEventListener("click", function () {
      if (!confirm("Alle Eingaben löschen?")) return;
      $$(".i-feld, .i-kw").forEach(function (f) { f.value = ""; });
      $$("[contenteditable].i-schreib, .i-schreib[contenteditable]").forEach(function (f) { f.innerHTML = ""; });
      $$(".ts-check.i-an").forEach(function (c) { c.classList.remove("i-an"); });
      $$(".ts-ss-svg .i-mark, .ts-ss-svg .i-start").forEach(function (m) { m.remove(); });
    });
  }
  function htmlInteraktiv(doc) {
    interaktivText(doc).then(function (t) {
      TS.herunterladen(new Blob([t], { type: "text/html" }), TS.dateiname(" - interaktiv.html"));
      meldung("Interaktives HTML exportiert.");
    }).catch(function (e) { meldung("HTML-Export fehlgeschlagen: " + e.message); });
  }
  // Vorschau zum Ausprobieren: dieselbe Datei wie der Export, im Fenster ueber dem Editor
  function testen(doc) {
    var dlg = document.getElementById("testfenster"), rahmen = document.getElementById("testrahmen");
    meldung("Vorschau wird erstellt …");
    interaktivText(doc).then(function (t) {
      rahmen.srcdoc = t;
      if (!dlg.open) dlg.showModal();
      meldung("");
    }).catch(function (e) { meldung("Vorschau fehlgeschlagen: " + e.message); });
  }
  function interaktivText(doc) {
    var bereich = document.getElementById("satzbereich");
    TS.seiten.setzen(doc, false, bereich, { lsgDaten: true });
    var inhalt = '<div class="' + bereich.className + '" style="' + (bereich.getAttribute("style") || "") + '">' + bereich.innerHTML + "</div>";
    bereich.innerHTML = "";
    var geo = TS.seiten.geometrie(doc.einstellungen), titel = M.esc(TS.dateiname(""));
    return ladeStile().then(function (st) {
      return "<!DOCTYPE html>\n<html lang=\"de\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<meta name=\"generator\" content=\"TERBiBLATT " + TS.VERSION + "\">\n<title>" + titel + "</title>\n" +
        "<style>" + st.katex + "</style>\n<style>" + st.blatt + "</style>\n<style>" + I_CSS + "\n@page{size:" + geo.w + "mm " + geo.h + "mm;margin:0}</style>\n</head>\n<body>\n" +
        '<div class="i-leiste"><b>' + titel + '</b><span class="i-hinweis">Zum Drucken Lösungen ausblenden</span><button id="i-lsg" class="haupt" type="button">Lösungen einblenden</button><button id="i-leeren" type="button">Alles leeren</button></div>\n' +
        '<div class="i-sperre">Drucken ist nur ohne eingeblendete Lösungen möglich. Bitte zuerst „Lösungen ausblenden“ wählen.</div>\n' +
        inhalt + "\n<script>(" + iSkript.toString() + ")();<\/script>\n</body>\n</html>\n";
    });
  }
  // ---------------------------------------------------------------- DOCX
  function ladeDocx() {
    if (window.docx) return Promise.resolve(window.docx);
    return new Promise(function (ok, fehler) {
      var s = document.createElement("script"); s.src = "vendor/docx.iife.js";
      s.onload = function () { ok(window.docx); }; s.onerror = function () { fehler(new Error("docx-Bibliothek nicht ladbar")); };
      document.head.appendChild(s);
    });
  }
  var MM = 56.6929; // twips pro mm
  function farbe(c) { return String(c || "000000").replace("#", "").toUpperCase(); }
  // SVG aus dem Satz als PNG (Stile eingebettet)
  function svgZuPng(svg) {
    var rc = svg.getBoundingClientRect(), w = Math.max(1, rc.width), h = Math.max(1, rc.height);
    var kopie = svg.cloneNode(true), orig = [svg].concat(Array.prototype.slice.call(svg.querySelectorAll("*"))), neu = [kopie].concat(Array.prototype.slice.call(kopie.querySelectorAll("*")));
    orig.forEach(function (o, i) {
      var cs = getComputedStyle(o), st = ["fill", "stroke", "stroke-width", "font-size", "font-family", "font-weight", "text-anchor", "opacity"].map(function (k) { return k + ":" + cs.getPropertyValue(k); }).join(";");
      neu[i].setAttribute("style", st);
    });
    kopie.setAttribute("width", w); kopie.setAttribute("height", h); kopie.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    var daten = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(kopie));
    return new Promise(function (ok) {
      var img = new Image();
      img.onload = function () {
        var f = 3, c = document.createElement("canvas"); c.width = Math.round(w * f); c.height = Math.round(h * f);
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { b.arrayBuffer().then(function (ab) { ok({ data: new Uint8Array(ab), w: w, h: h }); }); }, "image/png");
      };
      img.onerror = function () { ok(null); };
      img.src = daten;
    });
  }
  function bildGroesse(m) {
    return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok({ w: i.naturalWidth, h: i.naturalHeight }); }; i.onerror = function () { ok({ w: 400, h: 300 }); }; i.src = "data:" + m.typ + ";base64," + m.daten; });
  }
  function b64(s) { var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function docx(doc, lsg) {
    meldung("Word-Datei wird erstellt …");
    ladeDocx().then(function (D) { return baueDocx(D, doc, lsg); }).then(function (blob) {
      TS.herunterladen(blob, TS.dateiname(lsg ? " - Loesung.docx" : ".docx")); meldung("DOCX exportiert (bearbeitbare Annäherung).");
    }).catch(function (e) { console.error(e); meldung("DOCX-Export fehlgeschlagen: " + e.message); });
  }
  function baueDocx(D, doc, lsg) {
    var e = doc.einstellungen, geo = TS.seiten.geometrie(e), akzent = farbe(TS.seiten.FARBEN[e.farbe] || e.farbe), lsgFarbe = e.farbe === "gruen" ? "C53030" : "2F855A";
    var basis = e.schrift === "grundschule" ? 28 : /folie/.test(e.seitenformat) ? 32 : 22;
    var font = e.schrift === "serifen" ? "Palatino Linotype" : e.schrift === "grundschule" ? "Century Gothic" : "Arial";
    var breiteMm = geo.w - geo.l - geo.r;
    var bereich = document.getElementById("satzbereich");
    var satz = TS.seiten.setzen(doc, lsg, bereich), ctx = satz.ctx;
    var bilder = {}, warte = [];
    // alle SVGs und Bilder vorab aufbereiten
    MO.jedeListe(doc, function (b) {
      var el = bereich.querySelector('[data-block="' + b.id + '"]');
      if (el) Array.prototype.forEach.call(el.querySelectorAll("svg"), function (s, i) {
        if (s.closest(".katex") || s.closest(".ts-check") || s.classList.contains("ts-niveau")) return;
        warte.push(svgZuPng(s).then(function (p) { if (p) bilder[b.id + ":" + i] = p; }));
      });
      if (b.typ === "bild" && doc.medien[b.medium]) {
        var bm = doc.medien[b.medium], bz = TS.bilder.gueltig(b.zuschnitt) ? b.zuschnitt : null;
        // Zuschnitt und Skizzen (SVG) werden als Bild gerechnet, sonst geht das Original hinein
        if (bz || TS.bilder.istSvg(bm)) warte.push(TS.bilder.fuerDocx(bm, bz).then(function (g) { if (g) bilder[b.id] = g; }));
        else warte.push(bildGroesse(bm).then(function (g) { bilder[b.id] = g; }));
      }
    });
    return Promise.all(warte).then(function () {
      bereich.innerHTML = "";
      var Px = D.Paragraph, Tr = D.TextRun, AL = D.AlignmentType, BS = D.BorderStyle, WT = D.WidthType;
      var KEIN = { style: BS.NONE, size: 0, color: "FFFFFF" };
      var OHNE = { top: KEIN, bottom: KEIN, left: KEIN, right: KEIN, insideHorizontal: KEIN, insideVertical: KEIN };
      function linie(c, s) { return { style: BS.SINGLE, size: s || 4, color: c || "000000" }; }
      function hp(fak) { return Math.round(basis * (fak || 1)); }
      // ---------- Markup -> Runs
      function runs(text, stil, rc) {
        stil = stil || {}; rc = rc || {};
        var out = [], s = M.anmNorm(text), re = /\*\*([^*]+)\*\*|(^|[^\w\\])_([^_\n]+)_(?!\w)|\$([^$\n]+)\$|\[\[([^\]]+)\]\]|\{\{([^|}]*)\|([^}]*)\}\}|`([^`]+)`/g, m, pos = 0;
        function txt(t, st) { if (!t) return; t.split("\n").forEach(function (z, i) { out.push(new Tr(Object.assign({ text: z, break: i ? 1 : 0, size: hp(st.gr), font: st.mono ? "Consolas" : undefined }, st.run || {}, { bold: st.bold, italics: st.italics, color: st.color, superScript: st.sup }))); }); }
        while ((m = re.exec(s))) {
          var vor = s.slice(pos, m.index) + (m[2] || "");
          txt(vor, stil);
          if (m[1] != null) out = out.concat(runs(m[1], Object.assign({}, stil, { bold: true }), rc));
          else if (m[3] != null) out = out.concat(runs(m[3], Object.assign({}, stil, { italics: true }), rc));
          else if (m[4] != null) txt(texText(m[4]), Object.assign({}, stil, { italics: true, run: { font: "Cambria Math" } }));
          else if (m[5] != null) {
            if (lsg) out.push(new Tr({ text: "\u00a0" + M.klartext(m[5]) + "\u00a0", underline: {}, color: lsgFarbe, size: hp(stil.gr) }));
            else out.push(new Tr({ text: new Array(Math.max(10, Math.round(m[5].length * 1.6))).join("\u00a0"), underline: {}, size: hp(stil.gr) }));
          } else if (m[7] != null) {
            if (rc.anm) { rc.anm.push({ lemma: m[6], text: m[7] }); out.push(new Tr({ text: String(rc.anm.length), superScript: true, color: akzent, size: hp(stil.gr) })); }
          } else if (m[8] != null) txt(m[8], Object.assign({}, stil, { mono: true }));
          pos = m.index + m[0].length;
        }
        txt(s.slice(pos), stil);
        return out;
      }
      function texText(t) {
        return t.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)").replace(/\\cdot/g, "·").replace(/\\sqrt\{([^}]*)\}/g, "√($1)").replace(/\\pi/g, "π")
          .replace(/\\(left|right)/g, "").replace(/\\[a-zA-Z]+/g, "").replace(/[{}]/g, "").replace(/\s+/g, " ");
      }
      function absaetze(text, opt, rc) {
        opt = opt || {};
        return M.absaetze(text).map(function (a) {
          return new Px(Object.assign({ children: runs(a.trim(), opt.stil, rc), spacing: { after: 100 }, alignment: opt.align || AL.JUSTIFIED }, opt.p || {}));
        });
      }
      var EINZUG = 0;
      function p(t, o) {
        o = Object.assign({}, o || {});
        if (EINZUG) o.indent = Object.assign({}, o.indent || {}, { left: ((o.indent && o.indent.left) || 0) + EINZUG });
        return new Px(Object.assign({ children: Array.isArray(t) ? t : [new Tr({ text: t || "", size: hp() })] }, o));
      }
      function box(kinder, o) {
        o = o || {};
        var ez = EINZUG; EINZUG = 0;
        try { return new D.Table({ width: { size: 100, type: WT.PERCENTAGE }, indent: ez ? { size: ez, type: WT.DXA } : undefined, borders: Object.assign({}, OHNE, o.rand || {}),
          rows: [new D.TableRow({ children: [new D.TableCell({ children: kinder.length ? kinder : [p("")], shading: o.bg ? { fill: o.bg, type: D.ShadingType.CLEAR, color: "auto" } : undefined,
            margins: { top: 80, bottom: 80, left: o.links || 140, right: 140 }, borders: o.zellrand })] })] }); } finally { EINZUG = ez; }
      }
      function leerzeile(h) { return p("", { spacing: { before: 0, after: 0, line: Math.round(h * MM), lineRule: D.LineRuleType ? D.LineRuleType.EXACT : "exact" } }); }
      function bildRun(key, breite) {
        var b = bilder[key]; if (!b) return null;
        var maxPx = breite / 25.4 * 96, f = Math.min(1, maxPx / b.w);
        return new D.ImageRun({ type: "png", data: b.data, transformation: { width: Math.round(b.w * f), height: Math.round(b.h * f) } });
      }
      function svgAbsaetze(b, breite, al) {
        var out = [];
        for (var i = 0; i < 4; i++) { var r = bildRun(b.id + ":" + i, breite); if (r) out.push(p([r], { alignment: al || AL.CENTER, spacing: { after: 80 } })); }
        return out;
      }
      function kaestchen(an) { return lsg && an ? "☒" : "☐"; }
      function anmListe(anm) {
        return anm.map(function (a, i) { return p([new Tr({ text: (i + 1) + "\t", bold: true, color: akzent, size: hp(0.91) })].concat(a.lemma ? [new Tr({ text: a.lemma + ": ", italics: true, size: hp(0.91) })] : []).concat(runs(a.text, { gr: 0.91 })), { tabStops: [{ type: D.TabStopType.LEFT, position: 400 }], indent: { left: 400, hanging: 400 } }); });
      }
      // Dramensatz (ab 0.6.0): Sprecher | Tab | Vers | rechter Tab | Verszahl; Regie kursiv eingerueckt
      function dramaAbsaetze(b, breite, anm) {
        var sw = Math.round((+b.sprecherbreite >= 0 && b.sprecherbreite !== "" ? +b.sprecherbreite : 23) * MM), rechts = Math.round(breite * MM) - 500;
        var nr = Math.round(+b.start || 1) - 1, mod = +b.zeilen || 0, vor = "";
        var sp = { spacing: { after: 0, line: Math.round(240 * (parseFloat(b.zeilenabstand) || 1) * 1.05) } };
        return M.drama(b.text).map(function (z) {
          if (z.art === "regie") return p(runs(z.text, { italics: true }, { anm: anm }), Object.assign({ indent: { left: sw } }, sp));
          var kinder = [new Tr({ text: z.sprecher, smallCaps: true, size: hp() }), new Tr({ text: "\t", size: hp() })];
          if (z.anti) kinder.push(new Tr({ text: vor.replace(/[^\s]/g, "\u00a0").replace(/\s/g, "\u00a0"), size: hp() }));
          kinder = kinder.concat(runs(z.text, {}, { anm: anm }));
          if (!z.anti) { nr++; vor = M.klartext(z.text); if (mod > 0 && nr % mod === 0) kinder.push(new Tr({ text: "\t" + nr, size: hp(0.7), color: "777777" })); }
          return p(kinder, Object.assign({ tabStops: [{ type: D.TabStopType.LEFT, position: sw }, { type: D.TabStopType.RIGHT, position: rechts }], indent: { left: sw, hanging: sw } }, sp));
        });
      }
      function tabelle(zeilen, o) {
        o = o || {};
        var ez = EINZUG; EINZUG = 0;
        try { return new D.Table({ width: { size: 100, type: WT.PERCENTAGE }, indent: ez ? { size: ez, type: WT.DXA } : undefined, rows: zeilen.map(function (z, ri) {
          return new D.TableRow({ tableHeader: o.kopf && ri === 0, children: z.map(function (c) {
            return new D.TableCell({ children: Array.isArray(c) ? c : [p(runs(c, { bold: o.kopf && ri === 0 }), { alignment: o.mitte ? AL.CENTER : AL.LEFT })], shading: o.kopf && ri === 0 ? { fill: "E8F0EC", type: D.ShadingType.CLEAR, color: "auto" } : undefined,
              margins: { top: 40, bottom: 40, left: 80, right: 80 } });
          }) });
        }) }); } finally { EINZUG = ez; }
      }
      // ---------- Bausteine
      function block(b, breite) {
        if (!TS.bloecke.sichtbar(b, ctx)) return [];
        var anm = [], k = [];
        switch (b.typ) {
          case "kopf":
            if (b.angaben !== false) k.push(p([new Tr({ text: (b.name !== false ? "Name: ________________________" : "") + (b.klasse ? "\tKlasse: " + b.klasse : "\t") + "\tDatum: " + (b.datum === "heute" ? new Date().toLocaleDateString("de-DE") : (b.datum || "____________")), size: hp() })],
              { tabStops: [{ type: D.TabStopType.CENTER, position: Math.round(breite * MM * 0.62) }, { type: D.TabStopType.RIGHT, position: Math.round(breite * MM) }], spacing: { after: 160 } }));
            if (b.fach) k.push(p([new Tr({ text: b.fach.toUpperCase(), bold: true, color: akzent, size: hp(0.91) })], { spacing: { after: 0 } }));
            k.push(p(runs(b.titel, { bold: true, gr: 1.57 }), { border: { bottom: linie(akzent, 12) }, spacing: { after: 160 } }));
            return k;
          case "deckblatt":
            k.push(leerzeile(25));
            if (e.schule) k.push(p([new Tr({ text: e.schule, bold: true, size: hp(1.09) })], { alignment: AL.CENTER, spacing: { after: 300 } }));
            k.push(p(runs(b.titel, { bold: true, gr: 2.26 }), { alignment: AL.CENTER, border: { top: linie(akzent, 12), bottom: b.thema ? undefined : linie(akzent, 12) } }));
            if (b.thema) k.push(p(runs(b.thema, { gr: 1.31 }), { alignment: AL.CENTER, border: { bottom: linie(akzent, 12) }, spacing: { after: 400 } }));
            [["Kurs", b.kurs], ["Fach", b.fach], ["Datum", b.datum === "heute" ? new Date().toLocaleDateString("de-DE") : b.datum], ["Bearbeitungszeit", b.dauer], ["Hilfsmittel", b.hilfsmittel], ["Lehrkraft", b.lehrkraft]].forEach(function (r) {
              if (r[1]) k.push(p([new Tr({ text: r[0] + "\t", bold: true, size: hp(1.09) })].concat(runs(r[1], { gr: 1.09 })), { tabStops: [{ type: D.TabStopType.LEFT, position: 2800 }], indent: { left: 1400 } }));
            });
            k.push(leerzeile(18)); k.push(p([new Tr({ text: "Name: ____________________________________", size: hp(1.09) })], { alignment: AL.CENTER }));
            k.push(p([new D.PageBreak()]));
            return k;
          case "titel": return [p(runs(b.text, { bold: true, gr: 1.31, color: akzent }), { spacing: { before: 120, after: 80 } })];
          case "abschnitt": return [p(runs(b.text, { bold: true, gr: 1.09 }), { border: { bottom: linie(akzent, 6) }, spacing: { before: 200, after: 100 } })];
          case "text": return absaetze(b.text);
          case "trennlinie": return [p("", { border: { bottom: linie("888888", 4) } })];
          case "abstand": return [leerzeile(+b.hoehe || 5)];
          case "neueseite": return [p([new D.PageBreak()])];
          case "aufgabe": {
            var nr = ctx.nr[b.id] || "?", pkt = MO.gesetzt(b.punkte) || MO.autoPunkte(b, ctx.auto) > 0 ? (lsg ? "" : "____ / ") + A.zahl(MO.aufgabePunkte(b, ctx.auto)) + " P." : "";
            var niv = +b.niveau > 0 ? "●●●".slice(0, +b.niveau) + "○○○".slice(0, 3 - b.niveau) + "  " : "";
            var abs = M.absaetze(b.text || "");
            var erst = [new Tr({ text: String(nr) + "\t", bold: true, color: akzent, size: hp() })].concat(b.titel ? [new Tr({ text: M.klartext(b.titel), bold: true, size: hp() }), new Tr({ text: "", break: 1 })] : []).concat(runs((abs[0] || "").trim()));
            if (pkt || niv) erst.push(new Tr({ text: "\t" + niv + pkt, size: hp(0.91), color: niv && !pkt ? akzent : undefined }));
            k.push(p(erst, { tabStops: [{ type: D.TabStopType.LEFT, position: 510 }, { type: D.TabStopType.RIGHT, position: Math.round(breite * MM) }], indent: { left: 510, hanging: 510 }, spacing: { before: 160, after: 80 } }));
            abs.slice(1).forEach(function (a) { k.push(p(runs(a.trim()), { indent: { left: 510 }, spacing: { after: 80 } })); });
            (b.inhalt || []).forEach(function (c) { k = k.concat(eingerueckt(function () { return block(c, breite - 9); }, 510)); });
            var teile = (b.teile || []).slice();
            if (b.mischen && teile.length > 1) TS.zufall.fuer(doc, b, "mischen").mischen(teile);
            teile.forEach(function (t, i) {
              var tabs = M.absaetze(t.text || "");
              k.push(p([new Tr({ text: String.fromCharCode(97 + i) + ")\t", bold: true, size: hp() })].concat(MO.gesetzt(t.punkte) || MO.autoPunkte(t, ctx.auto) > 0 ? [new Tr({ text: "(" + A.zahl(MO.gesetzt(t.punkte) ? t.punkte : MO.teilPunkte(t, ctx.auto)) + " P.) ", color: "777777", size: hp(0.91) })] : []).concat(runs((tabs[0] || "").trim())),
                { tabStops: [{ type: D.TabStopType.LEFT, position: 850 }], indent: { left: 850, hanging: 340 }, spacing: { before: 60, after: 60 } }));
              tabs.slice(1).forEach(function (a) { k.push(p(runs(a.trim()), { indent: { left: 850 } })); });
              (t.inhalt || []).forEach(function (c) { k = k.concat(eingerueckt(function () { return block(c, breite - 15); }, 850)); });
            });
            return k;
          }
          case "hinweis": return [box([p(runs(M.klartext(b.titel || "Hinweis"), { bold: true, color: akzent }))].concat(absaetze(b.text)), { bg: "EEF5F1", rand: { left: linie(akzent, 24) }, links: 280 }), p("")];
          case "definition": return [box([p([new Tr({ text: "Definition" + (b.begriff ? ": " + M.klartext(b.begriff) : ""), bold: true, color: "FFFFFF", size: hp() })], { shading: { fill: akzent, type: D.ShadingType.CLEAR, color: "auto" } })].concat(absaetze(b.text)),
            { rand: { top: linie(akzent, 8), bottom: linie(akzent, 8), left: linie(akzent, 8), right: linie(akzent, 8) } }), p("")];
          case "klebezettel": return [box(absaetze(b.text, { align: AL.LEFT }), { bg: "FFF3B0" }), p("")];
          case "sprechblase": return [box(absaetze(b.text, { align: AL.LEFT }), { rand: { top: linie("555555", 8), bottom: linie("555555", 8), left: linie("555555", 8), right: linie("555555", 8) } }), p("")];
          case "zitat": return [box(absaetze(b.text, { stil: { italics: true } }).concat(b.autor ? [p("— " + M.klartext(b.autor), { alignment: AL.RIGHT })] : []), { rand: { left: linie(akzent, 24) }, links: 280 }), p("")];
          case "loesung":
            if (lsg) return [box(absaetze(b.text, { stil: { color: lsgFarbe } }), { bg: "FBEDED", rand: { left: linie(lsgFarbe, 24) }, links: 280 })];
            if (+b.linien > 0) return linienAbs(+b.linien, 9);
            return b.platz ? [leerzeile(parseFloat(b.platz))] : [];
          case "linien": return lsgOder(b, function () { return linienAbs(+b.anzahl || 0, +b.abstand || 9); });
          case "schreiblinien": return lsgOder(b, function () { return linienAbs((+b.anzahl || 0) * 2, (+b.hoehe || 5) * 1.5); });
          case "notenlinien": return lsgOder(b, function () { var o = []; for (var i = 0; i < (+b.anzahl || 0); i++) { o.push(leerzeile(4)); for (var j = 0; j < 4; j++) o.push(p("", { border: { bottom: linie("444444", 4) }, spacing: { after: 0, line: Math.round((+b.abstand || 2) * MM), lineRule: "exact" } })); } return o; });
          case "karo": return lsgOder(b, function () {
            var kk = +b.kaestchen || 5, n = Math.floor(breite / kk), m = Math.max(1, Math.round((+b.hoehe || 40) / kk)), zeilen = [];
            for (var i = 0; i < m; i++) { var c = []; for (var j = 0; j < n; j++) c.push(new D.TableCell({ children: [p("", { spacing: { after: 0, line: Math.round(kk * MM * 0.9), lineRule: "exact" } })], width: { size: Math.round(kk * MM), type: WT.DXA }, borders: { top: linie("BBBBBB", 2), bottom: linie("BBBBBB", 2), left: linie("BBBBBB", 2), right: linie("BBBBBB", 2) } })); zeilen.push(new D.TableRow({ height: { value: Math.round(kk * MM), rule: "exact" }, children: c })); }
            return [new D.Table({ rows: zeilen, layout: D.TableLayoutType ? D.TableLayoutType.FIXED : undefined, indent: EINZUG ? { size: EINZUG, type: WT.DXA } : undefined }), p("")];
          });
          case "leerfeld": return lsgOder(b, function () { return [box([leerzeile(+b.hoehe || 30)], { rand: { top: linie("888888"), bottom: linie("888888"), left: linie("888888"), right: linie("888888") } }), p("")]; });
          case "luecken": {
            var woerter = []; String(b.text || "").replace(/\[\[([^\]]+)\]\]/g, function (_, w) { woerter.push(w); });
            k = absaetze(b.text, { align: AL.LEFT, p: { spacing: { after: 100, line: 420 } } });
            if (b.wortliste && woerter.length) k.push(box([p(TS.zufall.fuer(doc, b, "wortliste").mischen(woerter.slice()).map(M.klartext).join("   •   "), { alignment: AL.CENTER })], { bg: "EEF5F1" }));
            return k;
          }
          case "kurzantwort": {
            var ra = TS.bloecke.kurzantwortRaster(doc, b), mitNr = b.nummerierung !== "keine";
            var lang = ra.eintraege.reduce(function (m, x) { return Math.max(m, M.klartext(x[0] || "").length); }, 1);
            var gesamt = breite, vbMm = parseFloat(String(b.vorgabebreite || "").replace(",", ".")) || Math.min(60, lang * 2.1 + 3), spB = (gesamt - 4 * (ra.spalten - 1)) / ra.spalten;
            var wNr = mitNr ? 7 : 0, wLin = Math.max(12, spB - wNr - vbMm - 4), tw = function (mm) { return Math.round(mm * 56.7); };
            var ZB = { top: KEIN, bottom: KEIN, left: KEIN, right: KEIN }, breiten = [];
            for (var si = 0; si < ra.spalten; si++) { if (mitNr) breiten.push(tw(wNr)); breiten.push(tw(vbMm), tw(wLin)); if (si < ra.spalten - 1) breiten.push(tw(4)); }
            var ezKa = EINZUG; EINZUG = 0; // Absaetze in Zellen nicht zusaetzlich einruecken
            var zeilen = ra.zeilen.map(function (zl) {
              var zellen = [];
              zl.forEach(function (x, ci) {
                var cell = function (kinder, mm, rand) { return new D.TableCell({ width: { size: tw(mm), type: WT.DXA }, borders: rand || ZB, verticalAlign: D.VerticalAlign ? D.VerticalAlign.BOTTOM : undefined, margins: { top: 0, bottom: 20, left: 40, right: 40 }, children: [p(kinder, { spacing: { before: Math.round(((+b.abstand || 9) - 5) * MM), after: 0 } })] }); };
                if (mitNr) zellen.push(cell(x ? [new Tr({ text: x.nr, bold: true, size: hp() })] : [], wNr));
                zellen.push(cell(x ? runs(x.vorgabe) : [], vbMm));
                zellen.push(cell(x && lsg ? runs(x.loesung, { color: lsgFarbe }) : [], wLin, x ? Object.assign({}, ZB, { bottom: linie("000000", 4) }) : ZB));
                if (ci < zl.length - 1) zellen.push(cell([], 4));
              });
              return new D.TableRow({ children: zellen });
            });
            EINZUG = ezKa;
            return [new D.Table({ width: { size: breiten.reduce(function (a, c) { return a + c; }, 0), type: WT.DXA }, columnWidths: breiten, layout: D.TableLayoutType ? D.TableLayoutType.FIXED : undefined,
              indent: EINZUG ? { size: EINZUG, type: WT.DXA } : undefined, borders: OHNE, rows: zeilen }), p("")];
          }
          case "auswahl": return (b.optionen || []).map(function (o) { return p([new Tr({ text: kaestchen(o.richtig) + "  ", color: lsg && o.richtig ? lsgFarbe : undefined, size: hp() })].concat(runs(o.text)), { spacing: { after: 40 } }); });
          case "wahrfalsch": return [tabelle([["", "wahr", "falsch"]].concat((b.aussagen || []).map(function (a) { return [a.text, kaestchen(a.wahr), kaestchen(!a.wahr)]; })), { kopf: true }), p("")];
          case "zuordnung": {
            var paare = b.paare || [], pm = TS.zufall.fuer(doc, b, "zuordnung").perm(paare.length);
            return [tabelle(paare.map(function (_, pos) {
              var rechts = paare[pm[pos]][1] + (lsg ? "  [→ " + (pm[pos] + 1) + "]" : "");
              return [[p(runs((pos + 1) + "  " + paare[pos][0]), { alignment: AL.RIGHT })], "●            ●", rechts];
            }), { mitte: false }), p("")];
          }
          case "reihenfolge": {
            var st = b.schritte || [], pr = TS.zufall.fuer(doc, b, "reihenfolge").perm(st.length);
            return pr.map(function (i) { return p([new Tr({ text: "[ " + (lsg ? i + 1 : "  ") + " ]  ", color: lsgFarbe, bold: true, size: hp() })].concat(runs(st[i]))); });
          }
          case "kreuzwort": {
            k = svgAbsaetze(b, breite);
            var kw = TS.raetsel.kreuzwort(b.woerter || []);
            if (kw) [["h", "Waagerecht"], ["v", "Senkrecht"]].forEach(function (r) {
              var l = kw.gesetzt.filter(function (x) { return x.dir === r[0]; }); if (!l.length) return;
              k.push(p([new Tr({ text: r[1], bold: true, size: hp() })]));
              l.forEach(function (x) { k.push(p([new Tr({ text: x.nr + "\t", bold: true, color: akzent, size: hp() })].concat(runs(x.w.hinweis || x.w.text)), { tabStops: [{ type: D.TabStopType.LEFT, position: 400 }], indent: { left: 400, hanging: 400 }, spacing: { after: 0 } })); });
            });
            return k;
          }
          case "suchsel": return svgAbsaetze(b, breite).concat([p((b.woerter || []).map(function (w) { return w.hinweis || w.wort; }).join("   •   "), { alignment: AL.CENTER })]);
          case "quelle": case "info": case "uebersetzung": {
            var titel = b.typ === "quelle" ? "M" + (ctx.quellenr[b.id] || "?") + (b.titel ? ": " + M.klartext(b.titel) : "") : M.klartext(b.titel || "");
            var innen = (titel ? [p([new Tr({ text: titel, bold: true, size: hp() })])] : []).concat(b.drama ? dramaAbsaetze(b, breite, anm) : absaetze(b.text, { p: { spacing: { after: 80, line: Math.round(240 * (parseFloat(b.zeilenabstand) || 1) * 1.1) } } }, { anm: anm }));
            innen = innen.concat(anmListe(anm));
            if (b.nachweis) innen.push(p([new Tr({ text: M.klartext(b.nachweis), size: hp(0.73), color: "777777" })], { alignment: AL.RIGHT }));
            if (b.typ === "uebersetzung") return innen.map(function (x) { return x; });
            return [box(innen, b.typ === "quelle" ? { bg: "F4F4F4", rand: { left: linie("A0A0A0", 24) }, links: 280 } : { bg: "EFEFEF" }), p("")];
          }
          case "code": {
            var zz = String(b.code || "").replace(/\t/g, "    ").split("\n"), start = +b.start || 1;
            var cz = zz.map(function (z, i) {
              var teile = [], re2 = /§(.*?)§/g, mm, ps = 0;
              if (b.zeilennummern !== false) teile.push(new Tr({ text: String(start + i).padStart(3, " ") + "  ", font: "Consolas", color: "999999", size: hp(0.8) }));
              while ((mm = re2.exec(z))) {
                teile.push(new Tr({ text: z.slice(ps, mm.index), font: "Consolas", size: hp(0.91) }));
                teile.push(new Tr({ text: lsg ? " " + mm[1] + " " : new Array(Math.max(6, mm[1].length + 2) + 1).join("\u00a0"), font: "Consolas", underline: {}, color: lsg ? lsgFarbe : undefined, size: hp(0.91) }));
                ps = mm.index + mm[0].length;
              }
              teile.push(new Tr({ text: z.slice(ps), font: "Consolas", size: hp(0.91) }));
              return p(teile, { spacing: { after: 0 }, alignment: AL.LEFT });
            });
            if (b.titel) cz.unshift(p([new Tr({ text: M.klartext(b.titel), bold: true, color: "FFFFFF", size: hp(0.91) })], { shading: { fill: akzent, type: D.ShadingType.CLEAR, color: "auto" } }));
            return [box(cz, { bg: "F4F4F4", rand: { left: linie(akzent, 24) }, links: 200 }), p("")];
          }
          case "bild": {
            var m = doc.medien[b.medium], g = bilder[b.id];
            if (m && g) {
              var maxPx = breite * Math.min(1, +b.groesse || 1) / 25.4 * 96, f2 = Math.min(1, maxPx / g.w);
              var typ = g.typ || (/png/.test(m.typ) ? "png" : /gif/.test(m.typ) ? "gif" : /bmp/.test(m.typ) ? "bmp" : "jpg");
              k.push(p([new D.ImageRun({ type: typ, data: g.data || b64(m.daten), transformation: { width: Math.round(g.w * f2), height: Math.round(g.h * f2) } })], { alignment: AL.CENTER }));
            }
            if (b.titel) k.push(p(runs(b.titel, { gr: 0.91 }), { alignment: AL.CENTER }));
            var ang = TS.bloecke.bildangabe(b); if (ang) k.push(p([new Tr({ text: ang, size: hp(0.73), color: "777777" })], { alignment: AL.CENTER }));
            return k;
          }
          case "bildnachweise": return ctx.nachweise.length ? [p([new Tr({ text: "Bildnachweise", bold: true, size: hp(0.82) })])].concat(ctx.nachweise.map(function (n) { return p([new Tr({ text: "Abb. " + n.nr + "\t" + (n.titel ? M.klartext(n.titel) + ": " : "") + n.angabe, size: hp(0.82) })], { tabStops: [{ type: D.TabStopType.LEFT, position: 800 }] }); })) : [];
          case "tabelle": {
            var z = b.zellen || [], n = Math.max.apply(null, z.map(function (r) { return r.length; }).concat([1]));
            k.push(tabelle(z.map(function (r) { var c = r.slice(); while (c.length < n) c.push(""); return c; }), { kopf: !!b.kopfzeile }));
            if (b.beschriftung || b.titel) k.push(p([new Tr({ text: b.beschriftung ? "Tabelle " + (ctx.tabnr[b.id] || "?") + (b.titel ? ": " : "") : "", bold: true, size: hp(0.91) })].concat(runs(b.titel || "", { gr: 0.91 })), { alignment: AL.CENTER }));
            return k;
          }
          case "qr": {
            k = svgAbsaetze(b, +b.groesse || 25);
            var txt = b.erklaerung ? (e.anrede === "sie" ? "Scannen Sie den QR-Code mit der Kamera Ihres Handys oder Tablets." : "Scanne den QR-Code mit der Kamera deines Handys oder Tablets.") : b.text;
            if (txt) k = k.concat(absaetze(txt, { align: AL.CENTER }));
            return k;
          }
          case "formel": return [p([new D.Math({ children: [new D.MathRun(texText(b.latex || ""))] })], { alignment: AL.CENTER })];
          case "graph": case "zahlenstrahl": case "koordinatensystem": return svgAbsaetze(b, breite);
          case "glueckauf": {
            var al = b.ausrichtung === "links" ? AL.LEFT : b.ausrichtung === "rechts" ? AL.RIGHT : AL.CENTER;
            if (b.oben) k.push(p(runs(b.oben, { bold: true }), { alignment: al }));
            svgAbsaetze(b, +b.groesse || 22, al).forEach(function (x) { k.push(x); });
            if (b.text) k.push(p(runs(b.text, { bold: true, italics: true }), { alignment: al }));
            return k;
          }
          case "wertetabelle": {
            var xs = A.werteliste(b.xwerte), fn = null; try { fn = A.compile(b.funktion); } catch (er) { }
            return [tabelle([["x"].concat(xs.map(A.zahl)), [texText(b.name || "y")].concat(xs.map(function (x) { if (!lsg || !fn) return ""; var y = fn(x); return isFinite(y) ? A.zahl(y) : "–"; }))], { mitte: true }), p("")];
          }
          case "rechnen": {
            var r = TS.zufall.fuer(doc, b, "rechnen"), arten = ["plus", "minus", "mal", "geteilt"], liste = [], bis = Math.max(3, +b.bis || 100), fak = Math.max(2, +b.faktor || 10);
            for (var i = 0; i < (+b.anzahl || 0); i++) {
              var art = b.art === "gemischt" ? arten[r.ganz(0, 3)] : b.art, a, c, er, op;
              if (art === "minus") { a = r.ganz(2, bis); c = r.ganz(1, a - 1); er = a - c; op = "−"; } else if (art === "mal") { a = r.ganz(2, fak); c = r.ganz(2, fak); er = a * c; op = "·"; }
              else if (art === "geteilt") { c = r.ganz(2, fak); er = r.ganz(2, fak); a = c * er; op = ":"; } else { er = r.ganz(2, bis); a = r.ganz(1, er - 1); c = er - a; op = "+"; }
              liste.push(a + " " + op + " " + c + " = " + (lsg ? er : "______"));
            }
            var sp = Math.max(1, +b.spalten || 2), zeilen = [];
            for (i = 0; i < liste.length; i += sp) { var zl = liste.slice(i, i + sp); while (zl.length < sp) zl.push(""); zeilen.push(zl); }
            return [new D.Table({ width: { size: 100, type: WT.PERCENTAGE }, borders: OHNE, rows: zeilen.map(function (zl) { return new D.TableRow({ children: zl.map(function (c) { return new D.TableCell({ borders: OHNE, children: [p(c, { spacing: { before: 120 } })] }); }) }); }) }), p("")];
          }
          case "erwartungshorizont": {
            var summe = 0, zs = [["Aufg.", "Erwartete Leistung", "max.", "erreicht"]];
            ctx.erwartungen.forEach(function (x) { summe += MO.zahl(x.punkte); zs.push([x.label, x.text, String(x.punkte).trim() ? A.zahl(x.punkte) : "", ""]); });
            zs.push(["", "**Summe**", "**" + A.zahl(summe) + "**", ""]);
            return [tabelle(zs, { kopf: true }), p("")];
          }
          case "punktefeld": return [box([p("Punkte: ______ / " + A.zahl(ctx.gesamt) + "\tNote: __________\tUnterschrift: ____________________", { tabStops: [{ type: D.TabStopType.CENTER, position: Math.round(breite * MM * 0.4) }, { type: D.TabStopType.RIGHT, position: Math.round(breite * MM - 300) }], spacing: { before: 200, after: 120 } })], { rand: { top: linie("777777", 8), bottom: linie("777777", 8), left: linie("777777", 8), right: linie("777777", 8) } })];
          case "notenspiegel": {
            var hilfs = document.createElement("div"); hilfs.appendChild(TS.bloecke.zusammensetzen(TS.bloecke.render(b, ctx)));
            var trs = hilfs.querySelectorAll("tr"), rows = Array.prototype.map.call(trs, function (tr) { return Array.prototype.map.call(tr.children, function (c) { return c.textContent; }); });
            return [tabelle(rows, { mitte: true }), p("")];
          }
        }
        return [];
        function lsgOder(b2, fn2) { return lsg && b2.loesung && String(b2.loesung).trim() ? [box(absaetze(b2.loesung, { stil: { color: lsgFarbe } }), { bg: "FBEDED", rand: { left: linie(lsgFarbe, 24) }, links: 280 })] : fn2(); }
        function linienAbs(n2, h2) { var o = []; for (var i2 = 0; i2 < n2; i2++) o.push(p("", { border: { bottom: linie("888888", 4) }, spacing: { after: 0, line: Math.round(h2 * MM), lineRule: "exact" } })); return o.concat([p("", { spacing: { after: 60 } })]); }
      }
      // Kindbloecke einer Aufgabe eingerueckt setzen: p() und box() lesen EINZUG
      function eingerueckt(fn, twips) { var alt = EINZUG; EINZUG += twips; try { return fn(); } finally { EINZUG = alt; } }
      // ---------- Zeilen
      var kinder = [];
      doc.zeilen.forEach(function (z) {
        var bl = z.bloecke.filter(function (b) { return TS.bloecke.sichtbar(b, ctx); });
        if (!bl.length) return;
        if (bl.length === 1 && bl[0].breite === 8) { kinder = kinder.concat(block(bl[0], breiteMm)); return; }
        var spalte = 1, zellen = [], spMm = (breiteMm + 4) / 8;
        bl.forEach(function (b) {
          if (b.spalte > spalte) zellen.push(new D.TableCell({ borders: OHNE, width: { size: Math.round((b.spalte - spalte) * spMm * MM), type: WT.DXA }, children: [p("")] }));
          var inh = block(b, b.breite * spMm - 4);
          zellen.push(new D.TableCell({ borders: OHNE, width: { size: Math.round(b.breite * spMm * MM), type: WT.DXA }, margins: { left: 60, right: 60 }, children: (inh.length ? inh : [p("")]).concat(inh.length && inh[inh.length - 1] instanceof D.Table ? [p("")] : []) }));
          spalte = b.spalte + b.breite;
        });
        if (spalte <= 8) zellen.push(new D.TableCell({ borders: OHNE, width: { size: Math.round((9 - spalte) * spMm * MM), type: WT.DXA }, children: [p("")] }));
        kinder.push(new D.Table({ width: { size: Math.round(breiteMm * MM), type: WT.DXA }, borders: OHNE, rows: [new D.TableRow({ children: zellen })] }));
        kinder.push(p("", { spacing: { after: 60 } }));
      });
      // ---------- Kopf und Fuss
      var kopfAbs = [];
      if (e.schule) {
        kopfAbs.push(p([new Tr({ text: e.schule, bold: true, size: 18 }), new Tr({ text: "\t" + (lsg ? "Lösungsblatt" : ""), bold: true, color: lsgFarbe, size: 18 }), new Tr({ text: "\t" + (e.schuljahr ? "Schuljahr " + e.schuljahr : ""), size: 18 })],
          { tabStops: [{ type: D.TabStopType.CENTER, position: Math.round(breiteMm * MM / 2) }, { type: D.TabStopType.RIGHT, position: Math.round(breiteMm * MM) }], spacing: { after: 0 } }));
        kopfAbs.push(p([new Tr({ text: e.kurs || "", size: 18 }), new Tr({ text: "\t\t" + (e.kopfrechts || ""), size: 18 })], { tabStops: [{ type: D.TabStopType.CENTER, position: Math.round(breiteMm * MM / 2) }, { type: D.TabStopType.RIGHT, position: Math.round(breiteMm * MM) }], border: { bottom: linie("AAAAAA", 4) } }));
      } else if (lsg) kopfAbs.push(p([new Tr({ text: "Lösungsblatt", bold: true, color: lsgFarbe, size: 18 })], { alignment: AL.RIGHT }));
      var fussText = (ctx.fuss || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
      var fuss = p([new Tr({ text: fussText + "\t", size: 18, color: "777777" }), new Tr({ children: ["Seite ", D.PageNumber.CURRENT, "/", D.PageNumber.TOTAL_PAGES], size: 18, color: "777777" })], { tabStops: [{ type: D.TabStopType.RIGHT, position: Math.round(breiteMm * MM) }] });
      var dokument = new D.Document({
        creator: "TERBiBLATT", title: TS.dateiname(""), language: "de-DE",
        styles: { default: { document: { run: { font: font, size: basis, language: { value: "de-DE" } }, paragraph: { spacing: { after: 80 } } } } },
        sections: [{
          properties: { page: { size: { width: Math.round(geo.w * MM), height: Math.round(geo.h * MM), orientation: geo.w > geo.h ? D.PageOrientation.LANDSCAPE : D.PageOrientation.PORTRAIT },
            margin: { top: Math.round(geo.o * MM), bottom: Math.round(geo.u * MM), left: Math.round(geo.l * MM), right: Math.round(geo.r * MM), header: Math.round(geo.kopf * MM), footer: Math.round(Math.max(6, geo.u - 12) * MM) } } },
          headers: { default: new D.Header({ children: kopfAbs.length ? kopfAbs : [p("")] }) },
          footers: { default: new D.Footer({ children: [fuss] }) },
          children: kinder.length ? kinder : [p("")]
        }]
      });
      return D.Packer.toBlob(dokument);
    });
  }
  return { pdf: pdf, html: html, htmlInteraktiv: htmlInteraktiv, testen: testen, docx: docx };
})();
