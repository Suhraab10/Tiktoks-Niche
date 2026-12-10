# Video 43: index.html (Film, Hook, Info, Untertitel, Stimme, SFX + leise Hintergrundmusik)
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
B = T["expl"] + 0.06
SFX = loop("pa", "pad", 0, T["expl"], 0.07, "0.6", "0.2") + loop("ms", "musicsad", T["alarm"], E, 0.2, "0.6", "1.5") + loop("wi", "wind", 0, T["morgen"], 0.05) + \
      loop("fi", "rumble", T["dach"], T["trag"], 0.05, "0.3", "0.3") + loop("ki", "kids", T["morgen"], T["busse"], 0.07, "0.2", "0.3") + loop("wa", "walla", T["busse"], T["nie"], 0.05, "0.3", "0.6") + \
      loop("bi", "birds", T["rad"], T["frage"], 0.06, "0.4", "0.4") + loop("hb", "heartbeat", T["metall"], T["losch"] + 0.4, 0.08, "0.2", "0.6") + [
  ("tk", "tick", T["wache"] + 0.1, 0.6, 0.1, ""), ("pd", "powerdown", T["schalt"] + 0.4, 2.5, 0.1, 'data-fade-out="0.5"'), ("sp", "spark", T["schalt"] + 0.45, 1.0, 0.08, ""),
  ("bs1", "bass", T["uhr"] + 0.1, 2.0, 0.12, ""), ("ru1", "rumble", T["gerat"], T["expl"] - T["gerat"] + 0.2, 0.1, 'data-fade-in="0.5"'),
  ("cr1", "crash", B, 1.5, 0.14, ""), ("bs2", "bass", B, 2.0, 0.14, ""), ("cr2", "crash", B + 0.44, 1.5, 0.13, ""), ("db1", "debris", B + 0.5, 4.0, 0.1, 'data-fade-out="0.8"'), ("ru2", "rumble", B + 0.3, 5.0, 0.11, 'data-fade-out="1.5"'),
  ("wh1", "whoosh", T["deckel"] + 0.05, 1.5, 0.08, ""), ("sw1", "swell", T["staub"], 3.0, 0.07, 'data-fade-out="1"'),
  ("be1", "bell", T["alarm"] + 0.05, 2.4, 0.12, 'data-fade-out="0.4"'), ("sk1", "skid", T["fahrt"] + 0.05, 1.0, 0.09, ""), ("ho1", "horn", T["fahrt"] + 0.2, 1.3, 0.06, 'data-fade-out="0.4"'),
  ("tk2", "tick", T["niemand"] + 0.3, 0.6, 0.08, ""), ("sw2", "swell", T["blau"] - 0.2, 3.0, 0.08, 'data-fade-out="1"'), ("ch1", "chunk", T["heb"] + 0.2, 1.5, 0.08, ""),
  ("gs1", "gasp", T["kolleg"] + 0.2, 1.6, 0.1, 'data-fade-out="0.4"'), ("ch2", "chunk", T["kolleg"] + 0.75, 1.5, 0.1, ""),
  ("sw3", "swell", T["nie"] - 0.1, 2.5, 0.07, 'data-fade-out="0.8"'), ("w1", "whoosh2", T["kranken"] - 0.12, 0.9, 0.06, ""), ("bs3", "bass", T["stirb"] + 0.05, 2.0, 0.09, ""),
  ("w2", "whoosh2", T["rad"] - 0.12, 0.9, 0.06, ""), ("w3", "whoosh2", T["frage"] - 0.12, 0.9, 0.06, ""), ("pg", "ping", T["frage"] + 1.85, 1.0, 0.07, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 5.25, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
