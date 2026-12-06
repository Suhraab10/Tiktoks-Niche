# Video 22b: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
V0 = T["motor"] + 0.05; V1 = V0 + 0.75; PI_ = T["schlag"] + 0.18; UI_ = T["haust"] + 0.18; LS = T["leiter"] + 0.18; J2 = T["dusp"] + 0.05; J2L = J2 + 0.7
def zt(t): u = (t - T["renn"]) / (V0 - T["renn"]); return -33.2 * (0.3 * u * u + 0.7 * u)
def tat(z):
    a, b = T["renn"], V0
    for _ in range(40):
        m = (a + b) / 2
        if zt(m) > z: a = m
        else: b = m
    return a
shoves = [tat(-4.2 - k * 2.1 + 0.45) for k in range(14)]
SFX = loop("ci", "city", 0, T["s6"], 0.12, "0.3", "0.4") + loop("si", "siren", T["eil"] + 2, T["s13"], 0.07, "1.0", "0.8") + loop("he", "heli", 39.4, T["s13"] + 0.5, 0.2, "0.8", "0.8") + loop("tr", "trainroll", T["s12"], E, 0.13, "1.0", "1.0") + [
  one("bm0", "boom", 0.0, 0.16, 2.0), one("al", "alarm", T["eil"] - 0.05, 0.16, 2.5), one("gl", "glitch", T["eil"], 0.12, 1.0),
  one("hb", "heart", T["dreh"] - 0.6, 0.16, 4.0), one("st1", "stampede", T["dreh"], 0.16, 4.5), one("st2", "stampede", T["renn"], 0.18, 5.0),
  one("sw1", "swing", T["schlag"], 0.14, 0.7), one("pu1", "punch", PI_ - 0.03, 0.24, 1.0), one("fa1", "fall", PI_ + 0.4, 0.18, 1.0),
  one("ru1", "run", T["renn"], 0.14, V0 - T["renn"]), one("ru1b", "run", T["renn"] + 2.8, 0.14, V0 - T["renn"] - 2.8), one("ho", "hood", V0 + 0.05, 0.2, 1.2), one("ru2", "run", V1, 0.14, T["j1"] - V1 + 1.8),
  one("ra", "radio", T["j1"] - 0.15, 0.18, 0.8), one("la", "ladder", LS, 0.18, 2.4), one("do", "door2", 33.25, 0.2, 1.0),
  one("sw2", "swing", 36.9, 0.18, 0.7), one("pu2", "punch", UI_ - 0.03, 0.24, 1.0), one("fa2", "fall", UI_ + 0.5, 0.18, 1.0),
  one("ru3", "run", 41.6, 0.14, T["spring"] - 41.6), one("smo", "slowmo", T["spring"], 0.2, 2.0), one("ld1", "land", 45.3, 0.22, 1.2),
  one("ru4", "run", T["s12"] + 0.3, 0.14, J2 - T["s12"] - 0.3), one("hn", "horn", T["sbahn"] - 0.3, 0.18, 2.0), one("ld2", "land", J2L, 0.18, 1.2),
  one("gl2", "glitch", T["verd"] - 0.35, 0.12, 1.0), one("bm1", "boom", T["verd"], 0.18, 2.0), one("bm2", "boom", T["spring"], 0.1, 2.0),
  *[one(f"sh{k}", "punch" if k % 2 else "fall", t0 - 0.02, 0.09, 0.8) for k, t0 in enumerate(shoves) if k % 2 == 0 or k > 9],
  *[one(f"w{k}", "whoosh", c - 0.15, 0.08, 0.6) for k, c in enumerate([T["j1"], T["hub"], 41.6, 43.55, 49.0, T["s13"]])]]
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
