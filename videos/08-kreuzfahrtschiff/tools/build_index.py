# Video 08: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik, die macht der Creator selbst)
# SFX extrem leise (Vorgabe des Creators): Lautstärken 0,05–0,14, mix_audio.py hält 24 dB Abstand zur Stimme
import json, subprocess, os
T = json.load(open("tools/_timing.json"))["T"]
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
E = T["ende"]; VD = round(dur("assets/voice/voice.wav"), 2)
SLAM = T["haut"] + 0.7
def loop(i, f, s, e, v, fi="0.4", fo="0.6"):
    L = dur(f"assets/sfx/{f}.mp3") - 0.3; out = []; k = 0; x = s
    while x < e - 0.1:
        d = min(L, e - x); out.append((f"{i}{k}", f, x, d, v, f'data-fade-in="{fi if k == 0 else "0.25"}" data-fade-out="{fo if x + d >= e - 0.01 else "0.25"}"'))
        if x + d >= e - 0.01: break
        x += d - 0.25; k += 1
    return out
SFX = loop("ra", "rain", 0, T["meer"] + 1.5, 0.06) + loop("sea", "storm", 0, T["meer"] + 0.5, 0.07) + [
  ("ho1", "horn", 0.25, 4.0, 0.08, 'data-fade-out="0.8"'), ("th1", "thunder", 0.65, 3.0, 0.07, 'data-fade-out="0.6"'),
  ("wo1", "whoosh", T["kipp"] + 0.3, 1.3, 0.09, ""), ("sp1", "splash", T["splash"] - 0.04, 2.2, 0.13, 'data-fade-out="0.5"'),
  ("uw1", "underwater", T["splash"] + 0.12, T["look"] - T["splash"] + 0.2, 0.12, 'data-fade-out="0.15"'),
  ("ga1", "gasp", T["look"] + 0.1, T["schiff"] - T["look"], 0.11, 'data-fade-out="0.5"'), ("th2", "thunder", 6.75, 3.0, 0.07, 'data-fade-out="0.6"'),
  ("sw1", "swim", T["schwimm"], T["null"] - T["schwimm"], 0.08, 'data-fade-out="0.3"'),
  ("th3", "thunder", 19.25, 3.0, 0.07, 'data-fade-out="0.6"'), ("ga2", "gasp", T["minute"], T["eng"] - T["minute"], 0.1, 'data-fade-out="0.3"'),
  ("uw2", "underwater", T["eng"], T["hilfe"] - T["eng"], 0.1, 'data-fade-in="0.1" data-fade-out="0.15"'),
  ("sw2", "swim", T["kraft"], T["welle"] - T["kraft"] + 0.3, 0.08, 'data-fade-out="0.3"'), ("cr1", "crash", T["welle"] + 0.4, 3.0, 0.11, 'data-fade-out="0.6"'),
  ("ga3", "gasp", T["nein"], T["leer"] - T["nein"] + 0.5, 0.09, 'data-fade-out="0.4"'),
  ("hb1", "heartbeat", T["leer"] + 0.3, T["sahur"] - T["leer"] + 0.2, 0.12, 'data-fade-in="0.5" data-fade-out="0.4"'),
  ("ho2", "holy", T["sahur"] - 0.1, 4.5, 0.09, 'data-fade-in="0.6" data-fade-out="1"'), ("th4", "thunder", 41.85, 2.5, 0.06, 'data-fade-out="0.5"'),
  ("kn1", "knock", T["tung1"] - 0.02, 0.5, 0.14, ""), ("kn2", "knock", T["tung2"] - 0.02, 0.5, 0.14, ""), ("kn3", "knock", T["tung3"] - 0.02, 0.6, 0.14, ""),
  ("swo", "swoosh", T["gibt"] + 0.85, 1.0, 0.09, ""), ("hi1", "hit", SLAM - 0.03, 1.2, 0.14, ""), ("sp2", "splash", SLAM, 2.2, 0.11, 'data-fade-out="0.5"'),
  ("ro1", "roar", SLAM + 0.3, 5.5, 0.11, 'data-fade-in="0.4" data-fade-out="1.2"'), ("wi1", "wind", T["weg"] - 0.3, E - T["weg"] + 0.3, 0.06, 'data-fade-in="0.5" data-fade-out="1"'),
  ("kn4", "knock", T["folg"] + 0.9, 0.5, 0.12, ""), ("pg1", "ping", E - 1.2, 1.0, 0.09, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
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
