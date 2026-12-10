# Video 44: index.html (Film, Hook, Info, Untertitel, Stimme, SFX + leise Hintergrundmusik)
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
SFX = loop("mh", "musichappy", 0, T["bus"] + 0.1, 0.22, "0.3", "0.3") + loop("mu", "music", T["bus"], T["ich"] + 0.1, 0.22, "0.3", "0.3") + \
      loop("ms", "musicsad", T["ich"], T["satz2"] + 0.1, 0.22, "0.2", "0.2") + loop("me", "musichappy", T["satz2"], E, 0.2, "0.2", "1.0") + \
      loop("ci", "city", 0, E, 0.05, "0.4", "1.0") + loop("ca", "cafe", T["date"], T["dritte"], 0.07, "0.2", "0.2") + loop("ki", "kids", T["ich"], T["heute"], 0.05, "0.2", "0.2") + [
  ("p1", "ping", T["liebeE"] - 0.03, 1.0, 0.09, ""), ("p2", "ping", T["senkeE"] - 0.03, 1.0, 0.09, ""), ("cr", "crash", T["ruftE"] - 0.03, 1.5, 0.12, ""),
  ("p3", "ping", T["rufen"] + 0.47, 1.0, 0.08, ""), ("p4", "ping", T["rufen"] + 0.82, 1.0, 0.08, ""), ("p5", "ping", T["satz2E"] - 0.03, 1.0, 0.1, ""),
  ("h1", "hit", T["seit"] + 0.28, 1.0, 0.1, ""), ("h2", "hit", T["gestieg"] + 0.13, 1.0, 0.1, ""), ("h3", "hit", T["tur"] + 0.13, 1.0, 0.1, ""), ("h4", "hit", T["dreien"] + 0.13, 1.0, 0.1, ""),
  ("w1", "whoosh2", T["mayor"] - 0.12, 0.9, 0.06, ""), ("w2", "whoosh2", T["bus"] - 0.12, 0.9, 0.06, ""), ("w3", "swoosh", T["job"] - 0.1, 0.9, 0.06, ""), ("w4", "whoosh2", T["ich"] - 0.12, 0.9, 0.06, ""),
  ("cq", "creak", T["mutter"] - 0.1, 1.4, 0.08, ""), ("po", "poof", T["kuss"] + 0.3, 1.0, 0.08, ""), ("pg", "ping", T["frage"] + 1.85, 1.0, 0.07, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 3.05, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
