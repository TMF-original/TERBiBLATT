# TERBiBLATT · Copyright (C) 2026 DocTERBi (TERBi Teaching) · SPDX-License-Identifier: GPL-3.0-only · siehe LICENSE
# Erzeugt js/stile.js: css/blatt.css und das KaTeX-CSS (mit eingebetteten woff2-Schriften) als Text.
# Der HTML-Export bettet beides ein, damit exportierte Dateien ueberall gleich aussehen (auch offline).
# Nach JEDER Aenderung an css/blatt.css neu ausfuehren:  python werkzeuge/stile-erzeugen.py
import base64, json, os, re
wurzel = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def lies(p):
    with open(os.path.join(wurzel, p), encoding="utf-8") as f:
        return f.read()
blatt = lies("css/blatt.css")
katex = lies("vendor/katex/katex.min.css")
def schrift(m):
    name = m.group(1)
    with open(os.path.join(wurzel, "vendor/katex/fonts", name + ".woff2"), "rb") as f:
        daten = base64.b64encode(f.read()).decode("ascii")
    return 'src:url(data:font/woff2;base64,' + daten + ') format("woff2")'
katex = re.sub(r'src:url\(fonts/([^)]+?)\.woff2\) format\("woff2"\)(?:,url\([^)]*\) format\("[^"]*"\))*', schrift, katex)
ziel = os.path.join(wurzel, "js/stile.js")
with open(ziel, "w", encoding="utf-8") as f:
    f.write("/* TERBiBLATT · automatisch erzeugt von werkzeuge/stile-erzeugen.py – nicht von Hand bearbeiten */\n")
    f.write("var TS = window.TS || (window.TS = {});\nTS.STILE = " + json.dumps({"blatt": blatt, "katex": katex}, ensure_ascii=False) + ";\n")
print("js/stile.js:", os.path.getsize(ziel) // 1024, "KB,", katex.count("data:font/woff2"), "Schriften eingebettet")
