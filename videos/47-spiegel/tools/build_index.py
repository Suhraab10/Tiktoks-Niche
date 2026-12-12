# Video 47: index.html (Film, Hook, Info, Untertitel, Stimme, leise Horror-SFX, keine Musik)
# SFX extrem leise (Vorgabe des Creators): Lautstärken 0,05–0,14, mix_audio.py hält 24 dB Abstand zur Stimme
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
HIT = [T["haemmert"] + k / 2.3 for k in range(12) if T["haemmert"] + k / 2.3 < T["knarrt"] - 0.2]
SFX = loop("wi", "wind", 0, T["ich"], 0.06, "0.3", "0.4") + loop("st", "steps", T["keiner"], T["ich"], 0.05, "0.2", "0.3") + \
  loop("t1", "tick", T["rutsch"], T["bild"], 0.05, "0.4", "0.3") + loop("t2", "tick", T["nacht2"], T["wissen"], 0.05, "0.4", "0.3") + \
  loop("d1", "drone", T["rutsch"], T["morgen"], 0.06, "1.0", "0.6") + loop("d2", "drone", T["nacht2"], E, 0.07, "1.0", "2.5") + [
  ("be", "bell", T["glocke"] + 0.3, 3.0, 0.14, ""), ("br", "breath", T["bild"], 2.5, 0.06, ""), ("h1", "heart", T["steht"], T["sE7"] + 1.0 - T["steht"], 0.07, ""),
  ("wh", "whispers", T["fl"], T["baldE"] + 0.5 - T["fl"], 0.06, ""), ("cr", "creak", T["knarrt"] - 0.05, 2.0, 0.14, ""), ("h2", "heart", T["knarrt"] + 0.5, E - T["knarrt"] - 0.5, 0.08, 'data-fade-out="2.0"')] + \
  loop("b1", "breath", T["wissen"], T["reisse"] + 0.4, 0.13, "0.1", "0.3") + loop("b3", "breath", T["knarrt"], T["jetzt"] + 0.3, 0.14, "0.1", "0.2") + [("b2", "breath", T["hebe"], 2.6, 0.12, "")] + \
  [(f"th{k}", "thud", x, 0.6, 0.04, "") for k, x in enumerate(HIT)]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 4.2, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
  f'      <audio id="voice" class="clip" src="assets/voice/voice.wav" data-start="0" data-duration="{min(VD, E):.2f}" data-track-index="6" data-volume="1"></audio>']
for n, (i, f, s, d, v, x) in enumerate(SFX):
    d = min(d, dur(f"assets/sfx/{f}.mp3"))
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
