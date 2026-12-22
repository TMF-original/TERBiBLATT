/* TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE */
/* TERBiBLATT – Zwischenspeicher der offenen Blaetter (ab 0.9.0)
   Jeder Tab haelt genau ein Blatt in einem eigenen Fach (IndexedDB): { id, doc, handle, zeit, geaendert, auto, titel, am }.
   Eine Sperre (Web Locks) zeigt, welche Faecher gerade in einem Tab offen sind; der Browser gibt sie beim Schliessen des Tabs frei. */
var TS = window.TS || (window.TS = {});
TS.blaetter = (function () {
  var DB = "terbiblatt-blaetter", LAGER = "blaetter", SPERRE = "terbiblatt-blatt-", freigeben = null, kanal = null, db = null;
  function oeffne() {
    if (!db) db = new Promise(function (ok, fehler) {
      if (!window.indexedDB) return fehler(new Error("keine IndexedDB"));
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(LAGER, { keyPath: "id" }); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { fehler(r.error); };
    });
    return db;
  }
  function tu(art, fn) {
    return oeffne().then(function (d) {
      return new Promise(function (ok, fehler) {
        var t = d.transaction(LAGER, art), r = fn(t.objectStore(LAGER));
        t.oncomplete = function () { ok(r.result); }; t.onabort = t.onerror = function () { fehler(t.error || new Error("Zwischenspeicher")); };
      });
    });
  }
  function geht() { return navigator.locks ? oeffne().then(function () { return true; }, function () { return false; }) : Promise.resolve(false); }
  function neueId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function sperren(id) {
    return new Promise(function (ok) {
      navigator.locks.request(SPERRE + id, { ifAvailable: true }, function (l) {
        if (!l) { ok(false); return; }
        if (freigeben) freigeben();
        return new Promise(function (frei) { freigeben = frei; ok(true); });
      }).catch(function () { ok(false); });
    });
  }
  function entsperren() { if (freigeben) freigeben(); freigeben = null; }
  // Faecher ohne offenen Tab, neueste zuerst
  function verwaiste() {
    return Promise.all([tu("readonly", function (l) { return l.getAll(); }), navigator.locks.query()]).then(function (x) {
      var offen = {}; (x[1].held || []).forEach(function (h) { offen[h.name] = 1; });
      return x[0].filter(function (f) { return !offen[SPERRE + f.id]; }).sort(function (a, b) { return b.am - a.am; });
    });
  }
  function gleich(a, b) { return a && b && a.isSameEntry ? a.isSameEntry(b).catch(function () { return false; }) : Promise.resolve(false); }
  // Tabs fragen einander, ob eine Datei schon offen ist
  function antworten(eigenes) {
    if (!window.BroadcastChannel) return;
    kanal = new BroadcastChannel("terbiblatt");
    kanal.onmessage = function (e) {
      var m = e.data || {}; if (m.art !== "offen?" || !m.handle) return;
      gleich(eigenes(), m.handle).then(function (g) { if (g) kanal.postMessage({ art: "ja", frage: m.frage }); });
    };
  }
  function schonOffen(handle) {
    if (!window.BroadcastChannel) return Promise.resolve(false);
    return new Promise(function (ok) {
      var k = new BroadcastChannel("terbiblatt"), frage = neueId();
      function ende(v) { k.close(); ok(v); }
      var t = setTimeout(function () { ende(false); }, 300);
      k.onmessage = function (e) { if (e.data && e.data.art === "ja" && e.data.frage === frage) { clearTimeout(t); ende(true); } };
      try { k.postMessage({ art: "offen?", frage: frage, handle: handle }); } catch (er) { clearTimeout(t); ende(false); }
    });
  }
  return { geht: geht, neueId: neueId, sperren: sperren, entsperren: entsperren, verwaiste: verwaiste, gleich: gleich, antworten: antworten, schonOffen: schonOffen,
    lesen: function (id) { return tu("readonly", function (l) { return l.get(id); }); },
    schreiben: function (fach) { return tu("readwrite", function (l) { return l.put(fach); }); },
    loeschen: function (id) { return tu("readwrite", function (l) { return l.delete(id); }); } };
})();
