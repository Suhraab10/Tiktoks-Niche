# Video 125: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
import json, subprocess, os
T = json.load(open("tools/_timing.json"))["T"]
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
E = T["ende"]; VD = round(dur("assets/voice/voice.wav"), 2)
def loop(i, f, s, e, v, fi="0.4", fo="0.6"):
    L = dur(f"assets/sfx/{f}.mp3") - 0.3; out = []; k = 0; x = s
    while x < e - 0.1:
        d = min(L, e - x); out.append((f"{i}{k}", f, x, d, v, f'data-fade-in="{fi if k == 0 else "0.25"}" data-fade-out="{fo if x + d >= e - 0.01 else "0.25"}"'))
        if x + d >= e - 0.01: break
        x += d - 0.25; k += 1
    return out
one = lambda i, f, s, v, d=3.0: (i, f, s, d, v, "")
SCN = [T[k] for k in sorted((k for k in T if k[1:].isdigit() and k[0] == "s" and k != "s0"), key=lambda k: int(k[1:]))]
CUTS = SCN
SFX = loop("bi", "birds", T["s0"], T["s4"], 0.03, "0.2", "0.4") + loop("sz", "sizzle", T["s0"], T["s4"], 0.02, "0.2", "0.4") + loop("md", "musicdark", T["s5"], T["s21"], 0.012, "0.5", "0.6") + loop("cw", "crowd", T["s5"], T["j1938"], 0.02, "0.3", "0.5")
SFX += loop("bi2", "birds", T["s6"], T["s7"], 0.03, "0.1", "0.1") + loop("cw2", "crowd", T["s15"], T["s17"], 0.025, "0.3", "0.5") + loop("wi", "wind", T["s21"], T["s22"], 0.04, "0.6", "0.6") + loop("bi3", "birds", T["s22"], T["ende"], 0.03, "0.4", "1.0") + loop("tr", "traffic", T["s17"], T["s18"], 0.02, "0.3", "0.3") + [
  one("sw", "swell", T["s3"] + 0.1, 0.03, 1.5), one("ri", "riser", T["gleich"], 0.04, 1.2), one("st1", "stamp", T["myth1"], 0.05, 0.6), one("ch", "chime", T["j1938"], 0.04, 1.0),
  one("dg", "ding", T["punkt"], 0.04, 1.0), one("rs", "recordscratch", T["warte"], 0.05, 0.8), one("pa", "paper", T["juden"], 0.03, 1.0), one("co0", "coins", T["pump"], 0.04, 1.2),
  one("st2", "stamp", T["myth2"], 0.05, 0.6), one("pa2", "paper", T["marke"] + 0.4, 0.04, 1.0), one("pp", "pop", T["kein"], 0.06, 0.5), one("bm", "boom", T["kein"], 0.035, 1.2), one("co", "coins", T["weg"], 0.05, 1.2),
  one("st3", "stamp", T["myth3"], 0.05, 0.6), one("en", "engine", T["avus"] - 0.6, 0.05, 2.5), one("st4", "stamp", T["dagegen"], 0.06, 0.6), one("cl", "click", T["konrad"] + 0.95, 0.07, 0.5), one("che", "cheer", T["konrad"] + 1.0, 0.04, 2.5),
  one("st5", "stamp", T["landstr"], 0.06, 0.6), one("hu", "huh", T["dreist"], 0.04, 0.6), one("st6", "stamp", T["plaene"], 0.06, 0.6), one("st7", "stamp", T["propaganda"], 0.06, 0.6), one("be", "bell", T["s21"] + 0.2, 0.03, 3.0),
  one("rs2", "recordscratch", T["wieder"] + 0.3, 0.04, 0.8),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("title", "title", 0, E, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
  f'      <audio id="voice" class="clip" src="assets/voice/voice.wav" data-start="0" data-duration="{min(VD, E):.2f}" data-track-index="6" data-volume="1"></audio>']
for n, (i, f, s, d, v, x) in enumerate(SFX):
    d = min(d, dur(f"assets/sfx/{f}.mp3"), E - s)
    lines.append(f'      <audio id="sfx-{i}" class="clip" src="assets/sfx/{f}.mp3" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{10 + n}" data-volume="{v:.2f}"{" " + x if x else ""}></audio>')
open("index.html", "w").write(f'''<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{E}" data-width="1080" data-height="1920">
{chr(10).join(lines)}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''')
print("index.html", E, "s,", len(SFX), "SFX")
