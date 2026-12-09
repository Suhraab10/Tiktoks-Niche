# Video 40: index.html – keine Stimme, nur Atmo (Cockpit, Gewitter, Warnungen, Aufprall, Tiefsee, Morgen) + Bass-Hits auf Schlüsselmomenten
import json, subprocess, os
T = json.load(open("tools/_timing.json"))["T"]
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
E = T["ende"]
def loop(i, f, s, e, v, fi="0.4", fo="0.6"):
    L = dur(f"assets/sfx/{f}.mp3") - 0.3; out = []; k = 0; x = s
    while x < e - 0.1:
        d = min(L, e - x); out.append((f"{i}{k}", f, x, d, v, f'data-fade-in="{fi if k == 0 else "0.25"}" data-fade-out="{fo if x + d >= e - 0.01 else "0.25"}"'))
        if x + d >= e - 0.01: break
        x += d - 0.25; k += 1
    return out
one = lambda i, f, s, v, d=3.0: (i, f, s, d, v, "")
CUTS = [T[k] for k in ("s1","s2","s3","s4","s5","s6","s7","s8","s9","s10","s11","s12","s14","s15","s15b")]
PUNCH = [T["apoff"], T["stall"], T["capt"]]
FLT = [1.0, 2.3, 37.1, 40.6, 47.75]
SFX = [
  # Flash-forward
  *loop("fw0", "fallwind", 0.0, T["s1"], 0.55, "0.05", "0.2"), *loop("rn0", "rain", 0.0, T["s1"], 0.3, "0.05", "0.2"), one("st0", "stall", 0.2, 0.45, 3.3),
  # Reiseflug / Cockpit
  *loop("ck", "cockpit", T["s1"] - 0.1, T["impact"], 0.38, "0.3", "0.05"), *loop("sm", "storm", T["s1"], T["impact"], 0.18, "1.0", "0.05"),
  one("ao", "apoff", T["apoff"], 0.7, 2.5), *loop("mw", "master", T["apoff"] + 0.4, T["apoff"] + 2.6, 0.32, "0.05", "0.3"),
  # Stall
  *loop("stl", "stall", T["stall"], T["s9"] - 0.4, 0.6, "0.02", "0.4"), one("st2", "stall", T["s11"] + 0.4, 0.5, 3.5),
  *loop("bf", "buffet", T["stall"], T["impact"], 0.55, "0.3", "0.05"), *loop("fw", "fallwind", T["s8"], T["impact"], 0.5, "1.5", "0.05"),
  *loop("rn", "rain", T["s9"], T["impact"], 0.35, "0.8", "0.05"), *loop("hb", "heartbeat", T["s9"] + 0.5, T["impact"], 0.4, "1.5", "0.05"),
  one("pu", "pullup", T["pullup"], 0.65, 3.0), one("gp", "gpws", T["pullup"] + 1.4, 0.3, 1.5), one("ri", "riser", T["impact"] - 1.7, 0.35, 1.7),
  one("cr", "crash", T["impact"] - 0.03, 1.0, 4.0), one("bi", "bass", T["impact"] - 0.02, 0.7, 1.2),
  # danach
  *loop("uw", "underwater", T["s14"] - 0.2, T["s15"] + 0.2, 0.55, "0.8", "0.5"), one("sw", "swell", T["s14"], 0.25, 4.0),
  *loop("dw", "dawn", T["s15"], T["ende"], 0.45, "1.0", "2.0"), *loop("oc", "ocean", T["s15"], T["ende"], 0.25, "1.5", "2.0"), one("wi", "wind", T["s15b"], 0.25, 6.0),
  *[one(f"th{k}", "thunder", p - 0.05, 0.55, 4.0) for k, p in enumerate(FLT)],
  *[one(f"pb{k}", "bass", p - 0.02, 0.5, 1.2) for k, p in enumerate(PUNCH)], *[one(f"ph{k}", "hit", p - 0.02, 0.25, 0.6) for k, p in enumerate(PUNCH)],
  *[one(f"w{k}", "whoosh", c - 0.18, 0.28, 0.6) for k, c in enumerate(CUTS)]]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hud", "hud", 0, E, 1, 5), comp("info", "info", 0, E, 2, 6)]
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
