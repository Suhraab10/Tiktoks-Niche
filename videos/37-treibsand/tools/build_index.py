# Video 37: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – lautes Atmen, realistisch)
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
SCN = [T["s1"], T["x1"], T["s2"], T["s3"], T["s4"], T["s5"], T["s6"], T["s7"], T["huefte"] - 0.3, T["s8"], T["x2"], T["s9"], T["s10"], T["s11"], T["s12"], T["genau"], T["s13"], T["x3"], T["s16"]]
CUTS = SCN
SFX = loop("wd", "wind", 0, T["ende"], 0.05, "0.1", "1.0") + loop("oc", "ocean", 0, T["ende"], 0.05, "0.1", "1.0") + loop("pa", "pant", 0, T["s1"], 0.14, "0.05", "0.2") \
  + loop("pa2", "pant", T["zack"], T["s5"], 0.14, "0.1", "0.4") + loop("pa3", "pant", T["s8"], T["s9"], 0.13, "0.3", "0.5") + loop("br", "breath", T["s9"], T["s12"], 0.12, "0.4", "0.4") + loop("pa4", "pant", T["s12"], T["s13"], 0.12, "0.3", "0.6") + [
  one("gl", "gull", T["s1"] + 0.5, 0.04, 3.0), one("st", "steps", T["s1"], 0.05, T["x1"] - T["s1"]), one("bl", "blob", T["schritt"] + 0.2, 0.07, 1.0), one("sw", "swell", T["pudding"] - 0.6, 0.04, 1.5),
  one("sp", "splat", T["zack"] - 0.03, 0.1, 1.0), one("sh", "shock", T["zack"], 0.06, 1.2), one("hb", "heartbeat", T["zack"] + 0.3, 0.09, T["s5"] - T["zack"]), one("bl2", "blob", T["bein4"] + 0.2, 0.08, 1.0), one("bl3", "blob", T["beton"] - 0.2, 0.07, 1.0),
  one("dr", "drip", T["fluessig"], 0.05, 1.5), one("pp", "pop", T["auto"] - 0.4, 0.05, 0.5), one("ga", "gasp", T["huefte"] - 0.1, 0.05, 0.8), one("rb", "rumble", T["flut"] - 0.4, 0.05, 2.5), one("wi", "waterin", T["flut"], 0.06, 3.0),
  one("hb2", "heartbeat", T["s8"], 0.08, T["x2"] - T["s8"]), one("bl4", "blob", T["wackelst"] + 0.3, 0.06, 1.0), one("wa", "water", T["wasser9"], 0.05, 2.5), one("bl5", "blob", T["erste"], 0.08, 1.0), one("bl6", "blob", T["zweite"], 0.08, 1.0),
  one("sl", "splash", T["genau"] + 0.3, 0.07, 1.5), one("ga2", "gasp", T["genau"] + 0.8, 0.05, 0.8), one("la", "laugh", T["x3"] + 0.4, 0.04, 1.5), one("pp2", "pop", T["schuh"], 0.05, 0.5), one("gl2", "gull", T["s16"], 0.04, 3.0),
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
