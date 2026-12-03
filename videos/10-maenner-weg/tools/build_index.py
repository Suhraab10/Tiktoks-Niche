# Video 10: index.html (Film, Hook, Info, Untertitel, Stimme, SFX + leise Hintergrundmusik)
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
P = T["poof"]
# Musik je Zeitebene + Atmo, alles leise; Effekte extrem leise
SFX = loop("mu", "music", 0, T["y10"] + 0.2, 0.22, "0.3", "0.5") + loop("ms", "musicsad", T["y10"], T["y300"] + 0.2, 0.22, "0.4", "0.6") + loop("me", "musicend", T["y300"], E, 0.22, "0.5", "1.2") + \
      loop("ca", "cafe", 0, P + 0.1, 0.07, "0.4", "0.1") + loop("ci", "city", P + 0.1, T["spinne"], 0.06, "0.1", "0.3") + loop("ci2", "city", T["muell"], T["y10"] + 1.5, 0.05) + \
      loop("fl", "flies", T["muell"], T["knast"], 0.06, "0.3", "0.3") + loop("sw", "swing", T["baby"] - 0.5, T["kita"] + 0.3, 0.07) + loop("ci3", "city", T["kita"], T["y300"], 0.05) + loop("ju", "jungle", T["y300"], E, 0.07, "0.4", "1.0") + [
  ("t1", "tick", T["count"], 0.6, 0.12, ""), ("t2", "tick", T["count"] + 0.75, 0.6, 0.12, ""), ("t3", "tick", T["count"] + 1.5, 0.6, 0.12, ""),
  ("po", "poof", P - 0.02, 1.2, 0.14, ""), ("gl", "glitch", P + 0.02, 0.5, 0.05, ""),
  ("w1", "whoosh2", T["y1"] - 0.15, 1.0, 0.09, ""), ("w2", "whoosh2", T["y10"] - 0.15, 1.0, 0.09, ""), ("w3", "whoosh2", T["y25"] - 0.15, 1.0, 0.09, ""), ("w4", "whoosh2", T["y300"] - 0.15, 1.0, 0.09, ""),
  ("sp", "spider", T["spinne"] - 0.2, 1.5, 0.09, ""), ("sc", "scream", T["spinne"] - 0.05, 1.0, 0.07, ""),
  ("cr", "creak", T["knast"] - 0.1, 1.6, 0.08, ""), ("gl2", "glitch", T["nagel"] - 0.02, 0.5, 0.08, ""),
  ("pd", "powerdown", T["off"] + 0.5, 2.2, 0.1, ""), ("pg1", "ping", T["off"] + 1.9, 1.0, 0.07, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 4.7, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
