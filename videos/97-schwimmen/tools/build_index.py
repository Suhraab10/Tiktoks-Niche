# Video 78: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("rt", "splashing", 0, T["ende"], 0.025, "0.1", "0.5") + loop("kd", "kids", 0, T["ende"], 0.015, "0.1", "0.5") + [
  one("cr", "crunch", T["pommes"], 0.05, 0.6), one("sw", "swoosh", T["springen"], 0.04, 0.6), one("gs", "gasp", T["s1"] + 0.1, 0.04, 0.8), one("al", "alert", T["hurensohn"], 0.04, 0.8), one("ck", "clock", T["stunde"], 0.04, 1.0),
  one("tk", "think", T["mythos2"], 0.04, 1.2), one("sp", "splash", T["s3"] + 0.85, 0.06, 1.0), one("st", "stamp", T["nein"], 0.05, 0.5), one("hb", "heartbeat", T["blut4"], 0.04, 1.5), one("zp", "spark", T["krampf"], 0.04, 0.6),
  one("pa", "paper", T["gleich6"], 0.04, 0.8), one("ch", "chime", T["beides"], 0.04, 1.0), one("bz", "buzzer", T["keinen"], 0.04, 0.6), one("gr", "groan", T["seiten"], 0.04, 1.0), one("bl", "blob", T["wal"], 0.05, 0.8),
  one("pa2", "paper", T["pfadfinder"], 0.04, 0.8), one("zp2", "spark", T["kraempfe"], 0.04, 0.6), one("ti", "tick", T["hundert"], 0.04, 1.5), one("al2", "alert", T["alkohol"], 0.04, 0.8), one("cl", "clink", T["badeunfaellen"], 0.04, 0.6),
  one("sl", "slide", T["chillen"], 0.04, 0.8), one("cr2", "crunch", T["snacks"], 0.05, 0.6), one("tr", "trombone", T["sorry"], 0.04, 1.5), one("st2", "stamp", T["recht"], 0.05, 0.5),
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
