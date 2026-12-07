# Video 23: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
CUTS = [4.15, 5.25, T["s2"], T["zwoelf"] - 0.08, T["mond"] - 0.08, T["x1"], T["n1"], T["s3"], T["kerzen"] - 0.12, T["s4"], T["f15"] + 0.55, T["pflanz"] - 0.2, T["s5"], T["schnapp"] - 0.3, T["d1"], T["s6"], T["rutsch"] - 0.1, T["sberg"] - 0.3, T["s7"], T["spree"] - 0.55, T["fisch"], T["decke"] - 0.25, T["s8"], T["atem"] - 0.75, T["s9"], T["tief"], T["heizt"] - 0.4, T["jahr"], T["luft"] - 0.3, T["s10"], T["s11"]]
ZR = [(T["acht"] - 0.15, T["nacht"] + 0.3), (T["tag3"] - 0.08, T["f15"] + 0.25), (T["w2"] - 0.08, T["v40"] + 0.25), (T["m2"] - 0.08, T["s70"] + 0.25), (T["jahr"] - 0.08, T["j73"] + 0.25)]
YANK = T["kabel"] + 0.35; HIT = T["sberg"]; POP = HIT + 0.4
SFX = loop("tr", "traffic", T["s1"], T["acht"], 0.08, "0.6", "0.4") + loop("wd", "wind", T["s4"], E, 0.07, "1.0", "1.2") + loop("fi", "fire", T["s5"] - 0.2, T["s7"], 0.12, "0.4", "0.4") + [
  one("hk0", "wind", 0.0, 0.12, 0.8), one("hk1", "whoosh", 0.8, 0.1, 0.6), one("hk2", "slide", 0.85, 0.12, 0.8), one("hk3", "whoosh", 1.62, 0.1, 0.6), one("hk4", "boom", T["s1"] - 0.05, 0.14, 1.5),
  *[one(f"wk{k}", "beep", T["wecker"] - 0.15 + k * 0.28, 0.09, 0.2) for k in range(5)],
  *[one(f"zr{k}", "lapse", a, 0.14, min(3.0, b - a)) for k, (a, b) in enumerate(ZR)], *[one(f"tk{k}{j}", "tick", a + 0.05 + j * 0.16, 0.06, 0.12) for k, (a, b) in enumerate(ZR) for j in range(int((b - a - 0.1) / 0.16))],
  one("al", "alarm", T["eil"] - 0.05, 0.07, 2.5), one("rn", "runsnow", T["s3"], 0.12, 3.0), one("cr", "crate", T["kerzen"] - 0.1, 0.1, 1.5), one("cr2", "crate", T["kerzen"] + 0.8, 0.08, 1.5), one("sold", "punch", T["weg"] - 0.05, 0.12, 0.6),
  one("sp", "splash", T["fisch"] + 0.1, 0.1, 1.2), one("fz", "creak", T["pflanz"] - 0.4, 0.12, 2.0), one("gsn", "runsnow", T["s5"] + 0.3, 0.08, 1.5), one("gr", "swing", T["schnapp"] - 0.05, 0.12, 0.5), one("gru", "runsnow", T["schnapp"] + 0.3, 0.1, 0.8),
  one("yk", "punch", YANK - 0.02, 0.3, 0.6), one("yk2", "whoosh", YANK, 0.14, 0.6), one("gfly", "throw", YANK + 0.05, 0.1, 0.6), one("gland", "land", YANK + 0.58, 0.14, 0.8), one("fl", "fall", YANK + 0.15, 0.1, 1.0),
  one("sl", "slide", T["kabel"] + 0.85, 0.16, min(2.0, HIT - T["kabel"] - 0.8)), one("pl", "splat", HIT - 0.03, 0.26, 1.2), one("pl2", "crunch", HIT, 0.18, 1.2), one("pop", "blob", POP, 0.12, 0.8),
  one("ic", "crunch", T["spree"], 0.1, 1.5), one("ic2", "creak", T["spree"] + 0.5, 0.1, 2.0), one("br", "wind", T["atem"] - 0.3, 0.1, 1.2),
  one("dr", "door", T["ubahn"] - 0.2, 0.1, 1.5), one("ice", "crunch", T["eisb"] - 0.1, 0.14, 1.2),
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
