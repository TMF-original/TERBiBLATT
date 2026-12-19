/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – sicherer Termrechner fuer graph und wertetabelle
   Erlaubt: + - * / ^, Klammern, x, pi, e, sin cos tan asin acos atan sqrt exp ln log abs floor ceil round,
   implizites Mal (2x, 3(x+1), (x+1)(x-1)), Dezimalpunkt oder -komma. */
var TS = window.TS || (window.TS = {});
TS.ausdruck = (function () {
  var FN = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
    sqrt: Math.sqrt, wurzel: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log10, lg: Math.log10,
    abs: Math.abs, betrag: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round
  };
  var KONST = { pi: Math.PI, e: Math.E };
  function tokens(s) {
    var t = [], i = 0;
    s = s.replace(/\*\*/g, "^").replace(/·|⋅/g, "*").replace(/:/g, "/");
    while (i < s.length) {
      var c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      var m = /^(\d+(?:[.,]\d*)?|[.,]\d+)/.exec(s.slice(i));
      if (m) { t.push({ t: "n", v: parseFloat(m[1].replace(",", ".")) }); i += m[1].length; continue; }
      m = /^[a-zA-Zäöü]+/.exec(s.slice(i));
      if (m) {
        var w = m[0].toLowerCase();
        // zusammengeschriebene Bezeichner wie "xsin" in Teile zerlegen
        while (w.length) {
          var gef = null;
          Object.keys(FN).concat(Object.keys(KONST), ["x"]).forEach(function (k) {
            if (w.indexOf(k) === 0 && (!gef || k.length > gef.length)) gef = k;
          });
          if (!gef) throw new Error("Unbekannt: " + w);
          t.push({ t: FN[gef] ? "f" : "i", v: gef });
          w = w.slice(gef.length);
        }
        i += m[0].length; continue;
      }
      if ("+-*/^()".indexOf(c) >= 0) { t.push({ t: c }); i++; continue; }
      throw new Error("Zeichen nicht erlaubt: " + c);
    }
    // implizites Mal einfuegen
    var out = [];
    t.forEach(function (k, j) {
      var v = out[out.length - 1];
      if (v && (v.t === "n" || v.t === "i" || v.t === ")") && (k.t === "n" || k.t === "i" || k.t === "f" || k.t === "(")) out.push({ t: "*" });
      out.push(k);
    });
    return out;
  }
  // rekursiver Abstieg -> Funktion(x)
  function compile(s) {
    var tk = tokens(String(s)), p = 0;
    function peek() { return tk[p]; }
    function eat(t) { if (!tk[p] || tk[p].t !== t) throw new Error("Erwartet: " + t); p++; }
    function summe() {
      var a = produkt();
      while (peek() && (peek().t === "+" || peek().t === "-")) {
        var op = tk[p++].t, b = produkt(), l = a;
        a = op === "+" ? function (x) { return l(x) + b(x); } : function (x) { return l(x) - b(x); };
      }
      return a;
    }
    function produkt() {
      var a = vorzeichen();
      while (peek() && (peek().t === "*" || peek().t === "/")) {
        var op = tk[p++].t, b = vorzeichen(), l = a;
        a = op === "*" ? function (x) { return l(x) * b(x); } : function (x) { return l(x) / b(x); };
      }
      return a;
    }
    function vorzeichen() {
      if (peek() && peek().t === "-") { p++; var a = vorzeichen(); return function (x) { return -a(x); }; }
      if (peek() && peek().t === "+") { p++; return vorzeichen(); }
      return potenz();
    }
    function potenz() {
      var a = atom();
      if (peek() && peek().t === "^") { p++; var b = vorzeichen(); return function (x) { return Math.pow(a(x), b(x)); }; }
      return a;
    }
    function atom() {
      var k = tk[p++];
      if (!k) throw new Error("Term endet zu frueh");
      if (k.t === "n") return function () { return k.v; };
      if (k.t === "i") { if (k.v === "x") return function (x) { return x; }; var c = KONST[k.v]; return function () { return c; }; }
      if (k.t === "f") {
        var f = FN[k.v], arg;
        if (peek() && peek().t === "(") { p++; arg = summe(); eat(")"); } else arg = potenz();
        return function (x) { return f(arg(x)); };
      }
      if (k.t === "(") { var a = summe(); eat(")"); return a; }
      throw new Error("Unerwartet: " + k.t);
    }
    var f = summe();
    if (p < tk.length) throw new Error("Rest nicht lesbar");
    return f;
  }
  // Zahl huebsch: hoechstens zwei Nachkommastellen, Dezimalkomma
  function zahl(v) {
    if (typeof v !== "number") { var n = parseFloat(String(v).replace(",", ".")); if (isNaN(n)) return String(v); v = n; }
    if (!isFinite(v)) return "–";
    var s = (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, "");
    if (s === "-0") s = "0";
    return s.replace(".", ",").replace("-", "−");
  }
  // "a:b[:schritt]" oder Liste "1,2,3" (Liste mit ; getrennt, wenn Dezimalkomma)
  function werteliste(s) {
    s = String(s || "").replace(/\s/g, "");
    var m = /^(-?[\d.]+):(-?[\d.]+):?(-?[\d.]*)$/.exec(s), out = [];
    if (m) {
      var a = +m[1], b = +m[2], c = +m[3] || 1; if (c <= 0) c = 1;
      for (var v = a; v <= b + 1e-9; v += c) out.push(Math.round(v * 1e9) / 1e9);
    } else {
      (s.indexOf(";") >= 0 ? s.split(";") : s.split(",")).forEach(function (t) {
        var n = parseFloat(t.replace(",", ".")); if (!isNaN(n)) out.push(n);
      });
    }
    return out;
  }
  return { compile: compile, zahl: zahl, werteliste: werteliste };
})();
