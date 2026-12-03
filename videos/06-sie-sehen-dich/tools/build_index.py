# Video 06: index.html (Film, 2× Hook, Untertitel, Stimme, SFX – keine Musik, die macht der Creator selbst)
import json, subprocess
D = json.load(open("tools/_timing.json")); T = D["T"]
W = json.load(open("assets/voice/words.json")); loop0 = [w for w in W if w["seg"] == 14][0]["s"] - 0.03
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
E = T["ende"]; VD = round(dur("assets/voice/voice.wav"), 2)
SFX = [("day", "day", 0, T["static"], 0.22, 'data-fade-out="0.2"'),
  ("gl1", "glitch", T["glitch"] - 0.02, 0.9, 0.36, ""), ("stat", "static", T["static"] - 0.12, 1.3, 0.36, 'data-fade-out="0.4"'),
  ("pd1", "powerdown", T["static"] + 0.15, 2.3, 0.34, ""), ("crack1", "crack", T["dunkel"] + 0.05, 3.0, 0.38, ""),
  ("cr1", "creak", T["drehen"] + 0.05, 1.2, 0.28, ""), ("cr2", "creak", T["drehen"] + 0.45, 1.2, 0.24, 'data-media-start="0.1"'), ("cr3", "creak", T["drehen"] + 0.85, 1.2, 0.26, ""),
  ("wh1", "whispers", T["psst"] - 0.4, 3.0, 0.16, 'data-fade-out="0.6"'),
  ("th1", "thunder", T["drehen"] + 1.1, 4.0, 0.22, 'data-fade-out="1"'), ("th2", "crack", T["krause2"] + 0.05, 3.0, 0.26, ""),
  ("th3", "thunder", T["bett"] + 0.1, 4.0, 0.2, 'data-fade-out="1"'), ("th4", "thunder", T["zweimal"] + 0.05, 3.5, 0.2, 'data-media-start="1" data-fade-out="1"'),
  ("wh2", "whispers", T["guckst"] - 0.1, 2.6, 0.2, 'data-fade-out="0.5"'), ("th5", "crack", T["guckst"] + 0.15, 3.0, 0.26, ""),
  ("bz1", "buzzer", T["vier"] + 0.75, 0.6, 0.24, ""), ("bz2", "buzzer", T["neun"] + 0.75, 0.6, 0.24, ""), ("th6", "thunder", T["neun"] + 0.4, 3.5, 0.18, 'data-fade-out="1"'),
  ("hb1", "heartbeat", T["dreissig"] - 0.1, 3.0, 0.32, 'data-fade-out="0.5"'), ("tk1", "tick", T["dreissig"] + 0.6, 0.5, 0.24, ""), ("tk2", "tick", T["dreissig"] + 1.6, 0.5, 0.24, ""),
  ("rs1", "riser", T["daumen"] - 0.2, 4.0, 0.2, 'data-fade-out="0.5"'), ("wo1", "whoosh", T["guckst2"] - 0.5, 1.5, 0.28, ""),
  ("wh3", "whispers", T["guckst2"] - 0.1, 2.4, 0.22, 'data-fade-out="0.5"'), ("th7", "crack", T["guckst2"] + 0.1, 3.0, 0.24, ""),
  ("pd2", "powerdown", T["aus"] + 0.3, 2.3, 0.32, ""), ("hb2", "heartbeat", T["immer"], 3.0, 0.3, ""), ("th8", "thunder", T["immer"] + 0.25, 3.0, 0.2, 'data-fade-out="1"'),
  ("lo1", "lighton", T["folgst"] + 0.3, 2.5, 0.3, ""), ("pg1", "ping", T["los"] + 0.55, 1.0, 0.24, ""), ("th9", "thunder", T["los"] + 0.6, 2.4, 0.16, 'data-fade-out="0.8"'),
  ("hit1", "hit", T["normal"] - 0.02, 1.2, 0.3, ""), ("day2", "day", T["normal"], E - T["normal"], 0.22, 'data-fade-in="0.1"'), ("gl2", "glitch", T["ende"] - 0.15, 0.3, 0.34, "")]
# Regen-Teppich durch den ganzen Sturm (12-s-Datei mehrfach)
t0 = T["dunkel"] - 0.2
while t0 < T["normal"] - 0.1:
    d = min(11.8, T["normal"] - t0)
    if d < 0.5: break
    SFX.append((f"rain{int(t0)}", "rain", t0, d, 0.18, 'data-fade-in="0.4" data-fade-out="0.3"')); t0 += d - 0.3
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 3.23, 1, 6), comp("hook2", "hook2", loop0, E - loop0, 2, 6), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
  f'      <audio id="voice" class="clip" src="assets/voice/voice.wav" data-start="0" data-duration="{min(VD, E):.2f}" data-track-index="6" data-volume="1"></audio>']
for n, (i, f, s, d, v, x) in enumerate(SFX):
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
