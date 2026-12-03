# Video 07: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik, die macht der Creator selbst)
import json, subprocess
T = json.load(open("tools/_timing.json"))["T"]
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
E = T["ende"]; VD = round(dur("assets/voice/voice.wav"), 2)
HIT = T["tor"] + (2300 - 1980) / 230
SFX = [("pl1", "plaza", 0, T["blitz"], 0.24, 'data-fade-out="0.1"'), ("wo1", "whoosh", 2.9, 1.4, 0.22, ""), ("tk1", "tick", T["uhr"] + 0.1, 0.5, 0.22, ""),
  ("rs1", "riser", T["dann"] - 1.2, 1.4, 0.16, 'data-fade-out="0.1"'), ("fl1", "flash", T["blitz"] - 0.02, 2.5, 0.34, 'data-fade-out="0.6"'), ("nk1", "nuke", T["blitz"] + 0.05, 8.0, 0.42, 'data-fade-out="1.5"'),
  ("hi1", "hit", T["kt"] + 0.05, 1.2, 0.26, ""), ("sw1", "swoosh", T["hiro"] + 0.5, 1.0, 0.22, ""), ("hi2", "hit", T["hiro"] + 1.95, 1.2, 0.24, ""),
  ("fi1", "fire", T["feuer"] - 0.1, 6.0, 0.3, 'data-fade-out="1"'), ("sw2", "swoosh", T["breit"] + 0.2, 1.0, 0.2, ""),
  ("th1", "thunder", T["weg"], 3.0, 0.3, 'data-fade-out="0.8"'), ("sh1", "shock", T["turm"] - 0.3, 3.0, 0.34, ""), ("im1", "implode", T["turm"] + 0.75, 2.0, 0.3, 'data-fade-out="0.5"'),
  ("sw3", "swoosh", T["druck"], 1.0, 0.2, ""), ("pg1", "ping", T["druck"] + 0.35, 0.9, 0.18, ""),
  ("bl1", "blast", T["strassen"] - 0.05, 5.0, 0.36, 'data-fade-out="0.8"'), ("wi1", "wind", T["strassen"] + 0.6, 4.0, 0.22, 'data-fade-out="0.6"'),
  ("bo1", "boom", HIT - 0.05, 2.5, 0.38, ""), ("cr1", "crumble", HIT + 0.05, 2.0, 0.34, 'data-fade-out="0.4"'),
  ("sw4", "swoosh", T["hitze"], 1.0, 0.2, ""), ("pg2", "ping", T["hitze"] + 0.35, 0.9, 0.18, ""),
  ("fi2", "fire", T["haut"], 3.5, 0.2, 'data-fade-out="0.6"'), ("si1", "siren", T["haut"] + 0.3, 3.4, 0.16, 'data-fade-out="0.5"'),
  ("pr1", "pressure", T["knall"], 1.9, 0.24, 'data-fade-out="0.4"'), ("ca1", "caralarm", T["knall"] + 0.7, 1.2, 0.16, 'data-fade-out="0.3"'),
  ("sw5", "swoosh", T["spandau"], 1.0, 0.2, ""), ("pg3", "ping", T["spandau"] + 0.4, 0.9, 0.18, ""),
  ("wi2", "wind", T["fenster"] + 0.35, 3.2, 0.24, 'data-fade-out="0.6"'), ("ga1", "shatter", T["fenster"] + 0.42, 2.5, 0.44, ""), ("wo2", "whoosh", T["splitter"] + 0.05, 1.5, 0.22, ""),
  ("th2", "thunder", T["pilz"] - 0.05, 3.3, 0.34, 'data-fade-out="0.8"'), ("fi3", "fire", T["pilz"] + 0.5, 2.7, 0.14, 'data-fade-out="0.8"'),
  ("sw6", "swoosh", T["leipzig"], 1.0, 0.2, ""), ("pg4", "ping", T["leipzig"] + 0.7, 0.9, 0.2, ""), ("wo3", "whoosh", T["weiter"], 1.5, 0.2, ""),
  ("wi3", "wind", T["wind"], 3.5, 0.18, 'data-fade-in="0.4" data-fade-out="0.6"'),
  ("hb1", "heartbeat", T["merk"] - 0.1, 2.0, 0.26, 'data-fade-out="0.4"'), ("fl2", "flash", T["merk"] + 0.25, 1.6, 0.26, 'data-fade-out="0.4"'),
  ("al1", "alarm", T["geh"] + 0.3, 1.1, 0.18, 'data-fade-out="0.3"'), ("hi3", "hit", T["leg"] + 0.3, 1.0, 0.26, ""),
  ("tk2", "tick", T["spaeter"] + 0.05, 0.5, 0.2, ""), ("tk3", "tick", T["spaeter"] + 0.3, 0.5, 0.2, ""), ("bl2", "blast", T["spaeter"] + 0.5, 1.5, 0.3, 'data-fade-out="0.5"'), ("ga2", "shatter", T["spaeter"] + 0.52, 1.5, 0.4, 'data-fade-out="0.3"'),
  ("gl1", "glitch", T["abo"] - 0.05, 0.6, 0.3, ""), ("pl2", "plaza", T["abo"] + 0.3, E - T["abo"] - 0.3, 0.2, 'data-fade-in="0.3" data-fade-out="0.5"'), ("sw7", "swoosh", T["abo"] + 0.6, 1.0, 0.22, ""), ("pg5", "ping", T["abo"] + 1.72, 1.0, 0.3, "")]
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
