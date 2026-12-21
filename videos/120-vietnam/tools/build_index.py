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
SFX = loop("jg", "jungle", T["s0"], T["s10"], 0.03, "0.3", "0.5") + loop("jg2", "jungle", T["s15"], T["ende"], 0.025, "0.5", "0.8") + loop("md", "musicdark", T["s3"], T["ende"], 0.013, "0.5", "0.8") + loop("dp", "drip", T["s13"], T["s15"], 0.02, "0.2", "0.3") + [
  one("he", "heli", T["s0"], 0.02, 6.0), one("bi", "birds", T["s1"], 0.02, 3.0), one("hu", "huh", T["unter"], 0.03, 0.8), one("sw", "swell", T["s3"] + 0.2, 0.03, 1.5),
  one("cr", "crack", T["boden"], 0.05, 0.6), one("cb", "crumble", T["boden"] + 0.1, 0.04, 1.2), one("fl", "flies", T["s5"], 0.03, 3.5), one("ri", "riser", T["gleich"], 0.04, 1.2),
  one("hb", "heartbeat", T["s7"], 0.03, 3.0), one("bm", "boom", T["boom"], 0.06, 2.5), one("cn", "crunch", T["stuerzt"] + 0.3, 0.05, 0.8), one("gr", "groan", T["stiefel"], 0.04, 1.2), one("pu", "punch", T["kugel"] + 0.71, 0.06, 0.6), one("gr2", "groan", T["kugel"] + 1.0, 0.04, 1.2), one("ga", "gasp", T["feuert"] + 0.1, 0.05, 0.8), one("gr3", "groan", T["fuss9"] + 0.3, 0.04, 1.2), one("sm", "slowmo", T["boom"] - 0.6, 0.03, 0.8), one("ck", "click", T["beruehrt"] + 0.1, 0.05, 0.4), one("lv", "lever", T["beruehrt"] + 0.35, 0.04, 0.6),
  one("br", "branch", T["kugel"] - 0.2, 0.04, 0.8), one("sg", "swing", T["kugel"] + 0.2, 0.05, 1.0), one("wh", "whoosh2", T["kugel"] + 0.6, 0.04, 0.8),
  one("ck2", "click", T["drauftritt"], 0.05, 0.4), one("sp", "spark", T["feuert"], 0.05, 0.6), one("rm", "rumble", T["erde"], 0.03, 2.0), one("pp", "pop", T["km"], 0.05, 0.5), one("pp2", "pop", T["ebenen"], 0.05, 0.5),
  one("fi", "fire", T["kuechen"], 0.03, 2.5), one("cre", "creak", T["falltueren"], 0.04, 1.0), one("dc", "doorclose", T["falltueren"] + 0.5, 0.04, 0.6), one("bt", "breath", T["s13"], 0.03, 3.0),
  one("spd", "spider", T["skorpione"], 0.04, 1.5), one("bl", "bell", T["zehnte"], 0.03, 2.0), one("bi2", "birds", T["s17"], 0.03, 3.0),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.035, 0.6) for k, c in enumerate(CUTS)]]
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
