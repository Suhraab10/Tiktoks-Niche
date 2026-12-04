# Video 13: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("ck", "cockpit", 0, T["aufprall"], 0.07, "0.3", "0.1") + loop("wi", "wind", T["faellt"], T["aufprall"], 0.06, "0.6", "0.1") + \
  loop("wa", "water", T["stille"] + 0.3, E, 0.05, "1.0", "1.0") + loop("fi", "fire", T["knall"] + 0.2, T["hebel"] + 0.9, 0.05, "0.2", "0.3") + [
  one("sw", "swoosh", 0.05, 0.06, 1.0), one("rb0", "rumble", 0.0, 0.06, 2.0),
  one("bo", "boom", T["knall"], 0.12), one("rb", "rumble", T["zittert"] - 0.1, 0.09, 2.5), one("al", "alarm", T["zittert"] + 0.2, 0.06, 2.6),
  one("lv", "lever", T["hebel"] + 0.5, 0.1, 1.0), one("sd", "spooldown", T["faellt"] - 0.1, 0.09, 2.5),
  one("al2", "alarm", T["hoehe"], 0.05, 2.0), one("cl", "click", T["mayday"] - 0.1, 0.08, 0.5), one("ra", "radio", T["mayday"] - 0.05, 0.05, 1.0),
  one("ra2", "radio", T["tower"] - 0.08, 0.06, 1.0), one("cl2", "click", T["mikro"] - 0.2, 0.08, 0.5), one("ch", "chime", T["mikro"] - 0.05, 0.07, 1.5),
  one("ma", "masks", T["fest"] + 0.05, 0.07, 1.5), one("sc", "screams", T["schreien"] - 0.1, 0.06, 2.5), one("al3", "alarm", T["m300"], 0.05, 2.5),
  one("hb", "heartbeat", T["nase"] - 0.1, 0.12, 2.3), one("sp", "splash", T["aufprall"], 0.13, 2.5), one("rb2", "rumble", T["aufprall"], 0.08, 1.5),
  one("ch2", "cheer", T["alle"] + 0.2, 0.05, 2.8), one("si", "sirens", T["frage"] - 1.0, 0.04, 6.0)]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
hookd = float(__import__("re").search(r'data-duration="([\d.]+)"', open("compositions/title.html").read()).group(1))
lines = [comp("film", "film", 0, E, 0, 1), comp("title", "title", 0, hookd, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
