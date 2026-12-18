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
SFX = loop("rt", "beach", 0, T["ende"], 0.03, "0.1", "0.5") + [
  one("th", "throw", T["weg"], 0.05, 0.6), one("la", "laugh", T["braun"] + 1.0, 0.03, 1.2), one("si", "sizzle", T["s1"], 0.04, 1.5), one("pp", "pop", T["hummer"], 0.05, 0.5), one("hi", "hit", T["brennt"], 0.04, 0.6),
  one("tk", "think", T["haut"], 0.04, 1.2), one("la2", "laser", T["uv"], 0.03, 1.0), one("zp", "zip", T["dna"], 0.04, 0.6), one("cr", "crack", T["knicke"], 0.04, 0.8), one("ri", "riser", T["gesund"], 0.04, 1.2),
  one("po", "poof", T["zerstoeren"], 0.04, 1.0), one("dg", "ding", T["krebs"] + 0.3, 0.04, 0.8), one("sw", "swell", T["weit"] - 0.3, 0.03, 1.2), one("cl", "clock", T["stunden"], 0.04, 1.2), one("gr", "groan", T["s10"] + 0.3, 0.04, 1.2),
  one("al", "alarm", T["notfall"], 0.03, 1.0), one("sp", "sparkle", T["melanin"], 0.04, 1.2), one("bz", "buzzer", T["schaden"], 0.04, 0.6), one("bo", "bonk", T["faktor"], 0.05, 0.6), one("ti", "tick", T["jahre"], 0.04, 1.5),
  one("dg2", "ding", T["mittags"], 0.04, 0.8), one("gu", "gull", T["s18"], 0.03, 1.5), one("tr", "trombone", T["frau18"], 0.04, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.04, 0.6) for k, c in enumerate(CUTS)]]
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
