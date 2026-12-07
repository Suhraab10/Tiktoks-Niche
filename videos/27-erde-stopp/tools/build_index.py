# Video 27: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
CUTS = [T["tausend"] - 0.1, T["stopp"], T["ploetz"] + 0.35, T["glueck"] - 0.1, T["tag1"], T["monat"], T["x1"], T["n1"], T["meer"], T["dreh"] - 0.1, T["flut"], T["jeden"] - 0.1, T["dach"], T["boot"] - 0.1, T["d1"], T["crash"], T["knallt"] - 0.25, T["jahr"], T["hell"] - 0.25, T["hurri"], T["kont"], T["berlin"] - 0.15, T["s10"], T["s11"]]
ZR = [(T["tag1"] - 0.05, T["monat"] - 0.05), (T["monat"] + 0.1, T["mitter"] + 0.3), (T["flut"] + 0.05, T["jeden"] - 0.15), (T["jstill"] - 0.2, T["hell"] - 0.25), (T["hell"] - 0.25, T["hurri"] - 0.05)]
HIT = T["knallt"] + 0.05; FLY0 = T["ploetz"] + 0.45
SFX = loop("tr", "traffic", T["s1"], T["glueck"], 0.08, "0.6", "0.3") + loop("wv", "splash", T["flut"], T["jahr"], 0.05, "0.8", "0.8") + [
  one("hk0", "crash", 0.12, 0.14, 0.7), one("hk1", "whoosh", 0.72, 0.1, 0.6), one("hk2", "splash", 0.8, 0.1, 0.8), one("hk3", "whoosh", 1.48, 0.1, 0.6), one("hk4", "boom", T["s1"] - 0.05, 0.14, 1.5),
  one("gl1", "wind", T["tausend"] - 0.1, 0.08, 2.5),
  one("fy1", "boom", FLY0 - 0.05, 0.16, 1.5), one("fy2", "wind", FLY0, 0.14, 2.0), one("fy3", "crash", FLY0 + 0.35, 0.1, 1.2), one("fy4", "caralarm", FLY0 + 0.6, 0.05, 1.2), one("rw", "slowmo", T["glueck"] - 0.15, 0.12, 1.2),
  *[one(f"zr{k}", "lapse", a, 0.14, min(3.0, b - a)) for k, (a, b) in enumerate(ZR)], *[one(f"tk{k}{j}", "tick", a + 0.05 + j * 0.16, 0.06, 0.12) for k, (a, b) in enumerate(ZR) for j in range(int((b - a - 0.1) / 0.16))],
  one("al", "alarm", T["eil"] - 0.05, 0.07, 2.5), one("mt", "beep", T["mitter"] - 0.05, 0.1, 0.4),
  one("me1", "rumble", T["aeq"] - 0.3, 0.12, 3.0), one("me2", "splash", T["polen"] - 0.3, 0.1, 1.2),
  one("fl1", "rumble", T["flut"], 0.12, 3.0), one("fl2", "splash", T["jeden"], 0.1, 1.5),
  one("bt", "splash", T["boot"] - 0.2, 0.1, 1.2), one("pd", "swing", T["crash"] + 0.1, 0.08, 0.5), one("pd2", "splash", T["pedale"], 0.1, 1.2),
  one("bk", "punch", HIT - 0.02, 0.3, 0.6), one("bk2", "crash", HIT, 0.14, 1.2), one("bk3", "splash", HIT + 0.05, 0.12, 1.2),
  one("dn", "wind", T["hell"] - 0.2, 0.08, 2.2), one("hu", "wind", T["hurri"], 0.12, 1.8), one("deep", "splash", T["berlin"] - 0.1, 0.12, 1.5),
  one("top", "land", T["s10"] + 0.1, 0.08, 0.8),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.07, 0.6) for k, c in enumerate(CUTS)]]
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
