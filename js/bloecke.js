/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Renderer fuer alle Bausteine
   Ein Renderer liefert entweder { ganz: Element } (bleibt beisammen) oder
   { huelle: function(erstes) -> {aussen, innen}, einheiten: [{el, text}], flach } (darf umbrechen).
   text:true = Absatz, der zeilenweise geteilt werden darf. */
var TS = window.TS || (window.TS = {});
TS.bloecke = (function () {
  var M = TS.markup, MO = TS.modell, A = TS.ausdruck;
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function svgEl(tag, attrs) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function absatzEinheiten(text, ctx, cls) {
    return M.absaetze(text).map(function (a) {
      var p = el("p", cls || "", M.inline(a.trim(), ctx));
      return { el: p, text: true };
    });
  }
  function plain(cls) { return function () { var d = el("div", cls); return { aussen: d, innen: d }; }; }
  function du(ctx, a, b) { return ctx.doc.einstellungen.anrede === "sie" ? b : a; }
  function pktfeld(ctx, p) {
    return '<span class="ts-pkt">' + (ctx.lsg ? "" : '<span class="ts-pkt-linie"></span>&thinsp;/&thinsp;') + A.zahl(p) + "&thinsp;P.</span>";
  }
  function lsgBox(text, ctx) {
    var d = el("div", "ts-lsgbox");
    d.innerHTML = M.block(text, { lsg: true });
    return d;
  }
  // Lösung statt Schreibplatz?
  function mitLsg(b, ctx) { return ctx.lsg && b.loesung && String(b.loesung).trim(); }
  // Interaktiver HTML-Export (ctx.lsgDaten): Loesungen versteckt mitliefern (Klasse ts-ilsg), Eingabefelder markieren
  function iLsgBox(text) { var d = el("div", "ts-lsgbox ts-ilsg"); d.innerHTML = M.block(text, { lsg: true }); return d; }
  function mitILsg(b, ctx, r) {
    if (!ctx.lsgDaten || !b.loesung || !String(b.loesung).trim()) return r;
    if (r.einheiten) { r.einheiten.push({ el: iLsgBox(b.loesung) }); return r; }
    var w = el("div", "ts-iwrap"); w.appendChild(r.ganz); w.appendChild(iLsgBox(b.loesung)); return { ganz: w };
  }
  var R = {};
  // ---------------------------------------------------------------- Struktur
  R.kopf = function (b, ctx) {
    var d = el("div", "ts-kopf");
    if (b.angaben !== false) {
      var z = el("div", "ts-kopf-angaben");
      var datum = b.datum === "heute" ? new Date().toLocaleDateString("de-DE") : b.datum;
      z.innerHTML = (b.name !== false ? '<span>Name: <span class="ts-linie" style="width:60mm"></span></span>' : "<span></span>") +
        (b.klasse ? "<span>Klasse: " + M.esc(b.klasse) + "</span>" : "") +
        "<span>Datum: " + (datum ? M.esc(datum) : '<span class="ts-linie" style="width:30mm"></span>') + "</span>";
      d.appendChild(z);
    }
    if (b.fach) d.appendChild(el("div", "ts-kopf-fach", M.esc(b.fach)));
    var kt = el("div", "ts-kopf-titel", M.inline(b.titel, {})); kt.setAttribute("data-feld", "titel"); d.appendChild(kt);
    d.appendChild(el("div", "ts-kopf-regel"));
    return { ganz: d };
  };
  R.deckblatt = function (b, ctx) {
    var e = ctx.doc.einstellungen, d = el("div", "ts-deckblatt");
    var datum = b.datum === "heute" ? new Date().toLocaleDateString("de-DE") : b.datum;
    var h = (e.schule ? '<div class="ts-deck-schule">' + M.esc(e.schule) + "</div>" : "") + '<div class="ts-deck-regel"></div>' +
      '<div class="ts-deck-titel">' + M.inline(b.titel, {}) + "</div>" + (b.thema ? '<div class="ts-deck-thema">' + M.inline(b.thema, {}) + "</div>" : "") +
      '<div class="ts-deck-regel"></div><table class="ts-deck-tab">';
    [["Kurs", b.kurs], ["Fach", b.fach], ["Datum", datum], ["Bearbeitungszeit", b.dauer], ["Hilfsmittel", b.hilfsmittel], ["Lehrkraft", b.lehrkraft]].forEach(function (r) {
      if (r[1]) h += "<tr><th>" + r[0] + "</th><td>" + M.inline(r[1], {}) + "</td></tr>";
    });
    h += '</table><div class="ts-deck-name">Name: <span class="ts-linie" style="width:95mm"></span></div>';
    d.innerHTML = h;
    return { ganz: d };
  };
  R.titel = function (b) { return { ganz: el("div", "ts-titel", M.inline(b.text, {})) }; };
  R.abschnitt = function (b) { return { ganz: el("div", "ts-abschnitt", M.inline(b.text, {})) }; };
  R.text = function (b, ctx) { return { huelle: plain("ts-text"), einheiten: absatzEinheiten(b.text, ctx), flach: true }; };
  R.trennlinie = function () { return { ganz: el("div", "ts-trennlinie") }; };
  R.abstand = function (b) { var d = el("div", "ts-abstand"); d.style.height = (+b.hoehe || 0) + "mm"; return { ganz: d }; };
  R.neueseite = function () { return { ganz: el("div", "ts-neueseite") }; };
  // ---------------------------------------------------------------- Aufgabe
  function niveau(n) {
    if (!(n > 0)) return "";
    var s = '<svg class="ts-niveau" viewBox="0 0 26 8" width="7.8mm" height="2.4mm">';
    for (var i = 1; i <= 3; i++) s += '<circle cx="' + (i * 8 - 4) + '" cy="4" r="2.7" stroke-width="1.2" class="' + (i <= n ? "voll" : "leer") + '"/>';
    return s + "</svg>";
  }
  // Kindbloecke einer Aufgabe als Einheiten (flache Kinder geben ihre Einheiten direkt ab)
  function kindEinheiten(kinder, ctx, extraCls) {
    var out = [];
    (kinder || []).forEach(function (k) {
      if (!sichtbar(k, ctx)) return;
      var r = render(k, ctx);
      if (r.einheiten && r.flach) {
        r.einheiten.forEach(function (u) { u.el.setAttribute("data-block", k.id); if (extraCls) u.el.classList.add(extraCls); out.push(u); });
      } else {
        var g = zusammensetzen(r); g.setAttribute("data-block", k.id); g.classList.add("ts-kind"); if (extraCls) g.classList.add(extraCls);
        out.push({ el: g });
      }
    });
    return out;
  }
  R.aufgabe = function (b, ctx) {
    var nr = ctx.nr[b.id] || "?", punkte = MO.aufgabePunkte(b, ctx.auto), eigene = MO.gesetzt(b.punkte) || MO.autoPunkte(b, ctx.auto) > 0;
    var einheiten = [];
    var kopf = el("span", "ts-aufgabe-kopf");
    var rechts = niveau(+b.niveau) + (eigene ? pktfeld(ctx, punkte) : "");
    kopf.innerHTML = '<span class="ts-badge">' + nr + "</span>" + (rechts ? '<span class="ts-aufgabe-rechts">' + rechts + "</span>" : "");
    var erste = true;
    function mitKopf(u) { if (erste) { u.el.insertBefore(kopf, u.el.firstChild); u.el.classList.add("ts-mit-kopf"); erste = false; } return u; }
    if (b.titel) { var tp = el("p", "ts-aufgabe-titel", M.inline(b.titel, ctx)); tp.setAttribute("data-feld", "titel"); einheiten.push(mitKopf({ el: tp })); }
    absatzEinheiten(b.text, ctx).forEach(function (u) { u.el.setAttribute("data-feld", "text"); einheiten.push(erste ? mitKopf({ el: u.el }) : u); });
    if (erste) einheiten.push(mitKopf({ el: el("p", "ts-leer", "&nbsp;") }));
    kindEinheiten(b.inhalt, ctx).forEach(function (u) { einheiten.push(u); });
    var teile = (b.teile || []).slice();
    if (b.mischen && teile.length > 1) TS.zufall.fuer(ctx.doc, b, "mischen").mischen(teile);
    teile.forEach(function (t, i) {
      var lab = '<span class="ts-teil-label">' + String.fromCharCode(97 + i) + ")</span>";
      var pk = MO.gesetzt(t.punkte) || MO.autoPunkte(t, ctx.auto) > 0 ? '<span class="ts-teil-pkt">(' + A.zahl(MO.gesetzt(t.punkte) ? t.punkte : MO.teilPunkte(t, ctx.auto)) + "&thinsp;P.)</span> " : "";
      var abs = M.absaetze(t.text || "");
      abs.forEach(function (a, j) {
        var p = el("p", "ts-teil", (j === 0 ? lab + pk : "") + M.inline(a.trim(), ctx));
        p.setAttribute("data-feld", "teile." + b.teile.indexOf(t) + ".text");
        einheiten.push({ el: p, text: j > 0 });
      });
      kindEinheiten(t.inhalt, ctx, "ts-teil-kind").forEach(function (u) { einheiten.push(u); });
    });
    return { huelle: plain("ts-aufgabe"), einheiten: einheiten };
  };
  // ---------------------------------------------------------------- Kaesten
  function kasten(cls, titel, feld) {
    return function (erstes) {
      var a = el("div", "ts-box " + cls + (erstes ? "" : " ts-forts"));
      if (titel && erstes) { var t = el("div", "ts-box-titel", titel); if (feld) t.setAttribute("data-feld", feld); a.appendChild(t); }
      return { aussen: a, innen: a };
    };
  }
  R.hinweis = function (b, ctx) { return { huelle: kasten("ts-hinweis", M.inline(b.titel || "Hinweis", {}), "titel"), einheiten: absatzEinheiten(b.text, ctx) }; };
  R.definition = function (b, ctx) {
    return { huelle: kasten("ts-definition", "Definition" + (b.begriff ? ": " + M.inline(b.begriff, {}) : "")), einheiten: absatzEinheiten(b.text, ctx) };
  };
  R.klebezettel = function (b, ctx) { var d = el("div", "ts-klebezettel", M.block(b.text, ctx)); return { ganz: d }; };
  R.sprechblase = function (b, ctx) { var d = el("div", "ts-sprechblase", M.block(b.text, ctx)); return { ganz: d }; };
  R.zitat = function (b, ctx) {
    var e = absatzEinheiten(b.text, ctx);
    if (b.autor) e.push({ el: el("p", "ts-zitat-autor", "— " + M.inline(b.autor, {})) });
    return { huelle: function (erstes) { var a = el("div", "ts-box ts-zitat" + (erstes ? " ts-zitat-erstes" : " ts-forts")); return { aussen: a, innen: a }; }, einheiten: e };
  };
  R.loesung = function (b, ctx) {
    if (ctx.lsg) return { huelle: kasten("ts-lsgbox"), einheiten: absatzEinheiten(b.text, { lsg: true }) };
    var ib = ctx.lsgDaten && b.text && String(b.text).trim() ? iLsgBox(b.text) : null;
    if (+b.linien > 0) { var r = R.linien({ anzahl: b.linien, abstand: 9 }, ctx); if (ib) r.einheiten.push({ el: ib }); return r; }
    var d = el("div", "ts-platz"); if (b.platz) d.style.height = parseFloat(b.platz) + "mm";
    if (ib) { var w = el("div", "ts-iwrap"); w.appendChild(d); w.appendChild(ib); return { ganz: w }; }
    return { ganz: d };
  };
  // ---------------------------------------------------------------- Schreibplatz
  R.linien = function (b, ctx) {
    if (mitLsg(b, ctx)) return { ganz: lsgBox(b.loesung, ctx) };
    var e = [];
    for (var i = 0; i < (+b.anzahl || 0); i++) { var l = el("div", "ts-linie-zeile"); l.style.height = (+b.abstand || 9) + "mm"; e.push({ el: l }); }
    return mitILsg(b, ctx, { huelle: plain("ts-linien"), einheiten: e, flach: true });
  };
  R.karo = function (b, ctx) {
    if (mitLsg(b, ctx)) return { ganz: lsgBox(b.loesung, ctx) };
    var k = +b.kaestchen || 5, h = Math.max(1, Math.round((+b.hoehe || 40) / k)) * k;
    var d = el("div", "ts-karo"); d.style.height = h + "mm"; d.style.backgroundSize = k + "mm " + k + "mm";
    d.style.width = "round(down, 100%, " + k + "mm)";
    return mitILsg(b, ctx, { ganz: d });
  };
  R.schreiblinien = function (b, ctx) {
    if (mitLsg(b, ctx)) return { ganz: lsgBox(b.loesung, ctx) };
    var e = [], h = +b.hoehe || 5;
    for (var i = 0; i < (+b.anzahl || 0); i++) {
      var d = el("div", "ts-schreiblinie"); d.style.height = 3 * h + "mm"; d.style.setProperty("--h", h + "mm");
      d.innerHTML = '<div class="o"></div><div class="m"></div><div class="u"></div>';
      e.push({ el: d });
    }
    return mitILsg(b, ctx, { huelle: plain("ts-schreiblinien"), einheiten: e, flach: true });
  };
  R.notenlinien = function (b, ctx) {
    if (mitLsg(b, ctx)) return { ganz: lsgBox(b.loesung, ctx) };
    var d = el("div", "ts-notenlinien"), a = +b.abstand || 2;
    for (var i = 0; i < (+b.anzahl || 0); i++) {
      var s = el("div", "ts-notensystem"); s.style.height = 4 * a + "mm"; s.style.margin = 2.5 * a + "mm 0";
      s.style.backgroundSize = "100% " + a + "mm"; d.appendChild(s);
    }
    return mitILsg(b, ctx, { ganz: d });
  };
  R.leerfeld = function (b, ctx) {
    if (mitLsg(b, ctx)) return { ganz: lsgBox(b.loesung, ctx) };
    var d = el("div", "ts-leerfeld"); d.style.height = (+b.hoehe || 30) + "mm"; return mitILsg(b, ctx, { ganz: d });
  };
  // ---------------------------------------------------------------- Uebungsformen
  R.luecken = function (b, ctx) {
    var woerter = [], c = { lsg: ctx.lsg, lsgDaten: ctx.lsgDaten, woerter: woerter, breite: b.lueckenbreite || "" };
    var e = absatzEinheiten(b.text, c, "ts-lueckentext");
    if (b.wortliste && woerter.length) {
      var w = TS.zufall.fuer(ctx.doc, b, "wortliste").mischen(woerter.slice());
      e.push({ el: el("div", "ts-wortliste", w.map(function (x) { return M.inline(x, {}); }).join(' <span class="ts-trenner">•</span> ')) });
    }
    return { huelle: plain("ts-luecken"), einheiten: e, flach: true };
  };
  function kreuzchen(an, ctx, rund) {
    return '<span class="ts-check' + (rund ? " rund" : "") + '"' + (ctx.lsgDaten ? ' data-lsg="' + (an ? 1 : 0) + '"' : "") + '>' + (ctx.lsg && an ? '<svg viewBox="0 0 10 10"><path d="M2 2L8 8M2 8L8 2"/></svg>' : "") + "</span>";
  }
  R.auswahl = function (b, ctx) {
    var d = el("div", "ts-auswahl"); d.style.columnCount = Math.max(1, +b.spalten || 1);
    (b.optionen || []).forEach(function (o) { d.appendChild(el("div", "ts-option", kreuzchen(o.richtig, ctx, true) + "<span>" + M.inline(o.text, ctx) + "</span>")); });
    return { ganz: d };
  };
  R.wahrfalsch = function (b, ctx) {
    var t = el("table", "ts-wf"), h = "<thead><tr><th></th><th>wahr</th><th>falsch</th></tr></thead><tbody>";
    (b.aussagen || []).forEach(function (a) { h += "<tr><td>" + M.inline(a.text, ctx) + "</td><td>" + kreuzchen(a.wahr, ctx) + "</td><td>" + kreuzchen(!a.wahr, ctx) + "</td></tr>"; });
    t.innerHTML = h + "</tbody>";
    return { ganz: t };
  };
  R.zuordnung = function (b, ctx) {
    var paare = b.paare || [], p = TS.zufall.fuer(ctx.doc, b, "zuordnung").perm(paare.length);
    var d = el("div", "ts-zuordnung");
    paare.forEach(function (_, pos) {
      var z = el("div", "ts-zo-zeile"); z.style.minHeight = (+b.abstand || 9) + "mm";
      z.innerHTML = '<div class="l">' + M.inline(paare[pos][0], ctx) + '</div><div class="pkt"><span data-l="' + pos + '"></span><span data-r="' + pos + '"></span></div><div class="r">' + M.inline(paare[p[pos]][1], ctx) + "</div>";
      d.appendChild(z);
    });
    if (ctx.lsg || ctx.lsgDaten) {
      // Linie von links pos zu rechts j mit p[j] === pos
      d.__nach = function () {
        var box = d.getBoundingClientRect(), s = svgEl("svg", { class: "ts-zo-svg" + (ctx.lsg ? "" : " ts-ilsg") });
        s.style.width = box.width + "px"; s.style.height = box.height + "px";
        paare.forEach(function (_, pos) {
          var j = p.indexOf(pos), a = d.querySelector('[data-l="' + pos + '"]'), c = d.querySelector('[data-r="' + j + '"]');
          if (!a || !c) return;
          var ra = a.getBoundingClientRect(), rc = c.getBoundingClientRect(), f = box.width / d.offsetWidth || 1;
          s.appendChild(svgEl("line", { x1: (ra.left + ra.width / 2 - box.left) / f, y1: (ra.top + ra.height / 2 - box.top) / f, x2: (rc.left + rc.width / 2 - box.left) / f, y2: (rc.top + rc.height / 2 - box.top) / f }));
        });
        s.style.width = d.offsetWidth + "px"; s.style.height = d.offsetHeight + "px";
        d.appendChild(s);
      };
    }
    return { ganz: d };
  };
  // Kurzantworten: Vorgabe + Antwortlinie, mehrspaltig; Loesung auf der Linie
  function kurzantwortRaster(doc, b) {
    var e = (b.eintraege || []).filter(function (x) { return x && ((x[0] || "").trim() || (x[1] || "").trim()); });
    if (b.mischen) { var pm = TS.zufall.fuer(doc, b, "kurzantwort").perm(e.length); e = pm.map(function (i) { return e[i]; }); }
    var sp = Math.max(1, Math.min(4, Math.round(+b.spalten || 1))), n = e.length, rows = Math.ceil(n / sp), z = [];
    function nr(i) {
      if (b.nummerierung === "keine") return "";
      if (b.nummerierung === "1") return (i + 1) + ".";
      var s = "", k = i; do { s = String.fromCharCode(97 + k % 26) + s; k = Math.floor(k / 26) - 1; } while (k >= 0); return s + ")";
    }
    for (var r = 0; r < rows; r++) {
      var zeile = [];
      for (var c = 0; c < sp; c++) {
        var i = b.reihenfolge === "zeilen" ? r * sp + c : c * rows + r;
        zeile.push(i < n ? { i: i, nr: nr(i), vorgabe: e[i][0] || "", loesung: e[i][1] || "" } : null);
      }
      z.push(zeile);
    }
    return { spalten: sp, zeilen: z, eintraege: e };
  }
  R.kurzantwort = function (b, ctx) {
    var ra = kurzantwortRaster(ctx.doc, b), hoehe = +b.abstand || 9;
    var lang = ra.eintraege.reduce(function (m, x) { return Math.max(m, M.klartext(x[0] || "").length); }, 1);
    var vb = parseFloat(String(b.vorgabebreite || "").replace(",", ".")) > 0 ? parseFloat(String(b.vorgabebreite).replace(",", ".")) + "mm" : (lang * 0.58 + 0.8).toFixed(2) + "em";
    var mitNr = b.nummerierung !== "keine", e = [];
    ra.zeilen.forEach(function (zeile) {
      var zd = el("div", "ts-ka-zeile"); zd.style.gridTemplateColumns = "repeat(" + ra.spalten + ", minmax(0, 1fr))"; zd.style.minHeight = hoehe + "mm";
      zeile.forEach(function (x) {
        var zelle = el("div", "ts-ka-zelle");
        if (x) {
          zelle.innerHTML = (mitNr ? '<span class="ts-ka-nr">' + M.esc(x.nr) + "</span>" : "") + '<span class="ts-ka-vorgabe" style="width:' + vb + '">' + M.inline(x.vorgabe, {}) + "</span>" +
            '<span class="ts-ka-linie">' + M.inline("[[" + (x.loesung.trim() ? x.loesung : "\u00a0") + "]]", { lsg: ctx.lsg, lsgDaten: ctx.lsgDaten, breite: "100%" }) + "</span>";
        }
        zd.appendChild(zelle);
      });
      e.push({ el: zd });
    });
    return { huelle: plain("ts-kurzantwort"), einheiten: e, flach: true };
  };
  R.reihenfolge = function (b, ctx) {
    var s = b.schritte || [], p = TS.zufall.fuer(ctx.doc, b, "reihenfolge").perm(s.length), d = el("div", "ts-reihenfolge");
    p.forEach(function (i) { d.appendChild(el("div", "ts-rf", '<span class="ts-rf-box"' + (ctx.lsgDaten ? ' data-lsg="' + (i + 1) + '"' : "") + ">" + (ctx.lsg ? i + 1 : "") + "</span><span>" + M.inline(s[i], ctx) + "</span>")); });
    return { ganz: d };
  };
  R.kreuzwort = function (b, ctx) {
    var k = TS.raetsel.kreuzwort(b.woerter || []), d = el("div", "ts-kreuzwort");
    if (!k) return { ganz: d };
    var w = k.maxx - k.minx + 1, h = k.maxy - k.miny + 1, f = +b.feld || 7;
    var s = svgEl("svg", { viewBox: "-0.05 -0.05 " + (w + 0.1) + " " + (h + 0.1), width: (w + 0.1) * f + "mm", height: (h + 0.1) * f + "mm", class: "ts-kw-svg" });
    Object.keys(k.grid).forEach(function (key) {
      var xy = key.split(","), x = +xy[0] - k.minx, y = +xy[1] - k.miny;
      s.appendChild(svgEl("rect", { x: x, y: y, width: 1, height: 1, class: "zelle" }));
      if (k.nummer[key]) { var t = svgEl("text", { x: x + 0.06, y: y + 0.27, class: "nr" }); t.textContent = k.nummer[key]; s.appendChild(t); }
      if (ctx.lsg) { var l = svgEl("text", { x: x + 0.5, y: y + 0.72, class: "lsg" }); l.textContent = k.grid[key]; s.appendChild(l); }
      else if (ctx.lsgDaten) { var l2 = svgEl("text", { x: x + 0.86, y: y + 0.93, class: "lsg ts-ilsg klein" }); l2.textContent = k.grid[key]; s.appendChild(l2); }
    });
    var g = el("div", "ts-kw-gitter"); g.appendChild(s); d.appendChild(g);
    var hin = el("div", "ts-kw-hinweise");
    [["h", "Waagerecht"], ["v", "Senkrecht"]].forEach(function (r) {
      var liste = k.gesetzt.filter(function (x) { return x.dir === r[0]; });
      if (!liste.length) return;
      var sp = el("div", "ts-kw-spalte", "<strong>" + r[1] + "</strong>");
      liste.forEach(function (x) { sp.appendChild(el("div", "ts-kw-hinweis", '<span class="nr">' + x.nr + "</span>" + M.inline(x.w.hinweis || x.w.text, ctx))); });
      hin.appendChild(sp);
    });
    d.appendChild(hin);
    if (k.fehlt.length) d.appendChild(el("div", "ts-warnung", "Hinweis: Nicht einbaubar (kein gemeinsamer Buchstabe frei): " + M.esc(k.fehlt.join(", "))));
    return { ganz: d };
  };
  R.suchsel = function (b, ctx) {
    var r = TS.raetsel.suchsel(b.woerter || [], b.groesse, b.richtungen, TS.zufall.fuer(ctx.doc, b, "suchsel")), d = el("div", "ts-suchsel"), f = +b.feld || 6.5;
    var s = svgEl("svg", { viewBox: "0 0 " + (r.n + 0.2) + " " + (r.n + 0.2), width: (r.n + 0.2) * f + "mm", height: (r.n + 0.2) * f + "mm", class: "ts-ss-svg" });
    r.zellen.forEach(function (z) {
      if ((ctx.lsg || ctx.lsgDaten) && z.treffer) s.appendChild(svgEl("rect", { x: z.x - 0.9, y: z.y - 0.9, width: 1, height: 1, class: "treffer" + (ctx.lsg ? "" : " ts-ilsg") }));
      var t = svgEl("text", { x: z.x - 0.4, y: z.y - 0.2 }); t.textContent = z.c; s.appendChild(t);
    });
    s.appendChild(svgEl("rect", { x: 0.05, y: 0.05, width: r.n + 0.1, height: r.n + 0.1, rx: 0.15, class: "rahmen" }));
    var g = el("div", "ts-kw-gitter"); g.appendChild(s); d.appendChild(g);
    d.appendChild(el("div", "ts-wortliste", r.woerter.map(function (w) { return M.inline(w.hinweis || w.text, ctx); }).join(' <span class="ts-trenner">•</span> ')));
    if (r.fehlt.length) d.appendChild(el("div", "ts-warnung", "Hinweis: Kein Platz im Suchsel für: " + M.esc(r.fehlt.join(", ")) + " (Größe erhöhen)"));
    return { ganz: d };
  };
  // ---------------------------------------------------------------- Texte mit Zeilennummern und Anmerkungen
  function anmEinheiten(anm, spalten, mitNr, blockId) {
    if (!anm.length) return [];
    var d = el("div", "ts-anm-liste" + (mitNr ? "" : " ohne-nr")); d.style.columnCount = Math.max(1, +spalten || 1);
    anm.forEach(function (a, i) {
      d.appendChild(el("div", "ts-anm-eintrag", (mitNr ? '<span class="ts-anm-z" data-anm-ref="' + i + '" data-zblock="' + blockId + '">?</span>' : "") +
        (a.lemma ? "<em>" + M.inline(a.lemma, {}) + "</em>: " : "") + M.inline(a.text, {})));
    });
    return [{ el: d }];
  }
  // Dramensatz: jede Zeile eine eigene Einheit (Vers mit Sprecherspalte oder Regieanweisung)
  function dramaEinheiten(b, c) {
    var w = (+b.sprecherbreite >= 0 && b.sprecherbreite !== "" ? +b.sprecherbreite : 23) + "mm";
    return M.drama(b.text).map(function (z) {
      var d;
      if (z.art === "regie") { d = el("div", "ts-dr-zeile ts-dr-regie", '<span class="ts-dr-text">' + M.inline(z.text, c) + "</span>"); d.style.paddingLeft = w; }
      else {
        d = el("div", "ts-dr-zeile ts-dr-vers" + (z.anti ? " ts-dr-anti" : ""));
        var s = el("span", "ts-dr-sprecher", M.inline(z.sprecher, {})); s.style.width = w;
        d.appendChild(s); d.appendChild(el("span", "ts-dr-text", M.inline(z.text, c) || "&nbsp;"));
      }
      return { el: d };
    });
  }
  function zeilentext(b, ctx, cls, zeilen, titel, nachweis, einzugMm) {
    var anm = [], c = { lsg: ctx.lsg, anm: anm, markierung: b.markierung };
    var sp = Math.max(1, +b.spalten || 1);
    var dr = !!b.drama;
    if (dr) sp = 1;
    var abs = dr ? dramaEinheiten(b, c) : absatzEinheiten(b.text, c, "ts-zz");
    var za = parseFloat(String(b.zeilenabstand || 1).replace(",", ".")) || 1;
    var mod = +zeilen || 0;
    function huelle(erstes) {
      var a = el("div", "ts-box " + cls + (erstes ? "" : " ts-forts") + (mod > 0 ? " ts-mit-nr" : "") + (dr ? " ts-drama" : ""));
      if (einzugMm != null && !dr) a.style.paddingLeft = einzugMm + "mm";
      if (erstes && titel) a.appendChild(el("div", "ts-box-titel", titel));
      var innen = el("div", "ts-zz-text");
      innen.setAttribute("data-zblock", b.id); innen.setAttribute("data-zmod", mod);
      innen.setAttribute("data-zstart", Math.round(+b.start || 1));
      if (dr) innen.setAttribute("data-zdrama", "1");
      innen.style.lineHeight = (1.25 * za).toFixed(3);
      if (sp > 1) { innen.style.columnCount = sp; innen.classList.add("ts-spalten"); }
      a.appendChild(innen);
      return { aussen: a, innen: innen };
    }
    var e = abs.slice();
    // Anmerkungsliste und Nachweis kommen in einen eigenen Bereich ausserhalb der Spalten
    anmEinheiten(anm, b.anmspalten, mod > 0 || cls === "ts-uebersetzung", b.id).forEach(function (u) { u.ausserhalb = true; e.push(u); });
    if (nachweis) e.push({ el: el("div", "ts-nachweis", M.inline(nachweis, {})), ausserhalb: true, klebVor: true });
    return { huelle: huelle, einheiten: e, unteilbar: sp > 1 };
  }
  R.quelle = function (b, ctx) {
    var t = "M" + (ctx.quellenr[b.id] || "?") + (b.titel ? ": " + M.inline(b.titel, {}) : "");
    return zeilentext(b, ctx, "ts-quelle", b.zeilen, t, b.nachweis);
  };
  R.info = function (b, ctx) { return zeilentext(b, ctx, "ts-info", b.zeilen, b.titel ? M.inline(b.titel, {}) : "", ""); };
  R.uebersetzung = function (b, ctx) { var r = zeilentext(b, ctx, "ts-uebersetzung", b.zeilen || 5, "", "", +b.einzug || 12); return r; };
  // ---------------------------------------------------------------- Medien
  R.bild = function (b, ctx) {
    var d = el("div", "ts-bild"), m = ctx.doc.medien[b.medium];
    if (m) d.appendChild(TS.bilder.bildElement(m, b.zuschnitt, Math.min(1, +b.groesse || 1) * 100));
    else d.appendChild(el("div", "ts-bild-leer", "Bild wählen"));
    if (b.titel) d.appendChild(el("div", "ts-bild-titel", M.inline(b.titel, {})));
    var ang = bildangabe(b); if (ang) d.appendChild(el("div", "ts-bild-angabe", M.esc(ang)));
    return { ganz: d };
  };
  function bildangabe(b) { return [b.urheber, b.lizenz, b.quelle].filter(function (x) { return x && String(x).trim(); }).join(", "); }
  R.bildnachweise = function (b, ctx) {
    var e = [];
    if (ctx.nachweise.length) {
      e.push({ el: el("div", "ts-bn-titel", "Bildnachweise") });
      ctx.nachweise.forEach(function (n) { e.push({ el: el("div", "ts-bn-eintrag", '<span class="ts-bn-nr">Abb.&thinsp;' + n.nr + "</span>" + (n.titel ? M.inline(n.titel, {}) + ": " : "") + M.esc(n.angabe)) }); });
    }
    return { huelle: plain("ts-bildnachweise"), einheiten: e };
  };
  R.tabelle = function (b, ctx) {
    var z = b.zellen || [], kopf = b.kopfzeile && z.length ? z[0] : null, rumpf = kopf ? z.slice(1) : z;
    var n = Math.max.apply(null, z.map(function (r) { return r.length; }).concat([1]));
    function zeile(r, tag) { var tr = el("tr"); for (var i = 0; i < n; i++) tr.appendChild(el(tag, "", M.inline(r[i] || "", ctx) || "&nbsp;")); return tr; }
    function huelle() {
      var a = el("div", "ts-tabelle"), t = el("table"), tb = el("tbody");
      if (kopf) { var th = el("thead"); th.appendChild(zeile(kopf, "th")); t.appendChild(th); }
      t.appendChild(tb); a.appendChild(t);
      return { aussen: a, innen: tb };
    }
    var e = rumpf.map(function (r) { return { el: zeile(r, "td") }; });
    if (b.beschriftung || b.titel) {
      var cap = (b.beschriftung ? "<strong>Tabelle " + (ctx.tabnr[b.id] || "?") + "</strong>" + (b.titel ? ": " : "") : "") + (b.titel ? M.inline(b.titel, {}) : "");
      e.push({ el: el("div", "ts-tab-caption", cap), ausserhalb: true, klebVor: true });
    }
    return { huelle: huelle, einheiten: e };
  };
  R.qr = function (b, ctx) {
    var d = el("div", "ts-qr"), g = +b.groesse || 25;
    var q = el("div", "ts-qr-code"); q.style.width = q.style.height = g + "mm";
    try { var qr = qrcode(0, "M"); qr.addData(unescape(encodeURIComponent(b.inhalt || " "))); qr.make(); q.innerHTML = qr.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); } catch (e) { q.textContent = "QR-Fehler"; }
    d.appendChild(q);
    var txt = b.erklaerung ? du(ctx, "Scanne den QR-Code mit der Kamera deines Handys oder Tablets.", "Scannen Sie den QR-Code mit der Kamera Ihres Handys oder Tablets.") : b.text;
    if (txt) d.appendChild(el("div", "ts-qr-text", M.block(txt, ctx)));
    return { ganz: d };
  };
  var SPRACHE = { java: "java", python: "python", sql: "sql", html: "xml", xml: "xml", javascript: "javascript", c: "c", text: "plaintext", pseudocode: "pseudocode" };
  function pseudo(z) {
    var w = /\b(WENN|DANN|SONST|ENDE|SOLANGE|TUE|FÜR|FUER|VON|BIS|SCHRITT|WIEDERHOLE|GIB|ZURÜCK|ZURUECK|AUS|LIES|EIN|FUNKTION|PROZEDUR|ALGORITHMUS|UND|ODER|NICHT|WAHR|FALSCH|JEDES|JEDEN|IN|MIT|RÜCKGABE)\b/g;
    var i = z.indexOf("//"), kom = "";
    if (i >= 0) { kom = '<span class="hljs-comment">' + M.esc(z.slice(i)) + "</span>"; z = z.slice(0, i); }
    return M.esc(z).replace(w, '<span class="hljs-keyword">$1</span>') + kom;
  }
  R.code = function (b, ctx) {
    var zeilen = String(b.code || "").replace(/\t/g, "    ").split("\n");
    // gemeinsamen Einzug entfernen
    var ein = zeilen.filter(function (z) { return z.trim(); }).map(function (z) { return /^ */.exec(z)[0].length; });
    var min = ein.length ? Math.min.apply(null, ein) : 0;
    zeilen = zeilen.map(function (z) { return z.slice(min); });
    var mark = {};
    String(b.markiere || "").split(/[,\s]+/).forEach(function (t) {
      var m = /^(\d+)-(\d+)$/.exec(t); if (m) { for (var i = +m[1]; i <= +m[2]; i++) mark[i] = true; } else if (+t) mark[+t] = true;
    });
    var spr = SPRACHE[b.sprache] || b.sprache || "plaintext", start = +b.start || 1;
    var e = zeilen.map(function (z, i) {
      var luecken = [];
      var roh = z.replace(/§(.*?)§/g, function (_, c) { luecken.push(c); return "\uE000" + String.fromCharCode(0xE100 + luecken.length - 1) + "\uE001"; });
      var html;
      if (spr === "pseudocode") html = pseudo(roh);
      else { try { html = window.hljs && hljs.getLanguage(spr) ? hljs.highlight(roh, { language: spr, ignoreIllegals: true }).value : M.esc(roh); } catch (er) { html = M.esc(roh); } }
      html = html.replace(/\uE000([\uE100-\uE1FF])\uE001/g, function (_, n) {
        var c = luecken[n.charCodeAt(0) - 0xE100], w = Math.max(6, c.length + 2);
        return '<span class="ts-code-luecke" style="min-width:' + w + 'ch"' + (ctx.lsgDaten ? ' data-lsg="' + M.esc(c) + '"' : "") + ">" + (ctx.lsg ? '<span class="ts-lsgtext">' + M.esc(c) + "</span>" : "") + "</span>";
      });
      var nr = start + i;
      var d = el("div", "ts-code-zeile" + (mark[nr] ? " markiert" : ""), (b.zeilennummern !== false ? '<span class="ts-code-nr">' + nr + "</span>" : "") + '<span class="ts-code-txt">' + (html || " ") + "</span>");
      return { el: d };
    });
    function huelle(erstes) {
      var a = el("div", "ts-box ts-code schrift-" + (b.schrift || "klein") + (erstes ? "" : " ts-forts") + (b.zeilennummern !== false ? " mit-nr" : ""));
      if (erstes && b.titel) a.appendChild(el("div", "ts-code-titel", M.inline(b.titel, {})));
      var i = el("div", "ts-code-inhalt"); a.appendChild(i);
      return { aussen: a, innen: i };
    }
    return { huelle: huelle, einheiten: e };
  };
  // ---------------------------------------------------------------- Mathematik
  R.formel = function (b) { return { ganz: el("div", "ts-formel", M.mathe(b.latex || "", true)) }; };
  function bereich(s, def) { var m = /^\s*(-?[\d.,]+)\s*:\s*(-?[\d.,]+)\s*$/.exec(s || ""); return m ? [parseFloat(m[1].replace(",", ".")), parseFloat(m[2].replace(",", "."))] : def; }
  function tickSchritt(spanne) { var r = spanne / 10, p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  R.graph = function (b, ctx) {
    var xb = bereich(b.x, [-5, 5]), yb = bereich(b.y, null), fs = [], fehler = [];
    (b.funktionen || []).forEach(function (t) { try { fs.push(A.compile(t)); } catch (e) { fehler.push(t + ": " + e.message); } });
    var N = 240, kurven = fs.map(function (f) { var p = []; for (var i = 0; i <= N; i++) { var x = xb[0] + (xb[1] - xb[0]) * i / N, y; try { y = f(x); } catch (e) { y = NaN; } p.push([x, y]); } return p; });
    if (!yb) {
      var ys = []; kurven.forEach(function (k) { k.forEach(function (p) { if (isFinite(p[1])) ys.push(p[1]); }); });
      ys.sort(function (a, c) { return a - c; });
      var lo = ys.length ? ys[Math.floor(ys.length * 0.02)] : -5, hi = ys.length ? ys[Math.floor(ys.length * 0.98) - 1 >= 0 ? Math.floor(ys.length * 0.98) - 1 : 0] : 5;
      if (!(hi > lo)) { lo -= 1; hi += 1; }
      var pad = (hi - lo) * 0.08; yb = [Math.min(0, lo - pad), Math.max(0, hi + pad)];
    }
    var W = 400, H = 300, sx = W / (xb[1] - xb[0]), sy = H / (yb[1] - yb[0]);
    function X(x) { return (x - xb[0]) * sx; } function Y(y) { return H - (y - yb[0]) * sy; }
    var s = svgEl("svg", { viewBox: "-24 -14 " + (W + 44) + " " + (H + 34), class: "ts-graph-svg" });
    var tx = tickSchritt(xb[1] - xb[0]), ty = tickSchritt(yb[1] - yb[0]);
    function gitter(schritt, cls) {
      for (var x = Math.ceil(xb[0] / schritt) * schritt; x <= xb[1] + 1e-9; x += schritt) s.appendChild(svgEl("line", { x1: X(x), y1: 0, x2: X(x), y2: H, class: cls }));
      for (var y = Math.ceil(yb[0] / (schritt * ty / tx)) * (schritt * ty / tx); y <= yb[1] + 1e-9; y += schritt * ty / tx) s.appendChild(svgEl("line", { x1: 0, y1: Y(y), x2: W, y2: Y(y), class: cls }));
    }
    gitter(tx / 2, "fein"); gitter(tx, "grob");
    var x0 = Math.min(Math.max(0, xb[0]), xb[1]), y0 = Math.min(Math.max(0, yb[0]), yb[1]);
    s.appendChild(svgEl("line", { x1: 0, y1: Y(y0), x2: W + 12, y2: Y(y0), class: "achse" }));
    s.appendChild(svgEl("line", { x1: X(x0), y1: H, x2: X(x0), y2: -10, class: "achse" }));
    s.appendChild(svgEl("path", { d: "M" + (W + 12) + " " + Y(y0) + "l-7 -3v6z", class: "pfeil" }));
    s.appendChild(svgEl("path", { d: "M" + X(x0) + " -10l-3 7h6z", class: "pfeil" }));
    function txt(x, y, t, a) { var e = svgEl("text", { x: x, y: y, "text-anchor": a || "middle" }); e.textContent = t; s.appendChild(e); }
    for (var x = Math.ceil(xb[0] / tx) * tx; x <= xb[1] + 1e-9; x += tx) if (Math.abs(x) > 1e-9) txt(X(x), Y(y0) + 12, A.zahl(x));
    for (var y = Math.ceil(yb[0] / ty) * ty; y <= yb[1] + 1e-9; y += ty) if (Math.abs(y) > 1e-9) txt(X(x0) - 4, Y(y) + 3.5, A.zahl(y), "end");
    txt(W + 16, Y(y0) + 4, "x", "start"); txt(X(x0) + 6, -6, "y", "start");
    var zeigen = !b.leer || ctx.lsg || ctx.lsgDaten, versteckt = b.leer && !ctx.lsg;
    if (zeigen) kurven.forEach(function (k) {
      var d = "", auf = false;
      k.forEach(function (p) { var ok = isFinite(p[1]) && p[1] > yb[0] - (yb[1] - yb[0]) && p[1] < yb[1] + (yb[1] - yb[0]); if (ok) { d += (auf ? "L" : "M") + X(p[0]).toFixed(2) + " " + Y(p[1]).toFixed(2); auf = true; } else auf = false; });
      s.appendChild(svgEl("path", { d: d, class: "kurve" + (b.leer ? " lsg" : "") + (versteckt ? " ts-ilsg" : ""), "clip-path": "url(#k" + b.id + ")" }));
    });
    var cp = svgEl("clipPath", { id: "k" + b.id }); cp.appendChild(svgEl("rect", { x: 0, y: 0, width: W, height: H })); s.insertBefore(cp, s.firstChild);
    var d = el("div", "ts-graph"); s.style.width = Math.min(1, +b.groesse || 0.75) * 100 + "%"; d.appendChild(s);
    if (fehler.length) d.appendChild(el("div", "ts-warnung", "Hinweis: " + M.esc(fehler.join("; "))));
    return { ganz: d };
  };
  R.wertetabelle = function (b, ctx) {
    var xs = A.werteliste(b.xwerte), f = null, d = el("div", "ts-wertetabelle");
    try { f = A.compile(b.funktion); } catch (e) { d.appendChild(el("div", "ts-warnung", "Hinweis: Term nicht lesbar: " + M.esc(e.message))); }
    var h = '<table><tr><th>' + M.mathe("x") + "</th>" + xs.map(function (x) { return "<td>" + M.mathe(A.zahl(x).replace("−", "-").replace(",", "{,}")) + "</td>"; }).join("") + "</tr><tr><th>" + M.mathe(b.name || "y") + "</th>";
    h += xs.map(function (x) {
      var y; try { y = f ? f(x) : NaN; } catch (e) { y = NaN; }
      if (!ctx.lsg || !f) return "<td" + (ctx.lsgDaten && f ? ' class="ts-wt-feld" data-lsg="' + (isFinite(y) ? A.zahl(y) : "–") + '"' : "") + "></td>";
      return '<td class="ts-lsgtext">' + (isFinite(y) ? M.mathe(A.zahl(y).replace("−", "-").replace(",", "{,}")) : "–") + "</td>";
    }).join("") + "</tr></table>";
    d.insertAdjacentHTML("beforeend", h);
    return { ganz: d };
  };
  function rechnenListe(doc, b) {
    var r = TS.zufall.fuer(doc, b, "rechnen"), arten = ["plus", "minus", "mal", "geteilt"], liste = [];
    var bis = Math.max(3, +b.bis || 100), fak = Math.max(2, +b.faktor || 10);
    for (var i = 0; i < (+b.anzahl || 0); i++) {
      var art = b.art === "gemischt" ? arten[r.ganz(0, 3)] : b.art, a, c, e, op;
      if (art === "minus") { a = r.ganz(2, bis); c = r.ganz(1, a - 1); e = a - c; op = "−"; }
      else if (art === "mal") { a = r.ganz(2, fak); c = r.ganz(2, fak); e = a * c; op = "·"; }
      else if (art === "geteilt") { c = r.ganz(2, fak); e = r.ganz(2, fak); a = c * e; op = ":"; }
      else { e = r.ganz(2, bis); a = r.ganz(1, e - 1); c = e - a; op = "+"; }
      liste.push({ a: a, op: op, c: c, e: e });
    }
    return liste;
  }
  R.rechnen = function (b, ctx) {
    var i, liste = rechnenListe(ctx.doc, b).map(function (x) {
      return '<div class="ts-rechnung"><span class="aufg">' + x.a + " " + x.op + " " + x.c + " =</span>" +
        '<span class="erg"' + (ctx.lsgDaten ? ' data-lsg="' + x.e + '"' : "") + ">" + (ctx.lsg ? '<span class="ts-lsgtext">' + x.e + "</span>" : "") + "</span></div>";
    });
    var sp = Math.max(1, +b.spalten || 2), e2 = [];
    for (i = 0; i < liste.length; i += sp) { var z = el("div", "ts-rechnen-zeile", liste.slice(i, i + sp).join("")); z.style.gridTemplateColumns = "repeat(" + sp + ", 1fr)"; e2.push({ el: z }); }
    return { huelle: plain("ts-rechnen"), einheiten: e2, flach: true };
  };
  R.zahlenstrahl = function (b) {
    var von = +b.von || 0, bis = +b.bis, sch = +b.schritt || 1, n = Math.max(1, Math.round((bis - von) / sch)), be = Math.max(1, +b.beschriftung || 1);
    var W = 1000, u = (W - 50) / n, s = svgEl("svg", { viewBox: "-25 -20 " + (W + 30) + " 60", class: "ts-zs-svg" });
    s.appendChild(svgEl("line", { x1: -10, y1: 0, x2: W - 10, y2: 0, class: "achse" }));
    s.appendChild(svgEl("path", { d: "M" + W + " 0l-14 -6v12z", class: "pfeil" }));
    for (var i = 0; i <= n; i++) {
      var gross = i % be === 0, x = i * u;
      s.appendChild(svgEl("line", { x1: x, y1: gross ? -9 : -5, x2: x, y2: gross ? 9 : 5, class: gross ? "gross" : "klein" }));
      if (gross && (!b.leer || i === 0 || i === n)) { var t = svgEl("text", { x: x, y: 30, "text-anchor": "middle" }); t.textContent = A.zahl(von + i * sch); s.appendChild(t); }
    }
    var d = el("div", "ts-zahlenstrahl"); d.appendChild(s); return { ganz: d };
  };
  R.koordinatensystem = function (b) {
    var xb = bereich(b.x, [-5, 5]), yb = bereich(b.y, [-5, 5]), e = +b.einheit || 5;
    xb = [Math.round(xb[0]), Math.round(xb[1])]; yb = [Math.round(yb[0]), Math.round(yb[1])];
    var w = xb[1] - xb[0] + 1.6, h = yb[1] - yb[0] + 1.6;
    var s = svgEl("svg", { viewBox: (xb[0] - 0.3) + " " + (-yb[1] - 1.1) + " " + (w + 0.4) + " " + (h + 0.4), width: (w + 0.4) * e + "mm", height: (h + 0.4) * e + "mm", class: "ts-ks-svg" });
    for (var x = xb[0]; x <= xb[1]; x++) s.appendChild(svgEl("line", { x1: x, y1: -yb[0], x2: x, y2: -yb[1], class: "gitter" }));
    for (var y = yb[0]; y <= yb[1]; y++) s.appendChild(svgEl("line", { x1: xb[0], y1: -y, x2: xb[1], y2: -y, class: "gitter" }));
    s.appendChild(svgEl("line", { x1: xb[0], y1: 0, x2: xb[1] + 0.8, y2: 0, class: "achse" }));
    s.appendChild(svgEl("line", { x1: 0, y1: -yb[0], x2: 0, y2: -yb[1] - 0.8, class: "achse" }));
    s.appendChild(svgEl("path", { d: "M" + (xb[1] + 0.8) + " 0l-.4 -.16v.32z", class: "pfeil" }));
    s.appendChild(svgEl("path", { d: "M0 " + (-yb[1] - 0.8) + "l-.16 .4h.32z", class: "pfeil" }));
    function t(x, y, s2, a) { var e2 = svgEl("text", { x: x, y: y, "text-anchor": a || "middle" }); e2.textContent = s2; s.appendChild(e2); }
    for (x = xb[0]; x <= xb[1]; x++) if (x) { s.appendChild(svgEl("line", { x1: x, y1: -0.15, x2: x, y2: 0.15, class: "achse" })); t(x, 0.55, String(x).replace("-", "−")); }
    for (y = yb[0]; y <= yb[1]; y++) if (y) { s.appendChild(svgEl("line", { x1: -0.15, y1: -y, x2: 0.15, y2: -y, class: "achse" })); t(-0.25, -y + 0.13, String(y).replace("-", "−"), "end"); }
    t(xb[1] + 1, 0.15, "x", "start"); t(0.2, -yb[1] - 0.75, "y", "start");
    var d = el("div", "ts-ks"); d.appendChild(s); return { ganz: d };
  };
  // ---------------------------------------------------------------- Bewertung
  R.erwartungshorizont = function (b, ctx) {
    function huelle() {
      var a = el("div", "ts-ewh"), t = el("table"), tb = el("tbody");
      t.innerHTML = "<thead><tr><th>Aufg.</th><th>Erwartete Leistung</th><th>max.</th><th>erreicht</th></tr></thead>";
      t.appendChild(tb); a.appendChild(t); return { aussen: a, innen: tb };
    }
    var summe = 0, e = ctx.erwartungen.map(function (r) {
      summe += MO.zahl(r.punkte);
      return { el: el("tr", "", "<td>" + r.label + "</td><td>" + M.block(r.text, {}) + "</td><td>" + (String(r.punkte).trim() ? A.zahl(r.punkte) : "") + "</td><td></td>") };
    });
    e.push({ el: el("tr", "ts-ewh-summe", '<td></td><td>Summe</td><td>' + A.zahl(summe) + "</td><td></td>") });
    return { huelle: huelle, einheiten: e };
  };
  R.punktefeld = function (b, ctx) {
    return { ganz: el("div", "ts-punktefeld", 'Punkte: <span class="ts-linie" style="width:14mm"></span>&thinsp;/&thinsp;' + A.zahl(ctx.gesamt) +
      '<span class="sp"></span>Note: <span class="ts-linie" style="width:22mm"></span><span class="sp"></span>Unterschrift: <span class="ts-linie" style="width:45mm"></span>') };
  };
  R.glueckauf = function (b) {
    var d = el("div", "ts-glueckauf ausr-" + (b.ausrichtung || "mitte")), g = +b.groesse || 22;
    var svg = '<svg class="ts-ga-svg" viewBox="-1.75 -1.85 3.5 3.5" width="' + g + 'mm" height="' + g + 'mm" aria-hidden="true">' +
      '<g transform="rotate(-40)"><path d="M0 1.5V-1.15" stroke="#734d26" stroke-width=".19" stroke-linecap="round"/><rect x="-.42" y="-1.55" width=".84" height=".5" fill="#333"/></g>' +
      '<g transform="rotate(40)"><path d="M0 1.5V-1.15" stroke="#734d26" stroke-width=".19" stroke-linecap="round"/><path d="M-.28 -1.05H.3L.95 -1.3L.3 -1.55H-.28z" fill="#333"/></g></svg>';
    d.innerHTML = (b.oben ? '<div class="ts-ga-oben">' + M.inline(b.oben, {}) + "</div>" : "") + '<div class="ts-ga-bild">' + svg + "</div>" +
      (b.text ? '<div class="ts-ga-text">' + M.inline(b.text, {}) + "</div>" : "");
    return { ganz: d };
  };
  var SEK1 = [["1", 87], ["2", 73], ["3", 59], ["4", 45], ["5", 18], ["6", 0]];
  var SEK2 = [["15", 95], ["14", 90], ["13", 85], ["12", 80], ["11", 75], ["10", 70], ["9", 65], ["8", 60], ["7", 55], ["6", 50], ["5", 45], ["4", 39], ["3", 33], ["2", 27], ["1", 20], ["0", 0]];
  R.notenspiegel = function (b, ctx) {
    var rows = [], liste = String(b.liste || "").replace(/\s/g, "");
    if (liste) liste.split(",").forEach(function (t) { var kv = t.split("="); if (kv.length === 2) rows.push([kv[0], A.zahl(kv[1])]); });
    else {
      var tab = b.stufe === "sek2" ? SEK2 : SEK1, g = ctx.gesamt, pz = String(b.prozent || "").split(/[,;\s]+/).filter(Boolean).map(Number);
      tab.forEach(function (e, i) {
        var p = pz[i] != null ? pz[i] : e[1]; if (pz.length && i >= pz.length) p = 0;
        rows.push([e[0], g ? A.zahl(Math.ceil(g * p / 100 * 2 - 1e-9) / 2) : "?"]);
      });
    }
    var kopf = b.stufe === "sek2" && !liste ? "Punkte" : "Note";
    var h = "<table><tr><th>" + kopf + "</th>" + rows.map(function (r) { return "<td>" + M.esc(r[0]) + "</td>"; }).join("") + "</tr><tr><th>ab</th>" + rows.map(function (r) { return "<td>" + r[1] + "</td>"; }).join("") + "</tr></table>";
    return { ganz: el("div", "ts-notenspiegel", h) };
  };
  // ---------------------------------------------------------------- Allgemein
  function sichtbar(b, ctx) { return !b.sichtbar || b.sichtbar === "immer" || (b.sichtbar === "ab" && !ctx.lsg) || (b.sichtbar === "lsg" && (ctx.lsg || ctx.lsgDaten)); }
  function render(b, ctx) {
    var f = R[b.typ];
    if (!f) return { ganz: el("div", "ts-warnung", "Unbekannter Baustein: " + M.esc(b.typ)) };
    try { return f(b, ctx); } catch (e) { console.error(e); return { ganz: el("div", "ts-warnung", "Fehler in " + M.esc(b.typ) + ": " + M.esc(e.message)) }; }
  }
  // ganzer Block als ein Element (fuer nicht umbrechende Nutzung)
  function zusammensetzen(r) {
    if (r.ganz) return r.ganz;
    var h = r.huelle(true), aussen = h.aussen;
    r.einheiten.forEach(function (u) { (u.ausserhalb ? aussen : h.innen).appendChild(u.el); });
    return aussen;
  }
  return { render: render, zusammensetzen: zusammensetzen, sichtbar: sichtbar, bildangabe: bildangabe, el: el, kurzantwortRaster: kurzantwortRaster, rechnenListe: rechnenListe };
})();
