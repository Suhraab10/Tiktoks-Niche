# Video 35: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SCN = [T[f"s{i}"] for i in range(1, 21)]
CUTS = [c for c in SCN if c not in (T["s7"], T["s8"])]
SFX = loop("sp", "space", 0, T["s5"], 0.06, "0.1", "0.4") + loop("sp2", "space", T["s8"], T["ende"], 0.05, "0.3", "0.8") + [
  one("ru", "rumble", 0, 0.08, 2.5), one("en", "engine", T["s1"], 0.05, T["s2"] - T["s1"]), one("ri", "riser", T["loch"] - 1.5, 0.05, 1.8), one("pp", "pop", T["mio"], 0.05, 0.5),
  one("im", "implode", T["licht"] + 0.4, 0.05, 1.5), one("sw", "swell", T["grad"] - 0.6, 0.05, 2.0), one("pd", "powerdown", T["aus"] - 0.1, 0.07, 1.5), one("pp2", "pop", T["kein"], 0.05, 0.5),
  one("al", "alarm", T["problem"], 0.04, 1.5), one("ru2", "rumble", T["s6"] + 0.5, 0.07, T["s7"] - T["s6"]), one("sp3", "sparkle", T["s7"] + 0.4, 0.05, 1.2), one("pp3", "pop", T["s7"] + 0.8, 0.05, 0.5),
  one("ck", "cockpit", T["s8"], 0.05, T["s9"] - T["s8"]), one("sm", "slowmo", T["s9"] + 0.3, 0.06, 2.5), one("tk", "tick", T["uhr"] - 0.2, 0.06, 2.0), one("ri2", "riser", T["horiz"] - 1.6, 0.05, 1.8),
  one("im2", "implode", T["zurueck"], 0.06, 1.5), one("ti", "tinnitus", T["s12"], 0.02, 2.0), one("pp4", "pop", T["klein"], 0.05, 0.5), one("al2", "alarm", T["klein"] + 0.5, 0.03, 1.2),
  one("gl", "glitch", T["nudel"] - 0.3, 0.05, 1.0), one("sp4", "sparkle", T["spag"], 0.05, 1.2), one("ru3", "rumble", T["s16"], 0.05, 2.5), one("uf", "ufo", T["niemand"], 0.04, 1.5),
  one("sp5", "sparkle", T["hoff"], 0.05, 1.2),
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
