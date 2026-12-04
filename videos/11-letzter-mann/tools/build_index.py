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
L = T["ende"] - 2.8
SFX = loop("mc", "musicchase", 0, T["bed"] + 0.05, 0.24, "0.05", "0.15") + loop("mm", "musicmorning", T["bed"] + 0.3, T["da"] - 0.1, 0.2, "0.6", "0.3") + \
      loop("mc2", "musicchase", T["da"] + 0.9, T["plan"] + 0.2, 0.24, "0.1", "0.4") + loop("mm2", "musicmorning", T["plan"], T["nein"], 0.18, "0.3", "0.1") + \
      loop("mc3", "musicchase", T["nein"], T["vers"], 0.24, "0.05", "0.4") + loop("me", "musicend", T["vers"] + 0.2, E, 0.22, "0.8", "1.2") + \
      loop("cr", "crowd", 0, T["bed"], 0.09, "0.1", "0.1") + loop("he", "heli", 0, T["bed"], 0.06, "0.1", "0.1") + \
      loop("ci", "city", T["leer"], T["da"], 0.07, "0.5", "0.3") + loop("cr2", "crowd", T["chase"] - 0.2, T["tuer"] + 0.3, 0.1, "0.3", "0.2") + loop("he2", "heli", T["chase"] + 1.5, T["tuer"] + 0.3, 0.07, "0.6", "0.2") + \
      loop("cr3", "crowd", T["nein"] + 0.2, T["vers"], 0.09, "0.2", "0.3") + loop("hb", "heartbeat", T["vers"], E, 0.05, "0.6", "1.0") + [
  ("wh0", "whoosh2", T["bed"] - 0.2, 1.0, 0.1, ""), ("al", "alarm", T["bed"] + 0.05, 2.0, 0.07, ""),
  ("nw", "news", T["news"] + 0.1, 2.5, 0.12, ""), ("sc", "scratch", T["ich"] + 0.05, 1.0, 0.09, ""),
  ("nt", "notif", T["handy"] - 0.2, 3.2, 0.08, ""), ("gl", "glitch", T["da"], 0.5, 0.06, ""),
  ("dr", "door", T["tuer"] - 0.05, 1.5, 0.12, ""), ("bg", "bang", T["ab"] + 0.3, 3.0, 0.09, ""),
  ("w2", "whoosh2", T["plan"] - 0.15, 1.0, 0.08, ""), ("sw", "swoosh", T["nein"] - 0.05, 1.0, 0.1, ""),
  ("w3", "whoosh2", T["vers"] - 0.15, 1.0, 0.08, ""), ("kn", "knock", L + 0.2, 2.8, 0.1, ""), ("pg", "ping", L + 0.9, 1.0, 0.07, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, T["bed"], 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
