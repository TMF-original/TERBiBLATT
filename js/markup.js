/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Inline-Markup
   **fett**  _kursiv_  $Formel$  [[Luecke]]  {{Lemma|Erklaerung}}  `code`  Leerzeile = Absatz */
var TS = window.TS || (window.TS = {});
TS.markup = (function () {
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function mathe(tex, display) {
    try {
      return window.katex ? katex.renderToString(tex, { throwOnError: false, displayMode: !!display, output: "html" }) : esc(tex);
    } catch (e) { return esc(tex); }
  }
  // Breite einer Luecke wie tutorski: 1,5 x Wortbreite + 6 mm, mindestens 16 mm
  function lueckenBreite(wort, fest) {
    if (fest) return fest;
    var len = String(wort).replace(/\$[^$]*\$/g, "xxxx").length;
    return "max(16mm, calc(" + (len * 0.78).toFixed(2) + "em + 6mm))";
  }
  // ctx: { lsg, anm: [] (Sammler) | null, woerter: [] | null, breite }
  // tutorski-Schreibweise: Wort\anm[Lemma]{Erklaerung} bzw. Wort\anm{Erklaerung} -> {{Lemma|Erklaerung}}
  function anmNorm(t) { return String(t == null ? "" : t).replace(/\\anm(?:\[([^\]]*)\])?\{([^{}]*)\}/g, function (_, l, e) { return "{{" + (l || "") + "|" + e + "}}"; }); }
  function inline(text, ctx) {
    ctx = ctx || {};
    var halter = [];
    function halt(html) { halter.push(html); return "\u0001" + (halter.length - 1) + "\u0002"; }
    var s = anmNorm(text);
    s = s.replace(/`([^`]+)`/g, function (_, c) { return halt('<code class="ts-ci">' + esc(c) + "</code>"); });
    s = s.replace(/\$([^$\n]+)\$/g, function (_, t) { return halt('<span class="ts-mathe">' + mathe(t) + "</span>"); });
    s = s.replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, function (_, l, e) {
      if (!ctx.anm) return halt(inline(l, {}));
      ctx.anm.push({ lemma: l, text: e });
      return halt('<span class="ts-anm" data-anm="' + (ctx.anm.length - 1) + '">' + (ctx.markierung ? '<sup class="ts-anm-marke">°</sup>' : "") + "</span>");
    });
    s = s.replace(/\[\[([^\]]+)\]\]/g, function (_, w) {
      if (ctx.woerter) ctx.woerter.push(w);
      var inhalt = ctx.lsg ? '<span class="ts-lsgtext">' + inline(w, { lsg: true }) + "</span>" : "&nbsp;";
      return halt('<span class="ts-luecke" style="min-width:' + lueckenBreite(w, ctx.breite) + '"' + (ctx.lsgDaten ? ' data-lsg="' + esc(klartext(w)) + '"' : "") + ">" + inhalt + "</span>");
    });
    s = esc(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^\w\\])_([^_\n]+)_(?![\w])/g, "$1<em>$2</em>");
    s = s.replace(/\n/g, "<br>");
    // Platzhalter (auch verschachtelte) zuruecksetzen
    for (var k = 0; k < 3; k++) s = s.replace(/\u0001(\d+)\u0002/g, function (_, n) { return halter[+n]; });
    return s;
  }
  function absaetze(text) {
    return String(text == null ? "" : text).replace(/\r/g, "").split(/\n[ \t]*\n/).filter(function (a, i, arr) {
      return a.trim() !== "" || arr.length === 1;
    });
  }
  // Absaetze als <p>-Elemente
  function block(text, ctx) {
    return absaetze(text).map(function (a) { return "<p>" + inline(a.trim(), ctx) + "</p>"; }).join("");
  }
  // ---------- Editor: Markup <-> bearbeitbares HTML
  function zuEditorHtml(text) {
    return absaetze(anmNorm(text)).map(function (a) {
      var halter = [];
      function halt(h) { halter.push(h); return "\u0001" + (halter.length - 1) + "\u0002"; }
      var s = a.trim();
      s = s.replace(/`([^`]+)`/g, function (_, c) { return halt("<code>" + esc(c) + "</code>"); });
      s = s.replace(/\$([^$\n]+)\$/g, function (_, t) {
        return halt('<span class="ed-mathe" contenteditable="false" data-tex="' + esc(t) + '">' + mathe(t) + "</span>");
      });
      s = s.replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, function (_, l, e) {
        return halt('<span class="ed-anm" contenteditable="false" data-lemma="' + esc(l) + '" data-text="' + esc(e) + '" title="' + esc(l + ": " + e) + '">' + esc(l || "Anm.") + "</span>");
      });
      s = s.replace(/\[\[([^\]]+)\]\]/g, function (_, w) {
        return halt('<span class="ed-luecke" contenteditable="false" data-wort="' + esc(w) + '">' + esc(w) + "</span>");
      });
      s = esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[^\w\\])_([^_\n]+)_(?![\w])/g, "$1<i>$2</i>").replace(/\n/g, "<br>");
      for (var k = 0; k < 3; k++) s = s.replace(/\u0001(\d+)\u0002/g, function (_, n) { return halter[+n]; });
      return "<div>" + (s || "<br>") + "</div>";
    }).join("");
  }
  function ausEditorHtml(root) {
    function lauf(n) {
      if (n.nodeType === 3) return n.nodeValue.replace(/\u00a0/g, " ");
      if (n.nodeType !== 1) return "";
      var tag = n.tagName.toLowerCase(), cl = n.classList, innen = "";
      if (cl.contains("ed-mathe")) return "$" + n.getAttribute("data-tex") + "$";
      if (cl.contains("ed-anm")) return "{{" + n.getAttribute("data-lemma") + "|" + n.getAttribute("data-text") + "}}";
      if (cl.contains("ed-luecke")) return "[[" + n.getAttribute("data-wort") + "]]";
      if (tag === "br") return "\n";
      for (var c = n.firstChild; c; c = c.nextSibling) innen += lauf(c);
      if (tag === "b" || tag === "strong" || (n.style && +n.style.fontWeight >= 600)) return innen.trim() ? "**" + innen + "**" : innen;
      if (tag === "i" || tag === "em") return innen.trim() ? "_" + innen + "_" : innen;
      if (tag === "code") return "`" + innen + "`";
      return innen;
    }
    var teile = [];
    var kinder = Array.prototype.slice.call(root.childNodes);
    var lose = "";
    kinder.forEach(function (k) {
      if (k.nodeType === 1 && /^(div|p)$/i.test(k.tagName)) {
        if (lose.trim()) teile.push(lose); lose = "";
        teile.push(lauf(k).replace(/\n$/, ""));
      } else lose += lauf(k);
    });
    if (lose.trim()) teile.push(lose);
    return teile.map(function (t) { return t.replace(/\s+$/, ""); }).join("\n\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  // Dramensatz: eine Zeile = ein Vers. "Name | Vers", "| Vers" (ohne Sprecher), "> Regieanweisung",
  // "+" am Versanfang = zweite Haelfte einer Antilabe. Regie und Antilaben-Fortsetzung werden nicht gezaehlt.
  function drama(text) {
    return String(text == null ? "" : text).replace(/\r/g, "").split("\n").filter(function (z) { return z.trim(); }).map(function (z) {
      var t = z.trim();
      if (t.charAt(0) === ">") return { art: "regie", sprecher: "", text: t.slice(1).trim(), anti: false };
      var m = /^([^|{]*)\|\s?(.*)$/.exec(t), sp = m ? m[1].trim() : "", v = m ? m[2] : t;
      var anti = /^\s*\+/.test(v);
      return { art: "vers", sprecher: sp, text: anti ? v.replace(/^\s*\+\s*/, "") : v.replace(/\s+$/, ""), anti: anti };
    });
  }
  // Markup ohne Auszeichnung (fuer DOCX)
  function klartext(text) {
    return anmNorm(text || "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\$([^$]+)\$/g, "$1");
  }
  return { anmNorm: anmNorm, esc: esc, mathe: mathe, inline: inline, block: block, absaetze: absaetze, zuEditorHtml: zuEditorHtml, ausEditorHtml: ausEditorHtml, klartext: klartext, drama: drama, lueckenBreite: lueckenBreite };
})();
