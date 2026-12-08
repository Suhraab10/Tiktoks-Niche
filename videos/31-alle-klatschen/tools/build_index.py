# Video 31: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SCN = [T["kurz"] - 0.1, T["handy"] - 0.1, T["x1"], T["cd"], T["spr"] - 0.05, T["spr"] + 1.35, T["schall"], T["schallw"] - 0.1, T["welle"], T["ende_p"] - 0.4, T["donner"], T["tauben"], T["hunde"] - 0.15, T["all"], T["nichts"] - 0.3, T["stille"], T["totale"] - 0.15, T["wer"], T["d1"], T["s10"], T["s11"]]
CUTS = [c for c in SCN if c not in (T["spr"] - 0.05,)]
ZR = [(T["s1"] + 0.05, T["handy"] - 0.1), (T["s10"] + 0.05, T["s11"] - 0.05)]
K = T["spr"]; CLE = T["hoeren"] + 0.05
SFX = loop("tr", "traffic", T["s1"], K, 0.06, "0.6", "0.3") + loop("ap", "applause", K + 0.15, CLE + 0.3, 0.12, "0.1", "0.3") + loop("sp", "space", T["all"], T["stille"], 0.06, "0.4", "0.3") + loop("tr3", "traffic", T["s10"], T["ende"], 0.05, "0.6", "0.8") + [
  one("hk0", "clap", 0.25, 0.3, 1.2), one("hk1", "whoosh", 1.15, 0.1, 0.6), one("hk2", "flutter", 1.3, 0.25, 1.2), one("hk3", "whoosh", 2.35, 0.1, 0.6), one("hk4", "slowclap", 2.45, 0.25, 1.2),
  *[one(f"zr{k}", "lapse", a, 0.14, min(3.0, b - a)) for k, (a, b) in enumerate(ZR)], *[one(f"tk{k}{j}", "tick", a + 0.05 + j * 0.16, 0.06, 0.12) for k, (a, b) in enumerate(ZR) for j in range(int((b - a - 0.1) / 0.16))],
  one("ph", "notif", T["handy"] - 0.1, 0.06, 0.8), one("c3", "beep", T["drei"] - 0.05, 0.1, 0.4), one("c2", "beep", T["zwei"] - 0.05, 0.1, 0.4), one("c1", "beep", T["eins"] - 0.05, 0.12, 0.4), one("rs", "riser", T["drei"] - 0.1, 0.06, 2.4),
  one("k1", "clap", K - 0.03, 0.35, 1.5), one("k2", "impact", K, 0.08, 1.0),
  one("rc", "rollclap", T["berlinw"] - 0.2, 0.22, 3.8), one("rb", "rumble", T["gewitter"] - 0.2, 0.08, 1.5),
  one("fl", "flutter", T["tauben"] + 0.25, 0.3, 3.0), one("bk", "bark", T["hunde"] - 0.05, 0.12, 1.6),
  one("gc", "slowclap", T["wer"] - 0.1, 0.25, 4.0), one("gc2", "slowclap", T["wer"] + 3.6, 0.2, 1.0),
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
