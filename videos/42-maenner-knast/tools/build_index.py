# Video 42: index.html (Film, Hook, Info, Untertitel, Stimme, SFX + leise Hintergrundmusik)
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
SM = T["zerst"] + 0.2
SFX = loop("mu", "music", 0, T["anders"] + 0.2, 0.22, "0.3", "0.5") + loop("mh", "musichappy", T["anders"], T["trotzdem"] + 0.1, 0.22, "0.3", "0.3") + \
      loop("ms", "musicsad", T["trotzdem"], T["cut"] + 0.15, 0.24, "0.2", "0.1") + loop("me", "musichappy", T["cut"] + 0.1, E, 0.2, "0.2", "1.0") + \
      loop("ci", "city", 0, E, 0.05, "0.4", "1.0") + loop("ki", "kids", T["bruder"] - 0.1, T["j15"], 0.07, "0.2", "0.2") + [
  ("cr1", "creak", T["onkel"] - 0.05, 1.4, 0.08, ""), ("cr2", "creak", T["frei"] - 0.1, 1.6, 0.1, ""),
  ("h15", "hit", T["j15"] + 0.03, 1.0, 0.12, ""), ("h20", "hit", T["j20"] + 0.03, 1.0, 0.12, ""), ("kk", "hit", T["selbst"] + 0.53, 1.0, 0.1, ""),
  ("p0", "ping", T["abwasch"] + 0.37, 1.0, 0.09, ""), ("p5", "ping", T["gehalt"] + 0.37, 1.0, 0.09, ""), ("p1", "ping", T["binden"] + 0.12, 1.0, 0.09, ""), ("hm", "hit", T["minus"] + 0.03, 1.0, 0.12, ""), ("hl", "hit", T["lebens"] + 0.03, 1.0, 0.12, ""), ("w4", "whoosh2", T["opa"] - 0.12, 0.9, 0.06, ""), ("p2", "ping", T["notruf"] + 0.12, 1.0, 0.09, ""), ("p3", "ping", T["selbst"] + 0.12, 1.0, 0.09, ""), ("p4", "ping", T["voll"] + 0.08, 1.0, 0.11, ""),
  ("ri", "riser", T["voll"] - 0.9, 1.0, 0.07, ""), ("sm", "crash", SM - 0.03, 1.5, 0.13, ""), ("po", "poof", SM, 1.0, 0.08, ""),
  ("w1", "whoosh2", T["geboren"] - 0.12, 0.9, 0.07, ""), ("w2", "swoosh", T["anders"] - 0.1, 0.9, 0.07, ""), ("w3", "whoosh2", T["trotzdem"] - 0.12, 0.9, 0.06, ""),
  ("gl", "glitch", T["cut"] - 0.04, 0.4, 0.07, ""), ("pg", "ping", T["frage"] + 1.85, 1.0, 0.07, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 2.6, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
