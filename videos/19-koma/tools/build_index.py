# Video 18: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("pa", "party", 0, T["bonk"], 0.12, "0.2", "0.1") + loop("pd", "party", T["s5"], T["a2"], 0.08, "0.6", "0.5") + loop("hb", "heartbeat", T["kippt"], T["a2"], 0.16, "0.3", "0.3") + loop("mr", "mri", T["s10"], T["s11"], 0.12, "0.3", "0.3") + loop("cr", "crowd", T["s11"], T["a5"], 0.1, "0.3", "0.3") + [
  one("wh", "whoosh", T["jump"] - 0.1, 0.12, 1.2), one("im", "impact", T["bonk"] - 0.05, 0.3, 2.5), one("sp", "splash", T["bonk"] + 0.05, 0.12, 2.0), one("ri", "ring", T["bonk"] + 0.2, 0.08, 4.0),
  one("bz1", "buzz", T["k3"] - 0.4, 0.14, 1.0), one("bz2", "buzz", T["s8"] + 0.2, 0.14, 1.0), one("bz3", "buzz", T["s8"] + 1.2, 0.14, 1.0),
  one("bp", "beep", T["a1"] + 0.1, 0.08, 4.0), one("bp2", "beep", T["a2"] + 0.1, 0.08, 4.0), one("bp3", "beep", T["s7"] + 0.1, 0.08, 4.0), one("bp4", "beep", T["a3"] + 0.1, 0.08, 4.0), one("bp5", "beep", T["k4"] + 0.1, 0.08, 4.0),
  *[one(f"hit{k}", "racket", T["s11"] + k * 1.15 + 0.55, 0.16, 0.6) for k in range(2)],
  one("ch", "chime", T["macht"] - 0.1, 0.14, 1.5),
  *[one(f"w{k}", "whoosh", T[k] - 0.15, 0.06, 1.0) for k in ["a1", "s5", "s10", "s11", "k4"]]]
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
