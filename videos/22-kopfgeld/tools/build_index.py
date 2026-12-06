# Video 22: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("ci", "city", 0, T["tueren"] - 0.1, 0.12, "0.3", "0.2") + loop("tf", "traffic", T["s3"], T["s5"], 0.1, "0.3", "0.3") + loop("rn", "rain", T["s5"], T["k1"], 0.14, "0.3", "0.2") + loop("fo", "forest", T["s7"], T["s9"], 0.1, "0.4", "0.3") + loop("dr", "drone", T["s7"], T["s9"], 0.07, "0.4", "0.3") + loop("tk", "tick", T["noch"] - 0.2, T["eins"] + 0.65, 0.12, "0.2", "0.05") + [
  one("bm0", "boom", 0.0, 0.16, 2.0), one("al", "alarm", T["eil"] - 0.05, 0.16, 2.5), one("gl", "glitch", T["eil"], 0.12, 1.0), one("bm1", "boom", T["jaeger"], 0.12, 2.0), one("ru", "run", T["s2"], 0.14, 1.0),
  one("do", "doors", T["schaff"] - 1.0, 0.16, 2.5), one("tr", "train", T["schaff"] + 0.1, 0.14, T["s3"] - T["schaff"] + 0.2), one("tk1", "truck", T["wirf"] + 0.2, 0.14, 3.0),
  one("ri", "ring", T["klingel"] - 0.1, 0.12, T["murat"] - T["klingel"] + 0.05), one("pu", "pickup", T["murat"] - 0.1, 0.16, 1.0), one("bm2", "boom", T["s6"], 0.1, 2.0),
  one("fl", "foil", T["decke"] + 0.05, 0.16, 2.0), one("dd", "door", T["x3"] - 0.15, 0.2, 2.0), one("bm3", "boom", T["eins"] + 0.65, 0.18, 2.0), one("bz", "buzz", T["s11"] - 0.1, 0.16, 2.5),
  one("bz2", "buzz", T["a2"], 0.14, 2.5), one("gl2", "glitch", T["zwei2"], 0.12, 1.0), one("bm4", "boom", T["auf"], 0.16, 2.0),
  *[one(f"w{k}", "whoosh", T[k] - 0.15, 0.06, 1.0) for k in ["s1", "s3", "s5", "s7", "s9", "s11"]]]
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
