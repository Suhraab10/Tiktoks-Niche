# Video 32: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SCN = [1.45, T["s1"], T["s2"], T["s4"], T["s5"], T["s6"], T["preise"], T["stunde"] - 0.3, T["s8"], T["s9"], T["rennen"] - 0.15, T["s10"], T["heizen"] - 0.15, T["s11"], T["kass"], T["s12"], T["s13"], T["s14"], T["stange"] - 0.1, T["s15"]]
CUTS = SCN
ZR = [(T["s6"] + 0.2, T["s7"] - 0.05)]
SFX = loop("rt", "roomtone", T["s1"], T["s4"], 0.05, "0.4", "0.3") + loop("st", "street", T["s4"], T["s6"], 0.06, "0.3", "0.3") + loop("cr", "crowd", T["draussen"], T["s5"] + 0.5, 0.05, "0.6", "0.5") + loop("cf", "cafe", T["s6"], T["s8"], 0.04, "0.3", "0.3") \
  + loop("st2", "street", T["s8"], T["heizen"] - 0.15, 0.05, "0.3", "0.2") + loop("fi", "fire", T["heizen"] - 0.15, T["s11"], 0.08, "0.2", "0.3") + loop("cf2", "cafe", T["s11"], T["s12"], 0.04, "0.2", "0.3") + loop("st3", "street", T["s12"], T["s15"], 0.05, "0.3", "0.3") + loop("na", "nature", T["s15"], T["ende"], 0.06, "0.4", "0.8") + [
  one("hk1", "steps", 0.0, 0.06, 1.4), one("hk2", "register", 1.5, 0.08, 1.0), one("hk3", "buzz", 1.9, 0.06, 0.5), one("hk4", "whoosh2", T["s1"] - 0.15, 0.08, 1.0),
  *[one(f"zr{k}", "lapse", a, 0.1, min(3.0, b - a)) for k, (a, b) in enumerate(ZR)], *[one(f"tk{k}{j}", "tick", a + 0.05 + j * 0.2, 0.05, 0.12) for k, (a, b) in enumerate(ZR) for j in range(int((b - a - 0.1) / 0.2))],
  one("vb", "buzz", T["vibr"], 0.08, 1.2), one("nt", "notif", T["ueber"], 0.07, 0.8), one("cn", "coins", T["fuenf"], 0.07, 1.5), one("pp", "pop", T["reich"] - 0.1, 0.07, 0.6), one("ch", "cheer", T["draussen"] + 0.1, 0.06, 3.0), one("ch2", "cheer", T["jeder"], 0.05, 3.0),
  one("pa", "paper", T["geld5"] - 0.3, 0.06, 2.0), one("dg", "ding", T["brot5"] + 0.2, 0.05, 0.8), one("hy", "stamp", T["hyper"], 0.06, 0.8),
  one("pa2", "paper", T["loehne"], 0.06, 1.2), one("pa3", "paper", T["zweimal"] + 0.3, 0.06, 1.2), one("rn", "run", T["rennen"] - 0.1, 0.06, 2.4), one("pa4", "paper", T["heizen"], 0.05, 1.0),
  one("rg", "register", T["kasse"], 0.06, 1.0), one("bz", "buzz", T["nehmen"], 0.06, 0.5), one("pp2", "pop", T["eier"], 0.06, 0.6), one("ch3", "coins", T["brot14"], 0.05, 1.0), one("dg2", "ding", T["stange"], 0.05, 0.8), one("pp3", "pop", T["rentner"], 0.06, 0.6),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.05, 0.6) for k, c in enumerate(CUTS)]]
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
