/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Zufall mit Seed (Dokument-Seed + Block-id) */
var TS = window.TS || (window.TS = {});
TS.zufall = (function () {
  function hash(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Zufallsquelle fuer einen Block: Dokument-Seed + Block-id (+ eigener Block-Seed)
  function fuer(doc, block, zusatz) {
    var s = String(doc.einstellungen.seed) + "|" + block.id + "|" + (block.seed || "") + "|" + (zusatz || "");
    var r = mulberry(hash(s));
    return {
      zahl: r,
      ganz: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
      mischen: function (arr) {
        for (var i = arr.length - 1; i > 0; i--) {
          var j = Math.floor(r() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
        return arr;
      },
      // Permutation 0..n-1, moeglichst nicht die Identitaet
      perm: function (n) {
        var p = []; for (var i = 0; i < n; i++) p.push(i);
        if (n < 2) return p;
        for (var k = 0; k < 20; k++) {
          this.mischen(p);
          if (p.some(function (v, i) { return v !== i; })) break;
        }
        return p;
      }
    };
  }
  return { fuer: fuer, hash: hash };
})();
