# Video 39: index.html – keine Stimme, nur Atmo (Triebwerke, Wind, Kabine, Aufprall, Rettung) + Bass-Hits auf Schlüsselmomenten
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
CUTS = [T[k] for k in ("s1","s2","s3","s4","s5","s6","s7","s8","s9","s10","s11","s12","s13","s14","s15","s16")]
PUNCH = [T["hit"], T["s4"] + 0.3, T["bruecke"], T["touch"], T["s12"] + 0.3]
SFX = [
  *loop("ci", "city", 0.0, T["s3"], 0.25, "0.3", "1.0"), one("to", "takeoff", 0.3, 0.6, 8.0), *loop("wi", "wind", T["s2"], T["hit"] + 0.5, 0.3, "1.0", "0.4"),
  one("pl", "plane", T["s2"] + 0.2, 0.35, 4.0), one("bs", "birdstrike", T["hit"] - 0.05, 0.8, 2.5), one("al", "alarm", T["hit"] + 0.6, 0.22, 4.0), one("sd", "spooldown", T["s4"] + 0.1, 0.55, 3.0),
  *loop("gl", "glide", T["s4"] + 1.5, T["s8"] + 0.2, 0.55, "1.2", "0.3"), *loop("cb", "cabin", T["s8"] - 0.05, T["s9"] + 0.2, 0.6, "0.15", "0.3"), one("al2", "alarm", T["s8"] + 0.2, 0.15, 4.0),
  *loop("g2", "glide", T["s9"] - 0.1, T["touch"], 0.6, "0.2", "0.1"), one("ri", "riser", T["touch"] - 1.7, 0.3, 1.7), one("wo", "whoosh", T["bruecke"] - 0.35, 0.6, 1.0),
  one("im", "impact", T["touch"] - 0.05, 0.9, 3.5), one("sp", "splash", T["touch"] + 0.3, 0.5, 2.0), one("cr", "creak", T["s11"] + 0.3, 0.45, 3.0),
  *loop("wa", "water", T["touch"] + 1.5, T["ende"], 0.3, "1.0", "1.5"), *loop("wl", "walla", T["s11"] - 0.5, T["ende"], 0.3, "2.0", "2.0"),
  one("sl", "slides", T["s12"] + 0.25, 0.6, 2.0), one("sl2", "slides", T["s12"] + 1.0, 0.45, 2.0),
  *loop("re", "rescue", T["s13"] + 0.5, T["ende"], 0.45, "2.0", "2.0"), one("si", "sirens", T["s11"] + 0.5, 0.35, 5.0), one("he", "heli", T["s15"], 0.25, 6.0),
  one("gu", "gull", T["s16"] + 0.5, 0.25, 1.2), one("sw", "swell", T["s15"] + 0.5, 0.3, 4.0),
  *[one(f"hb{k}", "bass", p - 0.02, 0.5, 1.2) for k, p in enumerate(PUNCH)], *[one(f"hi{k}", "hit", p - 0.02, 0.25, 0.6) for k, p in enumerate(PUNCH)],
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
