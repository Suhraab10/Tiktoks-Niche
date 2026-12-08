# Video 35: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SCN = [T["s1"], T["x1"], T["s2"], T["ruck"] + 0.12, T["s3"], T["jogging"] - 0.15, T["s4"], T["s5"], T["s6"], T["s7"], T["s8"], T["s9"], T["s10"], T["s11"], T["s12"], T["s13"], T["x2"], T["s14"], T["s16"]]
CUTS = [c for c in SCN if c not in (T["s2"], T["s13"])]
SFX = loop("wh", "wind", 0, T["s1"], 0.07, "0.1", "0.2") + loop("rt", "roomtone", T["s1"], T["ruck"], 0.05, "0.2", "0.1") + loop("st", "storm", T["ruck"] + 0.1, T["s5"], 0.06, "0.2", "0.3") \
  + loop("wd", "wind", T["s6"], T["s11"], 0.05, "0.3", "0.4") + loop("wd2", "wind", T["s12"], T["ruck2"], 0.05, "0.3", "0.1") + loop("rt2", "roomtone", T["ruck2"], T["ende"], 0.05, "0.2", "0.8") + [
  one("cr", "crunch", T["chips"], 0.06, 0.6), one("fo", "foil", T["s1"] + 0.2, 0.04, 1.0), one("cr2", "crunch", T["s1"] + 1.6, 0.05, 0.6), one("la", "laugh", T["x1"] + 0.1, 0.03, 1.5),
  one("rk", "whoosh2", T["ruck"] - 0.1, 0.09, 1.0), one("sw", "swell", T["gipfel"] - 0.6, 0.05, 2.0), one("sh", "shiver", T["minus"], 0.06, 1.5), one("pp", "pop", T["jogging"] - 0.1, 0.05, 0.5),
  one("br", "breath", T["atmest"] - 0.1, 0.08, 1.5), one("pp2", "pop", T["drittel"] - 0.5, 0.05, 0.5), one("pa", "pant", T["s6"], 0.07, T["s7"] - T["s6"]), one("hb", "heartbeat", T["herz"] - 0.1, 0.07, T["s8"] - T["herz"]),
  one("pp3", "pop", T["stroh"], 0.05, 0.5), one("tn", "tinnitus", T["minute"], 0.03, 2.5), one("th", "think", T["gedanken"], 0.05, 1.5), one("gl", "glitch", T["dinge"] - 0.3, 0.05, 1.2), one("hb2", "heartbeat", T["s10"], 0.06, T["s11"] - T["s10"]),
  one("dz", "swell", T["todes"] - 0.8, 0.06, 2.0), one("sn", "runsnow", T["s12"], 0.05, 3.0), one("sp", "sparkle", T["blut"] - 0.4, 0.05, 1.2),
  one("rk2", "whoosh2", T["ruck2"] - 0.1, 0.09, 1.0), one("ga", "gasp", T["ruck2"] + 0.1, 0.06, 1.0), one("la2", "laugh", T["x2"], 0.04, 1.5), one("br2", "breath", T["tief"] - 0.1, 0.06, 2.5),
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
