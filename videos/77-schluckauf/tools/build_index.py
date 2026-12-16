# Video 77: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("rt", "roomtone", 0, T["kaul0"], 0.04, "0.1", "0.3") + loop("uw", "underwater", T["kaul0"], T["s1"], 0.04, "0.2", "0.2") + loop("rt2", "roomtone", T["s1"], T["s11"], 0.04, "0.2", "0.3") + loop("uw2", "underwater", T["s11"], T["s14"], 0.04, "0.3", "0.3") + loop("rt3", "roomtone", T["s14"], T["ende"], 0.04, "0.3", "0.8") + [
  *[one(f"h{k}", "hick", h, 0.08, 0.5) for k, h in enumerate([0.5, 1.4, 2.3, T["hick1"], T["s2"] + 0.3, T["s2"] + 1.5, T["s2"] + 2.7, T["s3"] + 1.2, T["hick9"], T["s15"] + 0.6, T["s15"] + 1.6, T["s15"] + 2.6, T["s16"] + 0.8, T["s16"] + 1.8, T["s18"] + 1.0, T["wasser18"] + 0.3])],
  one("sp", "splash", T["kaul0"], 0.04, 1.0), one("pp", "pop", T["schnell"], 0.05, 0.5), one("fz", "water", T["cola"], 0.04, 1.0), one("lg", "laugh", T["lachst"], 0.04, 1.2),
  one("th", "think", T["stoppt"], 0.04, 1.0), one("th2", "think", T["reflex"], 0.04, 1.0), one("st", "stamp", T["nutzlos"], 0.05, 0.6), one("ri", "riser", T["millionen"] - 0.3, 0.04, 1.5),
  one("ch", "chime", T["zwerchfell"], 0.04, 1.0), one("pu", "punch", T["zuckt"], 0.05, 0.6), one("wo", "whoosh2", T["ein8"], 0.04, 0.8), one("st2", "stamp", T["klappe"], 0.05, 0.6),
  one("gl", "glitch", T["nerv"], 0.04, 0.8), one("bl", "blob", T["magen"], 0.05, 0.6), one("sp2", "sparkle", T["kaul11"], 0.04, 1.0), one("bu", "blob", T["pumpen"], 0.04, 0.6),
  one("ch2", "chime", T["genau"], 0.04, 1.0), one("pp2", "pop", T["programm"], 0.05, 0.5), one("hb", "heartbeat", T["babys"], 0.04, 1.5), one("tk", "clock", T["s16"] + 0.3, 0.03, 1.5),
  one("ch3", "cheer", T["jahre"], 0.03, 1.2), one("tk2", "tick", T["luft"], 0.04, 1.5), one("dr", "drip", T["wasser17"], 0.05, 1.0), one("ch4", "chime", T["ueber"], 0.04, 1.0),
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
