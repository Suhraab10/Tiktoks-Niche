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
SCN = [T[f"s{i}"] for i in range(1, 20)]
CUTS = [c for c in SCN if c not in (T["s6"], T["s7"])]
SFX = loop("bi", "birds", 0, T["puff"], 0.04, "0.1", "0.2") + loop("bz", "flies", 0, T["puff"], 0.025, "0.1", "0.2") + loop("rt", "roomtone", T["puff"], T["s14"], 0.035, "0.2", "0.3") + loop("fl", "flies", T["s14"], T["s15"], 0.03, "0.3", "0.3") + loop("rt2", "roomtone", T["s15"], T["zurueck"], 0.035, "0.3", "0.3") + loop("bi2", "birds", T["zurueck"] + 0.3, T["ende"], 0.04, "0.5", "0.8") + [
  one("gs", "gasp", T["muecke"], 0.04, 1.0), one("pu", "punch", T["wuensch"] + 0.5, 0.04, 0.6), one("sp", "sparkle", T["puff"] - 0.3, 0.05, 1.0), one("im", "implode", T["puff"], 0.05, 1.0),
  one("wo", "whoosh2", T["welt"], 0.04, 0.8), one("pp", "pop", T["s2"] + 0.1, 0.05, 0.5), one("pp2", "pop", T["wespen"], 0.05, 0.5), one("pp3", "pop", T["kakerlaken"], 0.05, 0.5),
  one("ch", "chime", T["perfekt"], 0.04, 1.0), one("st", "stamp", T["teil"], 0.05, 0.6), one("sw", "swell", T["niemand"] - 0.3, 0.04, 1.5), one("st2", "stamp", T["dienst"], 0.05, 0.6),
  one("tk", "clock", T["bienen"], 0.03, 1.5), one("pd", "powerdown", T["fruechte"], 0.04, 1.2), one("pp4", "pop", T["aepfel"], 0.05, 0.5), one("ch2", "chime", T["kakao"], 0.04, 1.0),
  one("gs2", "gasp", T["weg"], 0.05, 1.0), one("tk2", "tick", T["still"], 0.03, 1.0), one("pu2", "punch", T["kette"], 0.04, 0.6), one("pu3", "punch", T["kette"] + 0.3, 0.04, 0.6),
  one("bl", "blob", T["s12"] + 0.3, 0.05, 0.6), one("bl2", "blob", T["kot"], 0.05, 0.6), one("bl3", "blob", T["stinkt"], 0.05, 0.6), one("rb", "rumble", T["boden"], 0.03, 1.5),
  one("pd2", "powerdown", T["weg16"], 0.04, 1.2), one("rb2", "rumble", T["zusammen"] - 0.3, 0.05, 1.5), one("im2", "implode", T["zusammen"], 0.04, 1.0), one("ri", "riser", T["zurueck"] - 0.3, 0.04, 1.0),
  one("sp2", "sparkle", T["zurueck"] + 0.3, 0.05, 1.2), one("pp5", "pop", T["sticht"], 0.05, 0.5), one("ch3", "chime", T["bleiben"], 0.04, 1.0),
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
