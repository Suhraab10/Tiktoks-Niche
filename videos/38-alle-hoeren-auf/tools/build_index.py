# Video 38: index.html – keine Stimme, nur Atmo (Menschenmengen, Verkehr, Hafen, Halle) + Bass-Hits auf Schlüsselmomenten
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
CUTS = [T[k] for k in ("s1","s2","s3","s4","s5","s6","s7","s8","s9","s10","s11","s12","s13","s14","z1","z2","z3","stempel","s16")]
PUNCH = [T["halt"], T["frier"], T["s5"] + 1.0, T["s6"] + 0.6, T["s8"] + 0.9, T["glocke"], T["welle"], T["z1"], T["z2"], T["z3"], T["stempel"]]
SFX = [
  *loop("wa", "walla", 0.0, T["s3"] + 0.4, 0.55, "0.3", "0.5"), *loop("ci", "city", 0.0, T["s5"] + 0.3, 0.30, "0.3", "0.6"),
  one("br", "brake", T["halt"] - 1.5, 0.35, 3.5),
  *loop("ha", "harbor", T["s4"] - 0.2, T["s5"] + 0.3, 0.5, "0.3", "0.4"), one("cr", "crane", T["frier"] - 0.6, 0.5, 2.8),
  *loop("te", "terminal", T["s5"] - 0.2, T["s6"] + 0.3, 0.6, "0.3", "0.4"), one("fl", "flap", T["s5"] + 0.45, 0.45, 2.4),
  *loop("wb", "walla", T["s6"] - 0.2, T["s10"] - 0.1, 0.5, "0.3", "1.6"), *loop("st", "traffic", T["s6"] - 0.2, T["s10"] - 0.1, 0.18, "0.3", "1.6"),
  one("bg1", "bags", T["s6"] + 0.2, 0.45, 2.0), one("bg2", "bags", T["s6"] + 1.3, 0.4, 2.0), one("re", "register", T["s7"] + 0.6, 0.3, 1.5), one("at", "atm", T["s8"] + 0.85, 0.4, 2.0),
  one("sw", "swell", T["s9"] + 0.5, 0.25, 3.0),
  *loop("qu", "quiet", T["s10"] - 0.05, T["s11"] + 0.2, 0.7, "0.15", "0.4"), one("sd", "spooldown", T["s11"] + 0.1, 0.35, 3.0),
  *loop("wi", "wind", T["s11"], T["s12"] + 0.2, 0.35, "0.3", "0.4"), *loop("q2", "quiet", T["s12"] - 0.1, T["s13"] + 0.1, 0.6, "0.3", "0.3"),
  *loop("ni", "night", T["s13"] - 0.1, T["welle"] + 1.5, 0.6, "0.2", "1.2"), one("tk", "tick", T["s13"] + 0.2, 0.4, 3.0), one("bl", "bell", T["glocke"], 0.6, 4.5),
  one("ri", "riser", T["welle"] - 1.6, 0.25, 1.7), one("su", "surge", T["welle"], 0.5, 4.0), one("lo", "lighton", T["welle"] + 0.8, 0.3, 2.0),
  *loop("wc", "walla", T["welle"] + 1.0, E, 0.5, "2.5", "2.5"), *loop("cc", "city", T["welle"] + 1.5, E, 0.3, "2.0", "2.5"),
  one("cr2", "crane", T["z2"], 0.35, 1.5), one("pl", "plane", T["z3"] - 0.3, 0.5, 3.0), one("pu", "punch", T["stempel"], 0.7, 1.0), one("sp", "stamp", T["stempel"] + 0.05, 0.4, 0.5),
  *[one(f"hb{k}", "bass", p - 0.02, 0.5, 1.2) for k, p in enumerate(PUNCH)], *[one(f"hi{k}", "hit", p - 0.02, 0.25, 0.6) for k, p in enumerate(PUNCH)],
  *[one(f"w{k}", "whoosh", c - 0.18, 0.3, 0.6) for k, c in enumerate(CUTS)]]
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
