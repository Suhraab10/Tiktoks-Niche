# Video 130: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
CAS = [(T["s0"], T["s5"]), (T["s8"], T["s9"]), (T["s10"], T["s11"]), (T["s12"], T["ende"])]
SFX = loop("md", "musicdark", T["s0"], T["ende"], 0.03, "0.3", "1.0") + [x for n, (a, b) in enumerate(CAS) for x in loop(f"ca{n}", "casino_amb", a, b, 0.035, "0.3", "0.3")] + loop("pg", "pigeons", T["s9"], T["s10"], 0.04, "0.3", "0.3") + loop("ms", "musicsad", T["s15"], T["s16"], 0.04, "0.3", "0.5") + [
  one("lv", "lever", 0.2, 0.05, 1.0), one("sp", "slot", 0.55, 0.04, 1.5), one("hb", "heartbeat", T["s1"], 0.04, 1.2), one("d3", "ding", T["stopp3"] + 0.05, 0.05, 0.8), one("bo", "boom", T["kirsche"], 0.04, 1.2),
  one("rs", "riser", T["s3"], 0.035, 1.5), one("ch", "chime", T["dopamin"], 0.04, 1.2), one("sw", "swell", T["davor"], 0.035, 1.5),
  one("lv2", "lever", T["s8"] + 0.1, 0.05, 1.0), one("sp2", "slot", T["s8"] + 0.45, 0.04, 1.5), one("pk", "tick", T["manchmal"], 0.05, 0.6),
  one("sp3", "slot", T["s10"] + 0.2, 0.04, 1.2), one("dk", "ding", T["kirsche10"] + 0.05, 0.05, 0.8), one("po", "pop", T["nochmal"], 0.05, 0.6),
  one("sp4", "slot", T["s12"] + 0.3, 0.04, 1.2), one("wi", "win", T["fuenfzig"], 0.04, 1.5), one("cr", "cheer", T["feiert"] - 0.2, 0.035, 1.5), one("co", "coins", T["feiert"] + 1.4, 0.04, 1.5),
  one("co2", "coin1", T["s14"] + 0.5, 0.05, 0.8), one("cl", "coins", T["gewinnt14"], 0.04, 1.2), one("th", "thud", T["weg"], 0.05, 0.8),
  one("lv3", "lever", PULL5 := T["s17"] + 1.25, 0.05, 1.0), one("sp5", "slot", T["s17"] + 1.6, 0.04, 1.5),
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
