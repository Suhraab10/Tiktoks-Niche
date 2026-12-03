# Video 07: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik, die macht der Creator selbst)
import json, subprocess
T = json.load(open("tools/_timing.json"))["T"]
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
E = T["ende"]; VD = round(dur("assets/voice/voice.wav"), 2)
HIT = T["tor"] + (2300 - 1980) / 230
SFX = [("pl1", "plaza", 0, T["panik"] + 0.2, 0.22, 'data-fade-out="0.2"'), ("wo1", "whoosh", 0.2, 1.4, 0.2, ""), ("sw0", "swoosh", T["dive"] - 0.1, 1.0, 0.2, ""),
  ("wh1", "whistle", T["hoch"] + 0.1, 5.0, 0.22, 'data-fade-in="0.6"'), ("si0", "siren", T["bombe"], T["blitz"] - T["bombe"], 0.14, 'data-fade-in="0.8" data-fade-out="0.1"'),
  ("hi1", "hit", T["kt"] + 0.05, 1.2, 0.24, ""), ("sw1", "swoosh", T["hiro"] + 0.5, 1.0, 0.2, ""), ("hi2", "hit", T["hiro"] + 1.95, 1.2, 0.22, ""),
  ("cw1", "crowd", T["panik"] - 0.05, T["blitz"] - T["panik"] + 0.05, 0.32, 'data-fade-out="0.08"'), ("sc1", "scream", T["panik"] + 0.05, T["blitz"] - T["panik"] - 0.05, 0.24, 'data-fade-out="0.08"'), ("sc2", "scream2", T["panik2"] - 0.2, T["blitz"] - T["panik2"] + 0.2, 0.2, 'data-fade-out="0.08"'),
  ("fl1", "flash", T["blitz"] - 0.02, 2.5, 0.3, 'data-fade-out="0.6"'), ("nk1", "nuke", T["blitz"] + 0.05, 8.0, 0.36, 'data-fade-out="1.5"'), ("fi1", "fire", T["feuer"], 4.0, 0.24, 'data-fade-out="1"'),
  ("sw3", "swoosh", T["druck"], 1.0, 0.2, ""), ("pg1", "ping", T["druck"] + 0.35, 0.9, 0.18, ""),
  ("bl1", "blast", T["strassen"] - 0.05, 5.0, 0.3, 'data-fade-out="0.8"'), ("wi1", "wind", T["strassen"] + 0.6, 4.0, 0.2, 'data-fade-out="0.6"'),
  ("bo1", "boom", HIT - 0.05, 2.5, 0.32, ""), ("cr1", "crumble", HIT + 0.05, 2.0, 0.28, 'data-fade-out="0.4"'),
  ("sw4", "swoosh", T["hitze"], 1.0, 0.2, ""), ("pg2", "ping", T["hitze"] + 0.35, 0.9, 0.18, ""),
  ("fi2", "fire", T["haut"], 3.5, 0.18, 'data-fade-out="0.6"'), ("si1", "siren", T["haut"] + 0.3, 3.4, 0.14, 'data-fade-out="0.5"'),
  ("pr1", "pressure", T["knall"], 1.9, 0.22, 'data-fade-out="0.4"'), ("ca1", "caralarm", T["knall"] + 0.7, 1.2, 0.14, 'data-fade-out="0.3"'),
  ("sw5", "swoosh", T["spandau"], 1.0, 0.2, ""), ("pg3", "ping", T["spandau"] + 0.4, 0.9, 0.18, ""),
  ("wi2", "wind", T["fenster"] + 0.35, 3.2, 0.2, 'data-fade-out="0.6"'), ("ga1", "shatter", T["fenster"] + 0.42, 2.5, 0.2, 'data-fade-out="0.6"'), ("wo2", "whoosh", T["splitter"] + 0.05, 1.5, 0.2, ""),
  ("th2", "thunder", T["pilz"] - 0.05, 3.3, 0.3, 'data-fade-out="0.8"'), ("fi3", "fire", T["pilz"] + 0.5, 2.7, 0.12, 'data-fade-out="0.8"'),
  ("sw6", "swoosh", T["leipzig"], 1.0, 0.2, ""), ("pg4", "ping", T["leipzig"] + 0.7, 0.9, 0.18, ""), ("wo3", "whoosh", T["weiter"], 1.5, 0.2, ""),
  ("wi3", "wind", T["wind"], 3.5, 0.16, 'data-fade-in="0.4" data-fade-out="0.6"'),
  ("hb1", "heartbeat", T["merk"] - 0.1, 2.0, 0.24, 'data-fade-out="0.4"'), ("fl2", "flash", T["merk"] + 0.25, 1.6, 0.22, 'data-fade-out="0.4"'),
  ("al1", "alarm", T["geh"] + 0.3, 1.1, 0.16, 'data-fade-out="0.3"'), ("hi3", "hit", T["leg"] + 0.3, 1.0, 0.24, ""),
  ("tk2", "tick", T["spaeter"] + 0.05, 0.5, 0.18, ""), ("tk3", "tick", T["spaeter"] + 0.3, 0.5, 0.18, ""), ("bl2", "blast", T["spaeter"] + 0.5, 1.2, 0.24, 'data-fade-out="0.5"'), ("ga2", "shatter", T["spaeter"] + 0.52, 1.2, 0.16, 'data-fade-out="0.4"'),
  ("as1", "ash", T["bunker"] - 0.05, T["rein"] - T["bunker"] + 0.05, 0.18, 'data-fade-in="0.3" data-fade-out="0.4"'), ("wo4", "whoosh", T["bunker"] - 0.05, 1.5, 0.18, ""),
  ("hi4", "hit", T["aber"] + 0.05, 1.0, 0.2, ""), ("pg5", "ping", T["sec"] + 1.25, 1.0, 0.22, ""),
  ("dr1", "door", T["okay"] + 0.25, 2.5, 0.24, 'data-fade-out="0.4"'), ("pa1", "party", T["rein"] - 0.05, E - T["rein"] + 0.05, 0.22, 'data-fade-in="0.2" data-fade-out="0.5"'), ("pg6", "ping", T["ende"] - 1.2, 1.0, 0.26, "")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 3.75, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
