# Video 28: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
CUTS = [T["unten"] - 0.05, T["hinter"] - 0.05, T["beben"], T["erdb"] - 0.1, T["x1"], T["bum"], T["lava1"] - 0.1, T["n1"], T["heiss"], T["aber"] - 0.1, T["zr"], T["flucht"], T["nur"] - 0.1, T["d1"], T["grill"], T["zack"] - 0.1, T["latschen"] - 0.1, T["meer"], T["wolke"] - 0.1, T["land"], T["vorbei"], T["weg"] - 0.15, T["super"], T["s10"], T["s11"]]
ZR = [(T["s1"] + 0.05, T["unten"] - 0.1), (T["zr"] + 0.05, T["flucht"] - 0.1), (T["groesser"] - 0.3, T["vorbei"] - 0.1), (T["vorbei"] + 0.05, T["weg"] - 0.1)]
SFX = loop("wv", "splash", T["s1"], T["zittert"], 0.04, "0.6", "0.4") + loop("fi", "fire", T["lava1"], T["meer"], 0.05, "0.8", "0.6") + [
  one("hk0", "boom", 0.05, 0.14, 1.2), one("hk1", "whoosh", 0.72, 0.1, 0.6), one("hk2", "fire", 0.8, 0.12, 0.8), one("hk3", "whoosh", 1.48, 0.1, 0.6), one("hk4", "splash", 1.6, 0.12, 0.8), one("hk5", "boom", T["s1"] - 0.05, 0.14, 1.5),
  *[one(f"zr{k}", "lapse", a, 0.14, min(3.0, b - a)) for k, (a, b) in enumerate(ZR)], *[one(f"tk{k}{j}", "tick", a + 0.05 + j * 0.16, 0.06, 0.12) for k, (a, b) in enumerate(ZR) for j in range(int((b - a - 0.1) / 0.16))],
  one("qk1", "rumble", T["zittert"] - 0.1, 0.16, 3.0), one("qk2", "rumble", T["erdb"], 0.14, 2.5),
  one("ko", "punch", T["x1"] + 0.06, 0.28, 0.6), one("ko2", "land", T["x1"] + 0.3, 0.1, 0.6),
  one("er1", "boom", T["reisst"] - 0.05, 0.2, 2.0), one("er2", "rumble", T["reisst"], 0.16, 3.0), one("er3", "fire", T["lava1"], 0.12, 2.0),
  one("al", "alarm", T["eil"] - 0.05, 0.07, 2.5),
  one("fl1", "fire", T["heiss"], 0.1, 2.5), one("fl2", "crunch", T["aber"], 0.06, 1.0),
  one("ru", "caralarm", T["flucht"], 0.05, 1.5),
  one("zi", "fire", T["zack"], 0.16, 1.5), one("zi2", "blob", T["zack"] + 0.05, 0.14, 0.5), one("au", "punch", T["mit"] - 0.3, 0.14, 0.5), one("au2", "splash", T["meer"] - 0.1, 0.1, 1.0),
  one("me1", "splash", T["meer1"] - 0.2, 0.14, 1.5), one("me2", "wind", T["zischt"] - 0.2, 0.14, 2.5), one("me3", "fire", T["zischt"], 0.12, 2.0),
  one("la", "rumble", T["land"], 0.08, 2.0), one("wk", "fire", T["vorbei"], 0.1, 2.2), one("bs", "splash", T["schwarz"] - 0.3, 0.08, 1.5),
  one("su", "boom", T["supv"] - 0.05, 0.14, 2.0), one("su2", "wind", T["asche"], 0.1, 2.5), one("ge", "fire", T["s10"] + 0.2, 0.06, 2.5),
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
