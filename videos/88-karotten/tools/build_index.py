# Video 78: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
one = lambda i, f, s, v, d=3.0: (i, f, s, d, v, "")
SCN = [T[k] for k in sorted((k for k in T if k[1:].isdigit() and k[0] == "s" and k != "s0"), key=lambda k: int(k[1:]))]
CUTS = SCN
SFX = loop("rt", "roomtone", 0, T["s4"], 0.03, "0.1", "0.5") + loop("ni", "night", T["s4"], T["s6"], 0.03, "0.1", "0.5") + loop("rt2", "roomtone", T["s6"], T["ende"], 0.03, "0.1", "0.5") + [
  one("cr", "crunch", T["frisst"], 0.05, 1.0), one("cr2", "crunch", T["frisst"] + 0.8, 0.05, 1.0), one("lo", "powerdown", T["dunkeln"], 0.04, 0.8), one("th", "think", T["stimmt"], 0.04, 1.2), one("st", "stamp", T["luege3"], 0.06, 0.6),
  one("pl", "plane", T["s4"], 0.03, 3.0), one("si", "siren", T["london"], 0.02, 2.0), one("ex", "boom", T["abschiessen"] + 0.8, 0.03, 1.5), one("al", "alert", T["trick"], 0.04, 0.8), one("pa", "paper", T["s7"], 0.05, 0.8),
  one("sp", "sparkle", T["karotten8"], 0.04, 1.0), one("bp", "beep", T["radar"], 0.04, 0.8), one("pi", "ping", T["orten"], 0.04, 0.8), one("pi2", "ping", T["sehen"], 0.04, 0.8), one("st2", "stamp", T["s11"] + 0.3, 0.06, 0.6),
  one("wh", "whispers", T["keinenfall"], 0.03, 1.2), one("ch", "chime", T["glaubte"], 0.04, 1.0), one("bz", "buzzer", T["eis"] + 0.2, 0.04, 0.6), one("sp2", "sparkle", T["vitamin"], 0.04, 1.2), one("di", "ding", T["nichts"], 0.05, 0.6),
  one("gs", "gasp", T["orange"], 0.04, 1.0), one("tr", "trombone", T["pic18"], 0.04, 1.5),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.04, 0.6) for k, c in enumerate(CUTS)]]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("title", "title", 0, E, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
  f'      <audio id="voice" class="clip" src="assets/voice/voice.wav" data-start="0" data-duration="{min(VD, E):.2f}" data-track-index="6" data-volume="1"></audio>']
for n, (i, f, s, d, v, x) in enumerate(SFX):
    d = min(d, dur(f"assets/sfx/{f}.mp3"), E - s)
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
