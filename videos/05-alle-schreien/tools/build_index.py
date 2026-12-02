# Schreibt index.html (Kompositionen, Stimme, Musik, SFX) aus tools/_timing.json
import json, subprocess
T = json.load(open("tools/_timing.json"))["T"]
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
E = T["ende"]; VD = round(dur("assets/voice/voice.wav"), 2); MD = 54
# (id, datei, start, dauer, volume, extra)
SFX = [
  ("crowd", "crowd", 0, T["schrei"] + 0.3, 0.22, 'data-fade-out="0.3"'),
  ("hit0", "hit", 0, 1.2, 0.30, ""), ("hit1", "hit2", 0.21, 1.2, 0.30, ""), ("hit2", "hit", 0.54, 1.2, 0.32, ""),
  ("t3", "tick", T["drei"], 0.5, 0.30, ""), ("t2", "tick", T["zwei"], 0.5, 0.30, ""), ("t1", "tick", T["eins"], 0.5, 0.34, ""),
  ("scream", "scream2", T["schrei"] - 0.05, T["welt"] - T["schrei"] + 0.5, 0.50, 'data-fade-out="0.6"'),
  ("whoosh", "whoosh", T["globus"] - 0.15, 1.5, 0.32, ""),
  ("space", "space", T["globus"], T["zahnarzt"] - T["globus"], 0.22, 'data-fade-in="0.3" data-fade-out="0.3"'),
  ("sw2", "swoosh", T["zahnarzt"] - 0.1, 1.0, 0.18, ""), ("dz", "office", T["zahnarzt"], 1.5, 0.20, ""),
  ("sw3", "swoosh", T["pilot"] - 0.1, 1.0, 0.18, ""), ("pil", "scream2", T["pilot"], T["tauben"] - T["pilot"], 0.16, 'data-media-start="1" data-fade-out="0.3"'),
  ("crowd2", "crowd", T["tauben"], T["iss"] - T["tauben"], 0.14, 'data-fade-out="1"'),
  ("pig", "pigeons", T["tauben"] + 0.05, 2.5, 0.30, ""),
  ("alarm", "caralarm", T["alarm"], T["watch"] - T["alarm"] + 0.1, 0.20, 'data-fade-out="0.3"'),
  ("watch", "watch", T["watch"] + 0.15, 1.0, 0.30, ""), ("watch2", "ping", T["watch"] + 1.3, 1.0, 0.18, ""),
  ("space2", "space", T["iss"], T["innen"] - T["iss"], 0.24, 'data-fade-in="0.2" data-fade-out="0.3"'),
  ("astro", "office", T["innen"], 2.0, 0.20, ""),
  ("sw4", "whoosh", T["kreis"] - 0.15, 1.5, 0.25, ""),
  ("riser", "riser", T["rech"], 3.0, 0.24, 'data-fade-out="0.4"'),
  ("scr199", "scream2", T["rech"], T["druck"] - T["rech"], 0.26, 'data-fade-out="0.4"'),
  ("shock", "shock", T["druck"], 3.0, 0.50, ""),
  ("thunder", "thunder", T["langsam"], T["donner"] - T["langsam"] + 0.2, 0.26, 'data-fade-in="0.5"'),
  ("thunder2", "thunder", T["donner"], T["still"] - T["donner"], 0.38, 'data-media-start="2" data-fade-out="0.4"'),
  ("tinn", "tinnitus", T["pfeifen"] - 0.03, 3.2, 0.20, ""),
  ("baby", "baby", T["babys"] + 0.1, 2.3, 0.36, 'data-fade-out="0.3"'),
  ("was", "boom", T["was"], 1.5, 0.22, ""), ("pingend", "ping", T["karte"], 1.0, 0.22, ""),
]
comp = lambda i, src, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="0" data-duration="{d}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", E, 0, 1), comp("hook", "hook", 3.0, 1, 6), comp("hud", "hud", E, 2, 4), comp("untertitel", "untertitel", E, 3, 5, "captions"),
  f'      <audio id="voice" class="clip" src="assets/voice/voice.wav" data-start="0" data-duration="{VD}" data-track-index="6" data-volume="1"></audio>',
  f'      <audio id="musik" class="clip" src="assets/music/ref_bed.mp3" data-start="0" data-duration="{MD}" data-track-index="7" data-volume="0.22" data-fade-in="0.3"></audio>',
  f'      <audio id="musik2" class="clip" src="assets/music/ref_bed.mp3" data-start="{MD}" data-media-start="0" data-duration="{E - MD:.2f}" data-track-index="8" data-volume="0.22" data-fade-out="2.5"></audio>']
for n, (i, f, s, d, v, x) in enumerate(SFX):
    lines.append(f'      <audio id="sfx-{i}" class="clip" src="assets/sfx/{f}.mp3" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{10 + n % 4}" data-volume="{v:.2f}"{" " + x if x else ""}></audio>')
html = f'''<!doctype html>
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
'''
open("index.html", "w").write(html)
print("index.html", E, "s,", len(SFX), "SFX")
