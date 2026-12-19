/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Kreuzwortraetsel und Suchsel (portiert aus tutorski.lua) */
var TS = window.TS || (window.TS = {});
TS.raetsel = (function () {
  function gross(s) {
    return Array.from(String(s).toUpperCase().replace(/ß/g, "SS").replace(/[\s-]/g, ""));
  }
  function key(x, y) { return x + "," + y; }
  function kreuzwort(woerter) {
    var ws = woerter.filter(function (w) { return w.wort && w.wort.trim(); }).map(function (w) { return { text: w.wort, hinweis: w.hinweis || "", z: gross(w.wort) }; });
    ws.sort(function (a, b) { return a.z.length !== b.z.length ? b.z.length - a.z.length : (a.text < b.text ? -1 : 1); });
    if (!ws.length) return null;
    var grid = {}, belegt = {}, gesetzt = [], minx = 0, maxx = 0, miny = 0, maxy = 0;
    function pruefe(w, x, y, dir) {
      var dx = dir === "h" ? 1 : 0, dy = dir === "h" ? 0 : 1, n = w.z.length, kreuz = 0;
      if (grid[key(x - dx, y - dy)] || grid[key(x + dx * n, y + dy * n)]) return null;
      for (var i = 0; i < n; i++) {
        var cx = x + dx * i, cy = y + dy * i, k = key(cx, cy), g = grid[k];
        if (g) { if (g !== w.z[i] || belegt[k][dir]) return null; kreuz++; }
        else if (grid[key(cx + dy, cy + dx)] || grid[key(cx - dy, cy - dx)]) return null;
      }
      if (kreuz === n) return null;
      return kreuz;
    }
    function setze(w, x, y, dir) {
      var dx = dir === "h" ? 1 : 0, dy = dir === "h" ? 0 : 1;
      for (var i = 0; i < w.z.length; i++) {
        var cx = x + dx * i, cy = y + dy * i, k = key(cx, cy);
        grid[k] = w.z[i]; belegt[k] = belegt[k] || {}; belegt[k][dir] = true;
        minx = Math.min(minx, cx); maxx = Math.max(maxx, cx); miny = Math.min(miny, cy); maxy = Math.max(maxy, cy);
      }
      gesetzt.push({ w: w, x: x, y: y, dir: dir });
    }
    setze(ws[0], 0, 0, "h");
    var rest = ws.slice(1), fortschritt = true;
    while (rest.length && fortschritt) {
      fortschritt = false;
      var uebrig = [];
      rest.forEach(function (w) {
        var best = null, bestwert = null;
        gesetzt.forEach(function (g) {
          var dir = g.dir === "h" ? "v" : "h", gdx = g.dir === "h" ? 1 : 0, gdy = g.dir === "h" ? 0 : 1, dx = dir === "h" ? 1 : 0, dy = dir === "h" ? 0 : 1;
          for (var j = 0; j < g.w.z.length; j++) {
            var cx = g.x + gdx * j, cy = g.y + gdy * j;
            for (var i = 0; i < w.z.length; i++) {
              if (w.z[i] !== g.w.z[j]) continue;
              var x = cx - dx * i, y = cy - dy * i, kreuz = pruefe(w, x, y, dir);
              if (kreuz && kreuz > 0) {
                var n = w.z.length, x2 = x + dx * (n - 1), y2 = y + dy * (n - 1);
                var bw = Math.max(maxx, x2) - Math.min(minx, x) + 1, bh = Math.max(maxy, y2) - Math.min(miny, y) + 1;
                var wert = bw * bh + 2 * Math.abs(bw - bh) - 3 * kreuz;
                if (bestwert === null || wert < bestwert) { bestwert = wert; best = [x, y, dir]; }
              }
            }
          }
        });
        if (best) { setze(w, best[0], best[1], best[2]); fortschritt = true; } else uebrig.push(w);
      });
      rest = uebrig;
    }
    gesetzt.sort(function (a, b) { return a.y !== b.y ? a.y - b.y : a.x !== b.x ? a.x - b.x : (a.dir < b.dir ? -1 : 1); });
    var nummer = {}, z = 0;
    gesetzt.forEach(function (g) { var k = key(g.x, g.y); if (!nummer[k]) nummer[k] = ++z; g.nr = nummer[k]; });
    return { grid: grid, nummer: nummer, gesetzt: gesetzt, minx: minx, maxx: maxx, miny: miny, maxy: maxy, fehlt: rest.map(function (w) { return w.text; }) };
  }
  function suchsel(woerter, groesse, richtungen, rng) {
    var ws = woerter.filter(function (w) { return w.wort && w.wort.trim(); }).map(function (w) { return { text: w.wort, hinweis: w.hinweis || "", z: gross(w.wort) }; });
    var n = Math.max(3, +groesse || 12);
    ws.forEach(function (w) { if (w.z.length + 1 > n) n = w.z.length + 1; });
    var dirs = [[1, 0], [0, 1]];
    if (richtungen !== "einfach") dirs.push([1, 1]);
    if (richtungen === "alle") dirs.push([-1, 0], [0, -1], [1, -1], [-1, 1], [-1, -1]);
    var grid = {}, treffer = {}, fehlt = [];
    ws.slice().sort(function (a, b) { return a.z.length !== b.z.length ? b.z.length - a.z.length : (a.text < b.text ? -1 : 1); }).forEach(function (w) {
      var ok = false;
      for (var t = 0; t < 400 && !ok; t++) {
        var d = dirs[rng.ganz(0, dirs.length - 1)], x = rng.ganz(1, n), y = rng.ganz(1, n);
        var x2 = x + d[0] * (w.z.length - 1), y2 = y + d[1] * (w.z.length - 1);
        if (x2 < 1 || x2 > n || y2 < 1 || y2 > n) continue;
        var passt = true;
        for (var i = 0; i < w.z.length; i++) { var g = grid[key(x + d[0] * i, y + d[1] * i)]; if (g && g !== w.z[i]) { passt = false; break; } }
        if (passt) { for (i = 0; i < w.z.length; i++) { var k = key(x + d[0] * i, y + d[1] * i); grid[k] = w.z[i]; treffer[k] = true; } ok = true; }
      }
      if (!ok) fehlt.push(w.text);
    });
    var abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", zellen = [];
    for (var y = 1; y <= n; y++) for (var x = 1; x <= n; x++) {
      var k = key(x, y), c = grid[k]; var r = rng.ganz(0, 25);
      zellen.push({ x: x, y: y, c: c || abc[r], treffer: !!treffer[k] });
    }
    return { n: n, zellen: zellen, woerter: ws, fehlt: fehlt };
  }
  return { kreuzwort: kreuzwort, suchsel: suchsel, key: key };
})();
