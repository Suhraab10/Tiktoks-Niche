# Video 12: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("st", "street", 0, T["g1"], 0.08, "0.1", "0.3") + loop("pk", "park", T["g3"], T["schleicht"], 0.06, "0.2", "0.2") + loop("st2", "street", T["schleicht"], T["m7"], 0.07, "0.2", "0.3") + \
  loop("ha", "hall", T["m7"], T["l14"], 0.06, "0.3", "0.3") + loop("st3", "street", T["l14"], T["haus"], 0.06, "0.1", "0.2") + loop("st4", "street", T["schiesst"], T["einkauf"], 0.06, "0.1", "0.2") + \
  loop("st5", "street", T["l16"], T["a17"], 0.06, "0.2", "0.2") + loop("pe", "park", T["a17"], E, 0.07, "0.4", "1.0") + [
  one("la", "laser", 0.25, 0.05), one("sp0", "sparkle", 0.5, 0.05), one("z0", "zip", 2.0, 0.08), one("bk", "bonk", T["nuetz"] + 0.3, 0.1),
  one("ck", "clock", T["g1"], 0.07, 1.1), one("cl", "clink", T["spiegel"] + 1.3, 0.09), one("gl", "glitch", T["g2"] + 0.05, 0.05, 0.5), one("sp1", "sparkle", T["legend"] + 0.6, 0.07),
  one("bo", "boo", T["erschreckt"] - 0.05, 0.09), one("ti", "tiptoe", T["g4"] + 0.2, 0.06), one("sc", "scratch", T["aber"] - 0.05, 0.07, 1.0),
  one("ga", "gasp", T["g6"] + 0.1, 0.08), one("sh", "shutter", T["g6"] + 0.5, 0.06), one("sw", "swoosh", T["peinlich"] + 0.45, 0.08, 1.0),
  one("p0", "pop", T["gedanken"], 0.06), one("p1", "pop", T["gedanken"] + 0.15, 0.06), one("p2", "pop", T["gedanken"] + 0.3, 0.06), one("p3", "pop", T["gedanken"] + 0.45, 0.06),
  one("sp2", "sparkle", T["crush"], 0.06), one("p4", "pop", T["c9"] + 0.05, 0.07), one("p5", "pop", T["k12"] + 0.05, 0.07), one("br", "brain", T["m13"], 0.07),
  one("z1", "zip", T["l14"], 0.08), one("sk1", "skid", T["l14"] + 0.4, 0.07), one("pa", "paper", T["haus"], 0.07), one("pi", "pistol", T["rennen"] + 0.05, 0.05),
  one("cr", "crowd", T["rennen"], 0.06, 1.2), one("z2", "zip", T["spaet"] + 0.15, 0.07), one("z3", "zip", T["l15"], 0.08),
  one("z4", "zip", T["schiesst"], 0.07), one("sk2", "skid", T["schiesst"] + 0.3, 0.06), one("z5", "zip", T["schiesst"] + 0.9, 0.07), one("sk3", "skid", T["schiesst"] + 1.15, 0.06),
  one("z6", "zip", T["schiesst"] + 1.7, 0.07), one("sk4", "skid", T["schiesst"] + 1.95, 0.06), one("z7", "zip", T["einkauf"] + 0.25, 0.08), one("cs", "crash", T["einkauf"] + 0.6, 0.08),
  one("z8", "zip", T["mist"] - 0.3, 0.08), one("pu", "puff", T["mist"] - 0.2, 0.06), one("z9", "zip", T["l20"] + 1.2, 0.07), one("pu2", "puff", T["l20"] + 1.25, 0.06),
  one("pg", "ping", T["q21"] + 0.15, 0.06), one("bo2", "boo", T["albtraum"] - 0.1, 0.06)]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
hookd = float(__import__("re").search(r'data-duration="([\d.]+)"', open("compositions/hook.html").read()).group(1))
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, hookd, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
