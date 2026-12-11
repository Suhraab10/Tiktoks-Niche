# Video 45: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – ohne Hintergrundmusik)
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
SFX = loop("cr", "crowd", T["sams"], T["frage"] + 1.0, 0.09, "0.4", "1.5") + [
  ("bz1", "buzz", T["tatt"] + 0.2, 2.5, 0.06, ""), ("bz2", "buzz", T["bag"] + 0.1, 1.3, 0.06, ""), ("nt", "notif", T["views"], 1.0, 0.08, ""),
  ("w1", "whoosh2", T["live"] - 0.12, 0.9, 0.06, ""), ("w2", "whoosh2", T["ring"] - 0.12, 0.9, 0.06, ""), ("w3", "swoosh", T["sams"] - 0.1, 0.9, 0.06, ""),
  ("pb1", "punch", T["ttrain"] + 0.25, 1.0, 0.08, ""), ("pb2", "punch", T["ttrain"] + 0.56, 1.0, 0.08, ""), ("pb3", "punch", T["konysg"] + 0.12, 1.0, 0.1, ""),
  ("ch1", "cheer", T["halle"], 3.0, 0.1, ""), ("bl", "bell", T["freiE"] - 0.05, 2.5, 0.12, ""),
  ("p1", "punch", 33.97, 1.0, 0.1, ""), ("p2", "punch", 34.47, 1.0, 0.1, ""), ("p3", "punch", 34.92, 1.0, 0.1, ""), ("p4", "punch", 35.32, 1.0, 0.1, ""),
  ("bz3", "buzz", T["tack"] + 0.4, 2.2, 0.05, ""),
  ("t1", "punch", T["tack1"] + 0.12, 1.0, 0.12, ""), ("t2", "punch", T["tack1"] + 0.37, 1.0, 0.12, ""), ("t3", "punch", T["tack1"] + 0.62, 1.0, 0.12, ""), ("oh", "boo", T["tack1"] + 0.9, 2.0, 0.06, ""),
  ("bl2", "bell", T["runde"] - 0.05, 2.0, 0.1, ""), ("ch2", "cheer", T["girl"], 2.5, 0.07, ""), ("bl3", "bell", T["guckt"] - 0.05, 2.0, 0.1, ""), ("bm", "punch", T["bamm"] + 0.03, 1.0, 0.13, ""), ("oh2", "boo", T["bamm"] + 0.3, 1.8, 0.05, ""),
  ("rs", "riser", T["move"], 1.0, 0.08, ""), ("gwn", "notif", T["move"] + 0.6, 1.0, 0.08, ""), ("ch3", "cheer", T["gw"] + 0.1, 2.5, 0.08, ""), ("hb", "heartbeat", T["hocke"], 2.6, 0.07, ""), ("sw", "swing", T["duck"] - 0.25, 1.0, 0.1, ""), ("ko1", "punch", T["konter"] + 0.33, 1.0, 0.13, ""), ("ch4", "cheer", T["konter"] + 0.4, 2.0, 0.08, ""),
  ("sm", "slowmo", T["schlag"] - 0.1, 3.0, 0.1, ""), ("kk", "impact", T["gleich"] + 0.1, 1.5, 0.12, ""), ("th1", "thud", T["boden"] + 0.6, 1.0, 0.12, ""), ("th2", "thud", T["boden"] + 0.75, 1.0, 0.12, ""),
  ("tn", "tinnitus", T["zahl"] - 0.2, 2.2, 0.05, ""), ("tk1", "tick", T["zahl"] + 0.1, 1.0, 0.08, ""), ("tk2", "tick", T["acht"] + 0.1, 1.0, 0.08, ""), ("tk3", "tick", T["neun"] + 0.1, 1.0, 0.08, ""),
  ("ri", "riser", T["teil"] - 0.9, 1.0, 0.07, ""), ("pg", "ping", T["frage"] + 3.85, 1.0, 0.07, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 3.4, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
