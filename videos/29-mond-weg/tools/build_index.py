# Video 29: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
CUTS = [T["fturm"] - 0.1, T["pl"] - 0.15, T["weg"] + 0.35, T["x1"], T["dunkel"], T["dafuer"] - 0.1, T["flut"], T["meer"] + 0.3, T["klein"], T["nordsee"] - 0.1, T["tiere"], T["nacht"] - 0.3, T["verpassen"] - 0.5, T["finster"], T["denn"] - 0.1, T["achse"], T["mio"] - 0.1, T["jahres"], T["wer"], T["frag"] - 0.1, T["s10"], T["s11"]]
ZR = [(T["s1"] + 0.05, T["fturm"] - 0.1), (T["meer"] + 0.3, T["klein"] - 0.05), (T["nordsee"] - 0.1, T["tiere"] - 0.05), (T["mio"] - 0.1, T["jahres"] - 0.05)]
POP = T["pl"] + 0.12
SFX = loop("tr", "traffic", T["s1"], T["pl"], 0.06, "0.6", "0.3") + loop("ni", "wind", T["weg"], T["flut"], 0.04, "0.6", "0.6") + loop("oc", "ocean", T["meer"] + 0.3, T["klein"], 0.08, "0.3", "0.3") + loop("oc2", "ocean", T["nordsee"] - 0.1, T["tiere"], 0.08, "0.3", "0.3") + loop("uw", "underwater", T["tiere"], T["finster"], 0.1, "0.3", "0.3") + loop("sp", "space", T["flut"], T["meer"] + 0.3, 0.06, "0.4", "0.3") + loop("sp2", "space", T["achse"], T["wer"], 0.06, "0.4", "0.4") + loop("tr2", "traffic", T["finster"], T["achse"], 0.05, "0.3", "0.3") + loop("ni2", "wind", T["wer"], T["ende"], 0.04, "0.4", "0.8") + [
  one("hk0", "pop", 0.3, 0.2, 0.5), one("hk1", "whoosh", 0.72, 0.1, 0.6), one("hk2", "sparkle", 0.8, 0.08, 1.2), one("hk3", "whoosh", 1.48, 0.1, 0.6), one("hk4", "boom", T["s1"] - 0.05, 0.12, 1.5),
  one("pl1", "pop", POP - 0.03, 0.3, 0.5), one("pl2", "vanish", POP, 0.14, 1.8), one("pl3", "slowmo", POP + 0.4, 0.08, 1.2),
  *[one(f"zr{k}", "lapse", a, 0.14, min(3.0, b - a)) for k, (a, b) in enumerate(ZR)], *[one(f"tk{k}{j}", "tick", a + 0.05 + j * 0.16, 0.06, 0.12) for k, (a, b) in enumerate(ZR) for j in range(int((b - a - 0.1) / 0.16))],
  one("st", "sparkle", T["dafuer"], 0.08, 1.5), one("gl", "gull", T["klein"] - 1.2, 0.06, 1.0), one("gl2", "gull", T["nordsee"] + 0.4, 0.06, 1.0), one("rm", "riser", T["meer"] - 1.2, 0.07, 1.5),
  one("eg", "sparkle", T["nacht"] - 0.25, 0.1, 1.8), one("ch", "beep", T["verpassen"] - 0.45, 0.05, 0.4),
  one("ax", "rumble", T["mio"] - 0.1, 0.1, 2.0), one("ice", "wind", T["eis"] - 0.5, 0.1, 1.5), one("hot", "fire", T["hitze"] - 0.5, 0.06, 1.2),
  one("lamp", "chime", T["frag"] - 0.1, 0.07, 1.2), one("pp", "paper", T["s10"] + 0.1, 0.1, 1.2), one("pp2", "paper", T["zeitung"] - 0.1, 0.08, 1.0),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.07, 0.6) for k, c in enumerate(CUTS)]]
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
