/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Seitenmaschine: verteilt Zeilen auf Seiten, bricht lange Bloecke zeilenweise um */
var TS = window.TS || (window.TS = {});
TS.seiten = (function () {
  var B = TS.bloecke, MO = TS.modell, el = TS.bloecke.el;
  var FORMATE = {
    a4hoch: { w: 210, h: 297, l: 22, r: 18, o: 12, u: 22 },
    a4quer: { w: 297, h: 210, l: 22, r: 18, o: 12, u: 22 },
    folie43: { w: 254, h: 190.5, l: 15, r: 15, o: 15, u: 18 },
    folie169: { w: 338.67, h: 190.5, l: 15, r: 15, o: 15, u: 18 }
  };
  var FARBEN = { blau: "#2B6CB0", gruen: "#2F855A", rot: "#C53030", orange: "#DD6B20", grau: "#4A5568" };
  function geometrie(e) {
    var f = Object.assign({}, FORMATE[e.seitenformat] || FORMATE.a4hoch);
    // mit Schulkopf: Kopf 8 mm unter der Kante, Text darunter
    if (e.schule) { f.kopf = 8; f.o = f.o === 12 ? 22 : f.o + 9; } else f.kopf = Math.max(4, f.o - 7);
    return f;
  }
  // ---------------------------------------------------------------- Vorlauf: Nummern, Nachweise, Erwartungen
  function vorlauf(doc, lsg, opt) {
    var auto = TS.verknuepfung.sammeln(doc), EW = TS.verknuepfung.erwartung;
    var ctx = { doc: doc, auto: auto, lsg: lsg, lsgDaten: !!(opt && opt.lsgDaten), nr: {}, quellenr: {}, tabnr: {}, bildnr: {}, nachweise: [], erwartungen: [], gesamt: MO.gesamtpunkte(doc, auto), fuss: "" };
    var a = 0, q = 0, t = 0, bi = 0;
    MO.jedeListe(doc, function (b, liste, i, zeile, eltern) {
      if (!B.sichtbar(b, ctx)) return;
      if (b.typ === "aufgabe") {
        ctx.nr[b.id] = ++a;
        var ea = EW(b, auto[b.id], (b.teile || []).some(function (te) { return MO.gesetzt(te.punkte) || (te.id && auto[te.id]) || EW(te); }));
        if (ea) ctx.erwartungen.push({ label: String(a), text: ea.text, punkte: ea.punkte });
        var teile = (b.teile || []).slice();
        if (b.mischen && teile.length > 1) TS.zufall.fuer(doc, b, "mischen").mischen(teile);
        teile.forEach(function (te, j) {
          var et = EW(te, te.id && auto[te.id]);
          if (et) ctx.erwartungen.push({ label: a + String.fromCharCode(97 + j) + ")", text: et.text, punkte: et.punkte });
        });
      }
      if (b.typ === "quelle") ctx.quellenr[b.id] = ++q;
      if (b.typ === "tabelle" && b.beschriftung) ctx.tabnr[b.id] = ++t;
      if (b.typ === "bild") {
        ctx.bildnr[b.id] = ++bi;
        var ang = B.bildangabe(b);
        if (ang) ctx.nachweise.push({ nr: bi, titel: b.titel, angabe: ang });
      }
      if ((b.typ === "kopf" || b.typ === "deckblatt") && !ctx.fuss) {
        var vorne = b.typ === "kopf" ? b.fach : b.kurs;
        ctx.fuss = TS.markup.esc([vorne, TS.markup.klartext(b.titel)].filter(Boolean).join(" · "));
      }
    });
    return ctx;
  }
  // ---------------------------------------------------------------- Seiten
  function seitenRahmen(doc, geo, ctx) {
    var e = doc.einstellungen, s = el("div", "seite");
    s.style.width = geo.w + "mm"; s.style.height = geo.h + "mm";
    var kopf = el("div", "seite-kopf" + (e.schule ? " mit-schule" : ""));
    kopf.style.left = geo.l + "mm"; kopf.style.right = geo.r + "mm"; kopf.style.top = geo.kopf + "mm";
    if (e.schule) {
      var re = [];
      if (e.schuljahr) re.push("Schuljahr " + TS.markup.esc(e.schuljahr));
      if (e.kopfrechts) re.push(TS.markup.esc(e.kopfrechts));
      kopf.innerHTML = '<div class="kl"><strong>' + TS.markup.esc(e.schule) + "</strong><br>" + TS.markup.esc(e.kurs || "") + "</div>" +
        '<div class="km">' + (ctx.lsg ? "Lösungsblatt" : "") + '</div><div class="kr">' + re.join("<br>") + "</div>";
    } else kopf.innerHTML = '<div class="kl"></div><div class="km"></div><div class="kr lsg">' + (ctx.lsg ? "Lösungsblatt" : "") + "</div>";
    var inhalt = el("div", "seite-inhalt");
    inhalt.style.left = geo.l + "mm"; inhalt.style.top = geo.o + "mm";
    inhalt.style.width = (geo.w - geo.l - geo.r) + "mm"; inhalt.style.height = (geo.h - geo.o - geo.u) + "mm";
    var fuss = el("div", "seite-fuss");
    fuss.style.left = geo.l + "mm"; fuss.style.right = geo.r + "mm"; fuss.style.bottom = Math.max(6, geo.u - 12) + "mm";
    fuss.innerHTML = '<span class="fl">' + ctx.fuss + '</span><span class="fr"></span>';
    s.appendChild(kopf); s.appendChild(inhalt); s.appendChild(fuss);
    if (e.lochhilfe) { s.appendChild(el("div", "lochmarke oben")); s.appendChild(el("div", "lochmarke unten")); }
    s.__inhalt = inhalt;
    return s;
  }
  function passt(inhalt) { return inhalt.scrollHeight <= inhalt.clientHeight + 0.5; }
  // ---------------------------------------------------------------- Absaetze teilen
  function atomar(n, p) {
    for (var e = n.parentNode; e && e !== p; e = e.parentNode)
      if (e.classList && (e.classList.contains("katex") || e.classList.contains("ts-luecke") || e.classList.contains("ts-mathe") || e.classList.contains("ts-anm"))) return true;
    return false;
  }
  // Wortanfaenge im Absatz: [{node, off}]
  function wortstellen(p) {
    var out = [], w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n, vorLeer = false;
    while ((n = w.nextNode())) {
      if (atomar(n, p)) { vorLeer = false; continue; }
      var s = n.nodeValue;
      for (var i = 0; i < s.length; i++) {
        var leer = /\s/.test(s[i]);
        if (!leer && vorLeer && out.length >= 0) out.push({ node: n, off: i });
        vorLeer = leer;
      }
    }
    return out;
  }
  // Absatz-Kopie auf die ersten k Woerter kuerzen (vorne) bzw. alles vor Wort k entfernen (hinten)
  function kopfTeil(orig, k) {
    var c = orig.cloneNode(true), st = wortstellen(c), r = document.createRange();
    r.setStart(st[k].node, st[k].off); r.setEndAfter(c.lastChild); r.deleteContents();
    return c;
  }
  function restTeil(orig, k) {
    var c = orig.cloneNode(true), st = wortstellen(c), r = document.createRange();
    r.setStartBefore(c.firstChild); r.setEnd(st[k].node, st[k].off); r.deleteContents();
    // leere Huellen am Anfang entfernen
    c.classList.add("ts-forts-absatz");
    return c;
  }
  function teileAbsatz(p, inhalt) {
    var orig = p.cloneNode(true), st = wortstellen(orig);
    if (!st.length) return null;
    var lo = 0, hi = st.length - 1, best = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1, kopfEl = kopfTeil(orig, mid);
      p.innerHTML = kopfEl.innerHTML;
      if (passt(inhalt)) { best = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (best < 0) { p.innerHTML = orig.innerHTML; return null; }
    var k = kopfTeil(orig, best); p.innerHTML = k.innerHTML; p.classList.add("ts-geteilt");
    return restTeil(orig, best);
  }
  // letzte Zeile eines Absatzes abtrennen (fuer Nachweis, der an der letzten Zeile klebt)
  function letzteZeileAb(p) {
    var orig = p.cloneNode(true), st = wortstellen(p);
    if (!st.length) return null;
    var r = document.createRange(), tops = st.map(function (s) { r.setStart(s.node, s.off); r.setEnd(s.node, Math.min(s.off + 1, s.node.length)); var rc = r.getClientRects()[0]; return rc ? rc.top : 0; });
    var letzte = Math.max.apply(null, tops), k = -1;
    for (var i = 0; i < tops.length; i++) if (tops[i] >= letzte - 1) { k = i; break; }
    if (k <= 0) return null;
    var kopfEl = kopfTeil(orig, k); p.innerHTML = kopfEl.innerHTML; p.classList.add("ts-geteilt");
    return restTeil(orig, k);
  }
  // ---------------------------------------------------------------- Satz
  function setzen(doc, lsg, ziel, opt) {
    var ctx = vorlauf(doc, lsg, opt), geo = geometrie(doc.einstellungen), seiten = [];
    var e = doc.einstellungen;
    ziel.innerHTML = "";
    ziel.className = "satz farbe-" + (e.farbe || "blau") + " schrift-" + (e.schrift || "standard") + " format-" + e.seitenformat + (lsg ? " lsg" : "");
    ziel.style.setProperty("--akzent", FARBEN[e.farbe] || e.farbe || FARBEN.blau);
    ziel.style.setProperty("--lsg", e.farbe === "gruen" ? "#C53030" : "#2F855A");
    var seite, inhalt, leer;
    function neueSeite() {
      seite = seitenRahmen(doc, geo, ctx); inhalt = seite.__inhalt; leer = true;
      ziel.appendChild(seite); seiten.push(seite);
    }
    neueSeite();
    // Ueberschrift-Zeile am Seitenende mit auf die neue Seite nehmen
    function neueSeiteMitUeberschrift(vor) {
      var mit = vor && vor.__ueberschrift && vor.previousElementSibling ? vor : null;
      if (mit) inhalt.removeChild(mit);
      neueSeite();
      if (mit) { inhalt.appendChild(mit); leer = false; }
    }
    function zeilenEl(z) {
      var d = el("div", "ts-zeile ausr-" + (z.ausrichtung || "oben")); d.setAttribute("data-zeile", z.id); return d;
    }
    function zelle(b) {
      var c = el("div", "ts-zelle"); c.style.gridColumn = b.spalte + " / span " + b.breite;
      c.setAttribute("data-block", b.id); c.setAttribute("data-typ", b.typ);
      if (ctx.lsgDaten && !lsg && b.sichtbar === "lsg") c.classList.add("ts-ilsg");
      return c;
    }
    doc.zeilen.forEach(function (z) {
      var bl = z.bloecke.filter(function (b) { return B.sichtbar(b, ctx); });
      if (!bl.length) return;
      var b0 = bl[0];
      if (bl.length === 1 && b0.typ === "neueseite") {
        if (!leer) neueSeite();
        var m = zeilenEl(z), c0 = zelle(b0); c0.appendChild(B.zusammensetzen(B.render(b0, ctx))); m.appendChild(c0); inhalt.appendChild(m);
        return;
      }
      if (bl.length === 1 && b0.typ === "deckblatt") {
        if (!leer) neueSeite();
        seite.classList.add("deckblatt-seite");
        var zd = zeilenEl(z), cd = zelle(b0); cd.appendChild(B.zusammensetzen(B.render(b0, ctx))); zd.appendChild(cd); inhalt.appendChild(zd);
        neueSeite();
        return;
      }
      var r0 = bl.length === 1 ? B.render(b0, ctx) : null;
      var teilbar = r0 && r0.einheiten && !r0.unteilbar && b0.spalte === 1 && b0.breite === 8 && MO.TYPEN[b0.typ].umbruch;
      if (teilbar) return fliessen(z, b0, r0);
      var ze = zeilenEl(z);
      if (bl.length === 1 && (b0.typ === "titel" || b0.typ === "abschnitt")) ze.__ueberschrift = true;
      bl.forEach(function (b, i) {
        var c = zelle(b), r = i === 0 && r0 ? r0 : B.render(b, ctx);
        c.appendChild(B.zusammensetzen(r)); ze.appendChild(c);
      });
      inhalt.appendChild(ze);
      if (!passt(inhalt) && !leer) { var vz = ze.previousElementSibling; ze.parentNode.removeChild(ze); neueSeiteMitUeberschrift(vz); inhalt.appendChild(ze); }
      if (!passt(inhalt)) ze.classList.add("ueberlauf");
      leer = false;
    });
    function fliessen(z, b, r) {
      var fragNr = 0, ze, rahmen, platziert;
      function rahmenAuf(erstes) {
        ze = zeilenEl(z); var c = zelle(b); c.setAttribute("data-frag", fragNr++);
        rahmen = r.huelle(erstes); c.appendChild(rahmen.aussen); ze.appendChild(c); inhalt.appendChild(ze); platziert = 0;
        if (!erstes) ze.classList.add("ts-fortsetzung");
      }
      rahmenAuf(true);
      if (!passt(inhalt) && !leer) { var vf = ze.previousElementSibling; ze.parentNode.removeChild(ze); neueSeiteMitUeberschrift(vf); fragNr = 0; rahmenAuf(true); }
      var warteschlange = r.einheiten.slice();
      while (warteschlange.length) {
        var u = warteschlange.shift();
        var ziel2 = u.ausserhalb ? rahmen.aussen : rahmen.innen;
        ziel2.appendChild(u.el);
        if (passt(inhalt)) { platziert++; leer = false; continue; }
        // passt nicht
        if (u.klebVor && platziert > 0) {
          ziel2.removeChild(u.el);
          var vor = letzteEinheit(rahmen);
          var mit = [];
          if (vor && vor.tagName === "P") { var rest = letzteZeileAb(vor); if (rest) mit.push({ el: rest, text: true }); else { vor.parentNode.removeChild(vor); mit.push({ el: vor, text: true }); } }
          mit.push(u);
          neueSeite(); rahmenAuf(false);
          warteschlange = mit.concat(warteschlange);
          continue;
        }
        if (u.text) {
          var restP = teileAbsatz(u.el, inhalt);
          if (restP) { platziert++; neueSeite(); rahmenAuf(false); warteschlange.unshift({ el: restP, text: true }); continue; }
        }
        ziel2.removeChild(u.el);
        if (platziert === 0) {
          // nichts passt auf diese Seite: ganzen Rahmen auf die naechste Seite
          var warErstes = fragNr === 1;
          inhalt.removeChild(ze);
          if (leer || (inhalt.children.length === 0)) {
            // auch eine leere Seite reicht nicht: trotzdem setzen (Ueberlauf)
            fragNr--; rahmenAuf(warErstes); (u.ausserhalb ? rahmen.aussen : rahmen.innen).appendChild(u.el); ze.classList.add("ueberlauf"); platziert++; leer = false; continue;
          }
          fragNr--; neueSeiteMitUeberschrift(inhalt.lastElementChild); rahmenAuf(warErstes);
          warteschlange.unshift(u); continue;
        }
        neueSeite(); rahmenAuf(false); warteschlange.unshift(u);
      }
      leer = false;
    }
    function letzteEinheit(rahmen) {
      var k = rahmen.innen.lastElementChild;
      return k;
    }
    // leere letzte Seite entfernen
    if (seiten.length > 1 && leer && !inhalt.children.length) { ziel.removeChild(seite); seiten.pop(); }
    // Seitenzahlen, Ueberlauf-Markierung
    seiten.forEach(function (s, i) {
      var fr = s.querySelector(".seite-fuss .fr");
      if (s.classList.contains("deckblatt-seite")) { s.querySelector(".seite-fuss").style.display = "none"; s.querySelector(".seite-kopf").style.display = "none"; }
      fr.textContent = "Seite " + (i + 1) + "/" + seiten.length;
      s.setAttribute("data-seite", i + 1);
    });
    nachLayout(ziel);
    return { seiten: seiten, ctx: ctx };
  }
  // Dramensatz: jeder Vers zaehlt einmal (auch wenn er umbricht); Regie und Antilaben-Fortsetzung zaehlen nicht.
  // Verszahl rechtsbuendig am rechten Rand; Antilaben-Fortsetzung beginnt unter dem Ende des vorigen Verses.
  function dramaZaehlen(texte, nr, mod, anmZeile) {
    var vorher = null;
    texte.forEach(function (t) {
      var box = t.parentNode, br = box.getBoundingClientRect();
      Array.prototype.forEach.call(t.querySelectorAll(".ts-dr-zeile"), function (z) {
        var txt = z.querySelector(".ts-dr-text");
        if (z.classList.contains("ts-dr-anti") && vorher && txt) {
          var r = document.createRange(); r.selectNodeContents(vorher);
          var rs = r.getClientRects(), ende = null;
          for (var i = rs.length - 1; i >= 0; i--) if (rs[i].width > 0.5) { ende = rs[i].right; break; }
          txt.style.paddingLeft = "0px";
          var links = txt.getBoundingClientRect().left;
          if (ende != null && ende > links) txt.style.paddingLeft = (ende - links + 4) + "px";
        }
        var zaehlt = z.classList.contains("ts-dr-vers") && !z.classList.contains("ts-dr-anti");
        if (zaehlt) {
          nr++;
          if (mod > 0 && nr % mod === 0) {
            var zr = z.getBoundingClientRect(), lh = parseFloat(getComputedStyle(z).lineHeight) || (zr.bottom - zr.top);
            var s = el("span", "ts-zn ts-zn-rechts", String(nr));
            s.style.top = (zr.top - br.top) + "px"; s.style.height = lh + "px"; s.style.lineHeight = lh + "px";
            box.appendChild(s);
          }
        }
        if (z.classList.contains("ts-dr-vers") && txt) vorher = txt;
        Array.prototype.forEach.call(z.querySelectorAll(".ts-anm"), function (a) { anmZeile[a.getAttribute("data-anm")] = nr; });
      });
    });
    return nr;
  }
  // ---------------------------------------------------------------- nach dem Satz: Zeilennummern, Anmerkungszeilen, Linien
  function nachLayout(ziel) {
    var gruppen = {};
    Array.prototype.forEach.call(ziel.querySelectorAll(".ts-zz-text[data-zblock]"), function (t) {
      var id = t.getAttribute("data-zblock"); (gruppen[id] = gruppen[id] || []).push(t);
    });
    Object.keys(gruppen).forEach(function (id) {
      var nr = (+gruppen[id][0].getAttribute("data-zstart") || 1) - 1, mod = +gruppen[id][0].getAttribute("data-zmod") || 0, anmZeile = {};
      if (gruppen[id][0].getAttribute("data-zdrama")) nr = dramaZaehlen(gruppen[id], nr, mod, anmZeile);
      else gruppen[id].forEach(function (t) {
        var box = t.parentNode, tr = t.getBoundingClientRect(), br = box.getBoundingClientRect();
        var cs = getComputedStyle(t), spalten = Math.max(1, parseInt(cs.columnCount) || 1), gap = parseFloat(cs.columnGap) || 0;
        var sw = (tr.width - gap * (spalten - 1)) / spalten;
        var zeilen = [];
        var w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), n, r = document.createRange();
        while ((n = w.nextNode())) {
          if (!n.nodeValue.trim() && !(n.parentNode.closest && n.parentNode.closest(".ts-luecke"))) continue;
          r.selectNodeContents(n);
          Array.prototype.forEach.call(r.getClientRects(), function (rc) { if (rc.width > 0.5) zeilen.push({ top: rc.top, bottom: rc.bottom, sp: Math.min(spalten - 1, Math.floor((rc.left - tr.left + 1) / (sw + gap))) }); });
        }
        // Luecken und Formeln zaehlen als Zeileninhalt
        Array.prototype.forEach.call(t.querySelectorAll(".ts-luecke, .ts-mathe"), function (x) {
          var rc = x.getBoundingClientRect(); zeilen.push({ top: rc.top, bottom: rc.bottom, sp: Math.min(spalten - 1, Math.floor((rc.left - tr.left + 1) / (sw + gap))) });
        });
        zeilen.sort(function (a, b) { return a.sp - b.sp || a.top - b.top; });
        var linien = [];
        zeilen.forEach(function (z) {
          var l = linien[linien.length - 1];
          if (l && l.sp === z.sp && Math.abs(z.top - l.top0) < (z.bottom - z.top) * 0.5) { l.top = Math.min(l.top, z.top); l.bottom = Math.max(l.bottom, z.bottom); }
          else linien.push({ top: z.top, top0: z.top, bottom: z.bottom, sp: z.sp });
        });
        linien.forEach(function (l) {
          l.nr = ++nr;
          if (mod > 0 && nr % mod === 0) {
            var s = el("span", "ts-zn", String(nr));
            var x = tr.left + l.sp * (sw + gap) - br.left;
            s.style.top = (l.top - br.top) + "px"; s.style.height = (l.bottom - l.top) + "px"; s.style.lineHeight = (l.bottom - l.top) + "px";
            s.style.right = (br.width - x) + "px";
            box.appendChild(s);
          }
        });
        Array.prototype.forEach.call(t.querySelectorAll(".ts-anm"), function (a) {
          var rc = a.getBoundingClientRect(), mitte = (rc.top + rc.bottom) / 2, sp = Math.min(spalten - 1, Math.floor((rc.left - tr.left + 1) / (sw + gap)));
          var treffer = null, best = 1e9;
          linien.forEach(function (l) { var d = Math.abs(mitte - (l.top + l.bottom) / 2); if (l.sp === sp && d < best) { best = d; treffer = l; } });
          anmZeile[a.getAttribute("data-anm")] = treffer ? treffer.nr : "?";
        });
      });
      Array.prototype.forEach.call(ziel.querySelectorAll('.ts-anm-z[data-zblock="' + id + '"]'), function (z) {
        z.textContent = anmZeile[z.getAttribute("data-anm-ref")] || "?";
      });
    });
    Array.prototype.forEach.call(ziel.querySelectorAll("*"), function (x) { if (x.__nach) x.__nach(); });
  }
  return { setzen: setzen, geometrie: geometrie, FORMATE: FORMATE, FARBEN: FARBEN, vorlauf: vorlauf };
})();
