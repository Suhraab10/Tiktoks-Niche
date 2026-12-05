# Video 14: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("cl0", "clack", 0, T["freeze"], 0.14, "0.05", "0.05") + loop("wi", "wind", T["stone"], E, 0.07, "0.6", "1.0") + loop("fi", "fire", T["jHit"] + 1.0, E, 0.1, "1.0", "1.0") + [
  one("ho0", "horn", 0.15, 0.14, 2.0), one("pa0", "pass", 0.5, 0.14, 2.75), one("ri0", "riser", 1.2, 0.12, 2.05), one("rw", "rewind", T["freeze"], 0.18, 1.0),
  one("cl1", "clack", T["s2"], 0.1, 2.0), one("ho1", "horn", T["s2"] + 0.5, 0.1, 1.5), one("sm1", "slowmo", T["sHit"] - 0.4, 0.14, 2.0), one("st", "stone", T["sHit"], 0.3, 1.0), one("ba1", "bass", T["sHit"], 0.16, 2.0), one("wh1", "whoosh", T["sHit"] + 0.9, 0.12, 1.2),
  one("cl2", "clack", T["p2"], 0.1, 2.0), one("ho2", "horn", T["p2"] + 0.3, 0.1, 1.5), one("sm2", "slowmo", T["pHit"] - 0.4, 0.14, 2.0), one("pl", "plastic", T["pHit"], 0.3, 2.0), one("sp", "spark", T["pHit"] + 0.05, 0.16, 1.0), one("ba2", "bass", T["pHit"], 0.16, 2.0),
  one("wh2", "whoosh", T["car"] - 0.3, 0.1, 1.2), one("cl3", "clack", T["car"], 0.12, 2.8), one("ho3", "horn", T["car"] + 0.4, 0.14, 2.0), one("ri3", "riser", T["c2"] - 1.0, 0.1, 2.0),
  one("sm3", "slowmo", T["cHit"] - 0.4, 0.15, 2.5), one("cc", "carcrash", T["cHit"], 0.3, 3.0), one("gl3", "glass", T["cHit"] + 0.1, 0.14, 1.5), one("ba3", "bass", T["cHit"], 0.18, 2.0), one("br3", "brake", T["cHit"] + 0.6, 0.12, 3.5), one("de3", "debris", T["c3"], 0.1, 2.3),
  one("wh4", "whoosh", T["jet"] - 0.3, 0.1, 1.2), one("cl4", "clack", T["jet"], 0.1, 6.0), one("ho4", "horn", T["j2"], 0.16, 2.5), one("pa4", "pass", T["j2"] + 0.4, 0.16, 3.5), one("ri4", "riser", T["j4"] - 1.6, 0.13, 3.0),
  one("sm4", "slowmo", T["jHit"] - 0.6, 0.16, 3.0), one("ba4", "bass", T["jHit"], 0.22, 2.0), one("jc", "jetcrash", T["jHit"], 0.34, 5.0), one("gl4", "glass", T["jHit"] + 0.2, 0.12, 1.5), one("br4", "brake", T["jHit"] + 1.0, 0.12, 4.0), one("de4", "debris", T["j5"] - 1.0, 0.13, 4.0), one("ba5", "bass", T["j5"], 0.12, 2.0)]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
hookd = float(__import__("re").search(r'data-duration="([\d.]+)"', open("compositions/title.html").read()).group(1))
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
