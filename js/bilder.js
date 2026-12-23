/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Bilder (ab 0.7.0): Qualitaetsstufen, Zuschnitt, Skizzen-Editor (nach Terbsidian 1.33 ff.) */
var TS = window.TS || (window.TS = {});
TS.bilder = (function () {
  // ---------------------------------------------------------------- Qualitaetsstufen
  var STUFEN = { niedrig: { max: 1000, q: 0.6, rang: 1 }, normal: { max: 2000, q: 0.82, rang: 2 }, original: { max: 0, q: 1, rang: 3 } };
  var STUFEN_WAHL = [["niedrig", "niedrig (1000 px, JPEG 60 %)"], ["normal", "normal (2000 px, JPEG 82 %)"], ["original", "original (unverändert)"]];
  function bytes(m) { return m && m.daten ? Math.round(m.daten.length * 3 / 4) : 0; }
  function groesseText(n) { return n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function istSvg(m) { return !!m && /svg/.test(m.typ || ""); }
  function src(m) { return "data:" + m.typ + ";base64," + m.daten; }
  function ladeBild(m) {
    return new Promise(function (ok, fehler) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { fehler(new Error("Bild nicht lesbar")); }; i.src = src(m); });
  }
  // Bildschirm-Canvas mit dem (zugeschnittenen, verkleinerten) Bild
  function zeichne(img, z, max, weiss) {
    var nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
    z = z || { x: 0, y: 0, b: 1, h: 1 };
    var sx = z.x * nw, sy = z.y * nh, sw = Math.max(1, z.b * nw), sh = Math.max(1, z.h * nh);
    var f = max ? Math.min(1, max / Math.max(sw, sh)) : 1;
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(sw * f)); c.height = Math.max(1, Math.round(sh * f));
    var g = c.getContext("2d");
    if (weiss) { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); }
    g.imageSmoothingQuality = "high";
    g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  // Transparenz vorhanden? (nur PNG/WebP/GIF koennen sie haben)
  function hatAlpha(c) {
    var g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height).data, schritt = Math.max(4, Math.floor(d.length / 4 / 40000) * 4);
    for (var i = 3; i < d.length; i += schritt) if (d[i] < 250) return true;
    return false;
  }
  function b64(dataUrl) { return dataUrl.slice(dataUrl.indexOf(",") + 1); }
  // Medium auf eine Stufe bringen; z = Zuschnitt, der dabei eingerechnet wird (Rand faellt weg)
  function komprimieren(m, stufe, z) {
    var st = STUFEN[stufe] || STUFEN.normal;
    if (istSvg(m)) return Promise.resolve(m);
    return ladeBild(m).then(function (img) {
      var nw = img.naturalWidth, nh = img.naturalHeight;
      if (stufe === "original" && !z) return Object.assign({}, m, { b: nw, h: nh, stufe: "original" });
      var c = zeichne(img, z, st.max, false), alpha = /png|webp|gif/.test(m.typ) && hatAlpha(c);
      var typ = alpha ? "image/png" : "image/jpeg";
      if (!alpha) c = zeichne(img, z, st.max, true);
      var daten = b64(c.toDataURL(typ, st.q));
      var neu = { name: String(m.name || "bild").replace(/\.[^.]+$/, "") + (alpha ? ".png" : ".jpg"), typ: typ, daten: daten, b: c.width, h: c.height, stufe: stufe, ursprung: m.ursprung || bytes(m) };
      // Ohne Zuschnitt nie groesser werden als vorher
      if (!z && bytes(neu) >= bytes(m) && (!st.max || Math.max(nw, nh) <= st.max)) return Object.assign({}, m, { b: nw, h: nh, stufe: stufe, ursprung: m.ursprung || bytes(m) });
      return neu;
    });
  }
  // Datei (File) einlesen und auf die Stufe bringen
  function ausDatei(datei, stufe) {
    return new Promise(function (ok, fehler) {
      var fr = new FileReader();
      fr.onload = function () {
        var d = String(fr.result), m = { name: datei.name, typ: datei.type || "image/png", daten: b64(d) };
        m.ursprung = bytes(m);
        if (istSvg(m)) return ok(m);
        komprimieren(m, stufe || "normal").then(ok, function () { ok(m); });
      };
      fr.onerror = function () { fehler(fr.error); };
      fr.readAsDataURL(datei);
    });
  }
  // PNG/JPEG-Bytes fuer DOCX: Zuschnitt und SVG werden gerechnet
  function fuerDocx(m, z) {
    if (!m) return Promise.resolve(null);
    if (!z && !istSvg(m)) return Promise.resolve(null);
    return ladeBild(m).then(function (img) {
      var f = istSvg(m) ? 3 : 1;
      var c0 = zeichne(img, z, 0, true), c = c0;
      if (f > 1) { c = document.createElement("canvas"); c.width = c0.width * f; c.height = c0.height * f; var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); }
      var typ = istSvg(m) ? "png" : "jpg", url = c.toDataURL(typ === "png" ? "image/png" : "image/jpeg", 0.9);
      var bin = atob(b64(url)), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return { data: u, w: c0.width, h: c0.height, typ: typ };
    }).catch(function () { return null; });
  }
  // ---------------------------------------------------------------- Zuschnitt
  function gueltig(z) { return z && typeof z === "object" && z.b > 0 && z.h > 0 && (z.x > 0 || z.y > 0 || z.b < 1 || z.h < 1); }
  // Bilder laden erst nach dem Seitensatz und zaehlten dort mit Hoehe 0 (bis 0.9.0): Seitenverhaeltnis je Bild merken
  // und vorab setzen; ist es noch unbekannt, nach dem Laden einmal neu setzen (TS.bilder.beiMass).
  var masse = new Map();
  function seitenverhaeltnis(img, m) {
    var v = masse.get(m.daten);
    if (v) { img.style.aspectRatio = "auto " + v; return; }
    if (v === "") return;
    masse.set(m.daten, "");
    ladeBild(m).then(function (i) {
      if (!i.naturalWidth || !i.naturalHeight) return;
      masse.set(m.daten, i.naturalWidth + " / " + i.naturalHeight);
      if (TS.bilder.beiMass) TS.bilder.beiMass();
    }).catch(function () { });
  }
  // Element fuer die Seite: Rahmen mit Seitenverhaeltnis, Bild darin verschoben
  function bildElement(m, z, breiteProzent) {
    var img = document.createElement("img"); img.src = src(m); img.alt = "";
    if (!gueltig(z) || !z.v) { img.style.width = breiteProzent + "%"; seitenverhaeltnis(img, m); return img; }
    var r = document.createElement("div"); r.className = "ts-bild-ausschnitt";
    r.style.width = breiteProzent + "%"; r.style.aspectRatio = String(z.v);
    img.style.width = (100 / z.b) + "%"; img.style.left = (-z.x / z.b * 100) + "%"; img.style.top = (-z.y / z.h * 100) + "%";
    r.appendChild(img); return r;
  }
  function dialogGeruest(klasse, titel) {
    var d = document.createElement("dialog"); d.className = "tb-werkzeug " + klasse;
    d.innerHTML = '<div class="tw-kopf"><b>' + titel + '</b><span class="tw-werkzeuge"></span><span class="tw-luecke"></span><button type="button" class="tw-ab">Abbrechen</button><button type="button" class="tw-ok haupt">Übernehmen</button></div><div class="tw-flaeche"></div>';
    document.body.appendChild(d);
    return d;
  }
  function knopf(text, titel, fn, cls) { var b = document.createElement("button"); b.type = "button"; b.textContent = text; b.title = titel || text; if (cls) b.className = cls; b.addEventListener("click", fn); return b; }
  // Dialog: Rahmen mit 8 Griffen; fertig(z | null)
  function zuschneiden(m, z, fertig) {
    var d = dialogGeruest("tw-zuschnitt", "Zuschneiden"), fl = d.querySelector(".tw-flaeche"), wz = d.querySelector(".tw-werkzeuge");
    var buehne = document.createElement("div"); buehne.className = "zs-buehne";
    var img = document.createElement("img"); img.src = src(m); img.draggable = false;
    var rahmen = document.createElement("div"); rahmen.className = "zs-rahmen";
    ["nw", "n", "ne", "e", "se", "s", "sw", "w"].forEach(function (g) { var h = document.createElement("span"); h.className = "zs-griff zs-" + g; h.setAttribute("data-g", g); rahmen.appendChild(h); });
    buehne.appendChild(img); buehne.appendChild(rahmen); fl.appendChild(buehne);
    var k = gueltig(z) ? { x: z.x, y: z.y, b: z.b, h: z.h } : { x: 0, y: 0, b: 1, h: 1 }, verh = 0, nw = 1, nh = 1;
    var sel = document.createElement("select");
    [["0", "frei"], ["1.3333", "4:3"], ["1.5", "3:2"], ["1.7778", "16:9"], ["1", "1:1"], ["0.75", "3:4 hoch"]].forEach(function (o) { var op = document.createElement("option"); op.value = o[0]; op.textContent = o[1]; sel.appendChild(op); });
    sel.title = "Seitenverhältnis";
    sel.addEventListener("change", function () { verh = +sel.value; if (verh) passeAn("se"); zeige(); });
    wz.appendChild(sel);
    wz.appendChild(knopf("Zurücksetzen", "ganzes Bild", function () { k = { x: 0, y: 0, b: 1, h: 1 }; sel.value = "0"; verh = 0; zeige(); }));
    function zeige() {
      rahmen.style.left = k.x * 100 + "%"; rahmen.style.top = k.y * 100 + "%"; rahmen.style.width = k.b * 100 + "%"; rahmen.style.height = k.h * 100 + "%";
    }
    function klemmen() {
      var min = 0.02;
      k.b = Math.max(min, Math.min(1, k.b)); k.h = Math.max(min, Math.min(1, k.h));
      k.x = Math.max(0, Math.min(1 - k.b, k.x)); k.y = Math.max(0, Math.min(1 - k.h, k.y));
    }
    // Seitenverhaeltnis (in Pixeln) einhalten
    function passeAn(g) {
      if (!verh) return;
      var hNeu = k.b * nw / verh / nh;
      if (hNeu > 1) { hNeu = 1; k.b = verh * nh / nw; }
      if (/n/.test(g)) k.y = k.y + k.h - hNeu;
      k.h = hNeu; klemmen();
    }
    var zug = null;
    function pos(ev) { var r = img.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height }; }
    rahmen.addEventListener("pointerdown", function (ev) {
      ev.preventDefault(); try { rahmen.setPointerCapture(ev.pointerId); } catch (e) { /* synthetisch */ }
      zug = { g: ev.target.getAttribute("data-g") || "mitte", p: pos(ev), k: { x: k.x, y: k.y, b: k.b, h: k.h } };
    });
    rahmen.addEventListener("pointermove", function (ev) {
      if (!zug) return;
      var p = pos(ev), dx = p.x - zug.p.x, dy = p.y - zug.p.y, a = zug.k, g = zug.g;
      if (g === "mitte") { k.x = a.x + dx; k.y = a.y + dy; k.b = a.b; k.h = a.h; klemmen(); zeige(); return; }
      var x1 = a.x, y1 = a.y, x2 = a.x + a.b, y2 = a.y + a.h;
      if (/w/.test(g)) x1 = Math.min(x2 - 0.02, Math.max(0, a.x + dx));
      if (/e/.test(g)) x2 = Math.max(x1 + 0.02, Math.min(1, x2 + dx));
      if (/n/.test(g)) y1 = Math.min(y2 - 0.02, Math.max(0, a.y + dy));
      if (/s/.test(g)) y2 = Math.max(y1 + 0.02, Math.min(1, y2 + dy));
      k = { x: x1, y: y1, b: x2 - x1, h: y2 - y1 }; passeAn(g); zeige();
    });
    function los() { zug = null; }
    rahmen.addEventListener("pointerup", los); rahmen.addEventListener("pointercancel", los);
    function schliessen(erg) { d.close(); d.remove(); if (erg !== undefined) fertig(erg); }
    d.querySelector(".tw-ab").addEventListener("click", function () { schliessen(); });
    d.querySelector(".tw-ok").addEventListener("click", function () {
      var voll = k.x < 0.001 && k.y < 0.001 && k.b > 0.999 && k.h > 0.999;
      var r = function (v) { return Math.round(v * 10000) / 10000; };
      schliessen(voll ? null : { x: r(k.x), y: r(k.y), b: r(k.b), h: r(k.h), v: r(k.b * nw / (k.h * nh)) });
    });
    d.addEventListener("cancel", function (ev) { ev.preventDefault(); schliessen(); });
    d.addEventListener("keydown", function (ev) { if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") { ev.preventDefault(); d.querySelector(".tw-ok").click(); } });
    img.onload = function () { nw = img.naturalWidth; nh = img.naturalHeight; zeige(); };
    zeige(); d.showModal();
    return d;
  }
  // ---------------------------------------------------------------- Skizzen (Datenmodell wie Terbsidian, Merkmal data-terbiblatt-sketch)
  var MARKE = "data-terbiblatt-sketch";
  var FARBEN = [["#000000", "Schwarz"], ["#c62828", "Rot"], ["#2e7d32", "Grün"]];
  var BREITEN = [[2, "schmal"], [4, "normal"]];
  var RAND = 12, VERSATZ = 24;
  function r1(v) { var x = Math.round(v * 10) / 10; return Object.is(x, -0) ? "0" : String(x); }
  function abstandStrecke(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
    if (!l) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    var t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l));
    return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
  }
  // Ramer-Douglas-Peucker
  function vereinfachen(pkt, tol) {
    if (pkt.length <= 2) return pkt.slice();
    var keep = new Uint8Array(pkt.length); keep[0] = keep[pkt.length - 1] = 1;
    var st = [[0, pkt.length - 1]];
    while (st.length) {
      var s = st.pop(), a = s[0], e = s[1], max = 0, idx = -1;
      for (var i = a + 1; i < e; i++) { var dd = abstandStrecke(pkt[i], pkt[a], pkt[e]); if (dd > max) { max = dd; idx = i; } }
      if (idx >= 0 && max > tol) { keep[idx] = 1; st.push([a, idx], [idx, e]); }
    }
    return pkt.filter(function (_, i) { return keep[i]; });
  }
  function pfad(p) {
    if (!p.length) return "";
    var rest = p.length > 1 ? p.slice(1) : [p[0]];
    return "M" + r1(p[0][0]) + " " + r1(p[0][1]) + rest.map(function (q) { return "L" + r1(q[0]) + " " + r1(q[1]); }).join("");
  }
  function grenzen(striche) {
    var b = null;
    striche.forEach(function (s) { var h = s.width / 2; s.points.forEach(function (p) {
      if (!b) b = { x1: p[0] - h, y1: p[1] - h, x2: p[0] + h, y2: p[1] + h };
      else { b.x1 = Math.min(b.x1, p[0] - h); b.y1 = Math.min(b.y1, p[1] - h); b.x2 = Math.max(b.x2, p[0] + h); b.y2 = Math.max(b.y2, p[1] + h); }
    }); });
    return b;
  }
  function zuSvg(striche) {
    var b = grenzen(striche); if (!b) return null;
    var ox = RAND - b.x1, oy = RAND - b.y1, w = Math.max(1, Math.ceil(b.x2 - b.x1 + 2 * RAND)), h = Math.max(1, Math.ceil(b.y2 - b.y1 + 2 * RAND));
    return ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" ' + MARKE + '="1">']
      .concat(striche.map(function (s) {
        return '<path d="' + pfad(s.points.map(function (p) { return [p[0] + ox, p[1] + oy]; })) + '" fill="none" stroke="' + s.color + '" stroke-width="' + s.width + '" stroke-linecap="round" stroke-linejoin="round"/>';
      })).concat(["</svg>"]).join("\n");
  }
  function attr(tag, n) { var m = new RegExp("\\s" + n + "\\s*=\\s*([\"'])(.*?)\\1", "i").exec(tag); return m ? m[2] : null; }
  function istSkizze(text) { return new RegExp("<svg\\b[^>]*\\s(" + MARKE + "|data-terbsidian-sketch)=[\"']1[\"']", "i").test(String(text || "")); }
  function ausSvg(text) {
    if (!istSkizze(text)) return null;
    var striche = [], re = /<path\b[^>]*>/gi, m;
    while ((m = re.exec(text))) {
      var d = (attr(m[0], "d") || "").trim();
      if (!/^M/i.test(d)) return null;
      var z = d.replace(/[MLml]/g, " ").trim().split(/[\s,]+/).map(Number), p = [];
      for (var i = 0; i + 1 < z.length; i += 2) p.push([z[i], z[i + 1]]);
      var f = (attr(m[0], "stroke") || "#000000").toLowerCase(), w = +attr(m[0], "stroke-width");
      striche.push({ color: FARBEN.some(function (x) { return x[0] === f; }) ? f : "#000000", width: w === 2 ? 2 : 4, points: p });
    }
    return striche;
  }
  function svgText(m) { try { return decodeURIComponent(escape(atob(m.daten))); } catch (e) { return ""; } }
  function svgMedium(text) { return { name: "Skizze.svg", typ: "image/svg+xml", daten: btoa(unescape(encodeURIComponent(text))), skizze: true }; }
  // Zeichenflaeche im Dialog; fertig(svgText | null) – null = nichts gezeichnet
  function skizze(alteSvg, fertig) {
    var d = dialogGeruest("tw-skizze", "Skizze"), fl = d.querySelector(".tw-flaeche"), wz = d.querySelector(".tw-werkzeuge");
    var S = { striche: (ausSvg(alteSvg || "") || []).map(function (s) { return { color: s.color, width: s.width, points: s.points.map(function (p) { return [p[0] + VERSATZ, p[1] + VERSATZ]; }) }; }),
      undo: [], redo: [], farbe: FARBEN[0][0], breite: 4, werkzeug: "stift", zug: null, stift: false, geaendert: false, raster: "karo" };
    d.querySelector(".tw-ok").textContent = alteSvg ? "Übernehmen" : "Einfügen";
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "sk-flaeche sk-raster-karo"); fl.appendChild(svg);
    function gruppe() { var g = document.createElement("span"); g.className = "sk-gruppe"; wz.appendChild(g); return g; }
    var gF = gruppe(), farbKn = FARBEN.map(function (f) {
      var b = knopf("", f[1], function () { S.farbe = f[0]; if (S.werkzeug === "radierer") S.werkzeug = "stift"; sync(); }, "sk-farbe"); b.style.setProperty("--sk", f[0]); b.setAttribute("data-f", f[0]); gF.appendChild(b); return b;
    });
    var gB = gruppe(), breitKn = BREITEN.map(function (w) { var b = knopf(w[1], "Strich " + w[1], function () { S.breite = w[0]; if (S.werkzeug === "radierer") S.werkzeug = "stift"; sync(); }); b.setAttribute("data-w", w[0]); gB.appendChild(b); return b; });
    var gW = gruppe(), radKn = knopf("⌫ Radierer", "Striche antippen oder überstreichen, um sie zu löschen", function () { S.werkzeug = S.werkzeug === "radierer" ? "stift" : "radierer"; sync(); }); gW.appendChild(radKn);
    var gH = gruppe(), undoKn = knopf("↶", "Rückgängig (Strg+Z)", undo), redoKn = knopf("↷", "Wiederholen (Strg+Y)", redo), allesKn = knopf("🗑 alles", "Alle Striche löschen", function () { if (S.striche.length) commit([]); });
    gH.appendChild(undoKn); gH.appendChild(redoKn); gH.appendChild(allesKn);
    var gR = gruppe(), rs = document.createElement("select"); rs.title = "Hilfsraster (wird nicht gespeichert)";
    [["karo", "Raster: Karo"], ["linien", "Raster: Linien"], ["leer", "Raster: leer"]].forEach(function (o) { var op = document.createElement("option"); op.value = o[0]; op.textContent = o[1]; rs.appendChild(op); });
    rs.addEventListener("change", function () { S.raster = rs.value; svg.setAttribute("class", "sk-flaeche sk-raster-" + S.raster + (S.werkzeug === "radierer" ? " sk-radiert" : "")); });
    gR.appendChild(rs);
    function pfadEl(s) { var p = document.createElementNS(NS, "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke", s.color); p.setAttribute("stroke-width", s.width); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); p.setAttribute("d", pfad(s.points)); return p; }
    function neu() { while (svg.firstChild) svg.removeChild(svg.firstChild); S.striche.forEach(function (s) { svg.appendChild(pfadEl(s)); }); if (S.zug && S.zug.el) svg.appendChild(S.zug.el); }
    function sync() {
      farbKn.forEach(function (b) { b.setAttribute("aria-pressed", String(S.werkzeug === "stift" && b.getAttribute("data-f") === S.farbe)); });
      breitKn.forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-w") === S.breite)); });
      radKn.setAttribute("aria-pressed", String(S.werkzeug === "radierer"));
      undoKn.disabled = !S.undo.length; redoKn.disabled = !S.redo.length; allesKn.disabled = !S.striche.length;
      svg.setAttribute("class", "sk-flaeche sk-raster-" + S.raster + (S.werkzeug === "radierer" ? " sk-radiert" : ""));
    }
    function commit(n) { S.undo.push(S.striche); S.redo = []; S.striche = n; S.geaendert = true; neu(); sync(); }
    function undo() { if (!S.undo.length) return; S.redo.push(S.striche); S.striche = S.undo.pop(); S.geaendert = true; neu(); sync(); }
    function redo() { if (!S.redo.length) return; S.undo.push(S.striche); S.striche = S.redo.pop(); S.geaendert = true; neu(); sync(); }
    function lp(ev) { var r = svg.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
    function getroffen(p) {
      var tol = 6;
      return S.striche.filter(function (s) {
        if (s.points.length === 1) return Math.hypot(p[0] - s.points[0][0], p[1] - s.points[0][1]) <= tol + s.width / 2;
        for (var i = 1; i < s.points.length; i++) if (abstandStrecke(p, s.points[i - 1], s.points[i]) <= tol + s.width / 2) return true;
        return false;
      });
    }
    svg.addEventListener("pointerdown", function (ev) {
      if (ev.button > 0) return;
      if (ev.pointerType === "pen") S.stift = true;
      if (ev.pointerType === "touch" && S.stift) return; // Handballen
      if (S.zug) return;
      ev.preventDefault(); try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* synthetisch */ }
      if (S.werkzeug === "radierer") { S.zug = { id: ev.pointerId, rad: true, weg: [] }; radiere(lp(ev)); return; }
      var s = { color: S.farbe, width: S.breite, points: [lp(ev)] };
      S.zug = { id: ev.pointerId, s: s, el: pfadEl(s) }; svg.appendChild(S.zug.el);
    });
    function radiere(p) {
      var weg = getroffen(p).filter(function (s) { return S.zug.weg.indexOf(s) < 0; });
      if (!weg.length) return;
      S.zug.weg = S.zug.weg.concat(weg);
      Array.prototype.forEach.call(svg.childNodes, function (n, i) { if (S.zug.weg.indexOf(S.striche[i]) >= 0) n.setAttribute("opacity", "0.15"); });
    }
    svg.addEventListener("pointermove", function (ev) {
      var z = S.zug; if (!z || z.id !== ev.pointerId) return;
      ev.preventDefault();
      var liste = typeof ev.getCoalescedEvents === "function" ? ev.getCoalescedEvents() : [];
      (liste.length ? liste : [ev]).forEach(function (e) {
        var p = lp(e);
        if (z.rad) return radiere(p);
        var l = z.s.points[z.s.points.length - 1];
        if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 0.6) z.s.points.push(p);
      });
      if (!z.rad) z.el.setAttribute("d", pfad(z.s.points));
    });
    svg.addEventListener("pointerup", function (ev) {
      var z = S.zug; if (!z || z.id !== ev.pointerId) return;
      S.zug = null;
      if (z.rad) { if (z.weg.length) commit(S.striche.filter(function (s) { return z.weg.indexOf(s) < 0; })); else neu(); return; }
      commit(S.striche.concat([{ color: z.s.color, width: z.s.width, points: vereinfachen(z.s.points, 0.6) }]));
    });
    svg.addEventListener("pointercancel", function () { S.zug = null; neu(); });
    function schliessen() { d.close(); d.remove(); }
    function abbrechen() { if (S.geaendert && !confirm("Skizze verwerfen?")) return; schliessen(); }
    function fertigMachen() { var t = zuSvg(S.striche); schliessen(); fertig(t); }
    d.querySelector(".tw-ab").addEventListener("click", abbrechen);
    d.querySelector(".tw-ok").addEventListener("click", fertigMachen);
    d.addEventListener("cancel", function (ev) { ev.preventDefault(); abbrechen(); });
    d.addEventListener("keydown", function (ev) {
      var mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
      if (mod && k === "z" && !ev.shiftKey) { ev.preventDefault(); undo(); }
      else if (mod && (k === "y" || (k === "z" && ev.shiftKey))) { ev.preventDefault(); redo(); }
      else if (mod && ev.key === "Enter") { ev.preventDefault(); fertigMachen(); }
    });
    neu(); sync(); d.showModal();
    return d;
  }
  return { STUFEN: STUFEN, STUFEN_WAHL: STUFEN_WAHL, bytes: bytes, groesseText: groesseText, istSvg: istSvg, komprimieren: komprimieren, ausDatei: ausDatei,
    fuerDocx: fuerDocx, gueltig: gueltig, bildElement: bildElement, zuschneiden: zuschneiden,
    istSkizze: istSkizze, ausSvg: ausSvg, zuSvg: zuSvg, svgText: svgText, svgMedium: svgMedium, skizze: skizze };
})();
