# Video 16: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("wi", "wind", T["weg"] + 0.5, T["s11"] + 0.3, 0.09, "0.8", "0.6") + loop("ra", "rain", T["s11"], T["s16"], 0.12, "0.6", "0.8") + [
  one("bz", "buzz", 0.72, 0.16, 2.5), one("al", "alert", 0.75, 0.12, 2.5), one("al2", "alert", T["s1"], 0.14, 2.0), one("si", "siren", T["s2"] + 0.5, 0.08, 4.5),
  one("tk", "tick", T["s3"], 0.1, 3.0), one("dr", "door", T["s5"] + 0.05, 0.2, 1.2), one("cu", "curtain", T["vorh"], 0.18, 1.0), one("po", "pop", T["resp"], 0.12, 0.5),
  one("tk2", "tick", T["s6"], 0.14, 2.8), one("va", "vanish", T["weg"] - 0.1, 0.22, 2.0), one("th0", "thud", T["s7"] + 1.0, 0.12, 2.0),
  one("pd", "powerdown", T["licht"], 0.16, 3.0), one("wa", "water", T["s9"] + 0.2, 0.16, 3.2), one("ba", "bark", T["s10"] + 0.1, 0.14, 2.0), one("gr", "growl", T["kleinen"], 0.16, 2.0), one("wh", "whimper", T["kleinen"] + 0.6, 0.16, 1.5),
  one("bo", "boar", T["wild"] - 0.2, 0.16, 3.0), one("cr", "creak", T["s14"] + 0.2, 0.14, 2.0), one("co", "collapse", T["s14"] + 1.5, 0.2, 2.2), one("to", "tower", T["s15"] + 0.6, 0.18, 3.5),
  one("de", "desert", T["s16"], 0.12, 4.6), one("uf", "ufo", T["s17"], 0.14, 3.3), one("th1", "thunder", T["s12"] + 0.15, 0.2, 3.5), one("th2", "thunder", T["s15"] + 0.6, 0.2, 3.5), one("tp", "tap", 0.0, 0.1, 1.2),
  *[one(f"w{k}", "whoosh", T[k] - 0.1, 0.08, 1.0) for k in ["s8", "s9", "s10", "s11", "s12", "s13", "s14", "s15", "s16", "s17"]]]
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
