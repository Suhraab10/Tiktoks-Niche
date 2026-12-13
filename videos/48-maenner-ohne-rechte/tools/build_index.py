# Video 48: index.html (Film, Hook, Info, Untertitel, Stimme, Comedy-SFX, keine Musik)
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
SFX = loop("st", "street", 0, T["schule"], 0.08, "0.3", "0.5") + loop("bi", "birds", 0, T["schule"], 0.05, "0.3", "0.5") + \
  loop("ra", "rain", T["regen"] - 0.3, T["volk"], 0.12, "0.4", "0.4") + loop("cr", "crowd", T["jeder"], T["erg"], 0.08, "0.5", "0.6") + [
  ("wo", "whoosh", 0.2, 1.5, 0.12, ""), ("s1", "stamp", T["emo"], 0.5, 0.2, ""), ("s2", "stamp", T["unter"] + 0.3, 0.5, 0.2, ""),
  ("en", "engine", T["auto"], 3.0, 0.1, ""), ("pp", "paper", T["faecher"], 1.5, 0.12, ""), ("pp2", "paper", T["mama"], 1.5, 0.1, ""), ("ck", "clock", T["sechs"], 2.0, 0.1, ""),
  ("dg", "ding", T["kuchen"], 2.5, 0.14, ""), ("la", "laugh", T["lachen"], 3.0, 0.14, ""), ("pa", "paper", T["zehn"], 1.5, 0.12, ""),
  ("ch", "cheer", T["erste"], 3.0, 0.16, ""), ("ap", "applause", T["beteil"], 3.0, 0.1, 'data-fade-out="0.8"'), ("po", "pop", T["gebuegelt"], 0.6, 0.12, ""),
  ("rs", "recordscratch", T["dafuer"] - 0.05, 1.5, 0.16, ""), ("tb", "trombone", T["dafuer"] + 1.2, 2.5, 0.12, ""), ("bz", "buzzer", T["steuern"], 0.6, 0.08, ""),
  ("of", "office", T["einzig"], 2.0, 0.1, ""), ("ck2", "clock", T["montag"], 2.0, 0.12, ""), ("dg2", "ding", T["frage2"], 2.5, 0.12, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, 4.2, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
