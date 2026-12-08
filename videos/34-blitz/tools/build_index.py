# Video 34: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SCN = [1.15, T["s1"], T["tor"] - 0.05, T["s2"], T["x1"], T["s3"], T["s4"], T["s5"], T["s6"], T["s7"], T["s8"], T["s9"], T["s10"], T["s11"], T["s12"], T["s13"], T["s14"], T["x2"], T["s16"]]
CUTS = [c for c in SCN if c not in (T["s5"], T["s6"], T["s8"], T["s9"])]
SFX = loop("cr", "crowd", T["s1"], T["s2"] + 1.0, 0.07, "0.3", "1.0") + loop("wd", "wind", T["s2"], T["s4"], 0.06, "1.0", "0.5") + loop("rn", "rain", T["dunkel"], T["s6"], 0.07, "1.0", "0.2") \
  + loop("sm", "storm", T["s6"], T["s10"], 0.05, "0.4", "0.3") + loop("rn2", "rain", T["s11"], T["s13"], 0.05, "0.3", "0.5") + loop("rn3", "rain", T["s14"], T["x2"], 0.06, "0.3", "0.4") + loop("cr2", "crowd", T["s16"], T["ende"], 0.05, "0.4", "0.8") + [
  one("hk1", "thunder", 0.36, 0.09, 2.5), one("hk2", "spark", 0.4, 0.06, 0.7), one("hk3", "sparkle", 1.2, 0.05, 0.9),
  one("wh", "whistle", T["s1"] + 0.1, 0.05, 1.0), one("ki", "kick", T["s1"] + 1.4, 0.06, 0.5), one("pp", "pop", T["letzte"], 0.05, 0.5),
  one("th1", "thunder", T["donner"] - 0.05, 0.1, 3.0), one("pp2", "pop", T["hoechst"] - 0.3, 0.05, 0.5),
  one("wh2", "whistle", T["elf"], 0.05, 0.8), one("ki2", "kick", T["springst"] - 0.05, 0.07, 0.5), one("wo", "whoosh", T["springst"], 0.06, 0.8),
  one("th2", "thunder", T["trifft"] - 0.03, 0.12, 3.0), one("im", "impact", T["trifft"], 0.08, 1.2), one("sp", "spark", T["trifft"], 0.07, 1.0), one("sl", "slowmo", T["s6"], 0.06, 2.0),
  one("sp2", "spark", T["ampere"], 0.05, 0.6), one("pp3", "pop", T["steck"] - 0.2, 0.05, 0.5), one("sp3", "spark", T["haut"], 0.05, 1.0), one("pp4", "pop", T["retten"] - 0.2, 0.05, 0.5),
  one("stm", "steam", T["wasser"] - 0.2, 0.07, 2.5), one("pp5", "pop", T["trikot"], 0.05, 0.4), one("wo2", "whoosh", T["schuhe"], 0.05, 0.8),
  one("fl", "flatline", T["herz"] - 0.2, 0.06, min(2.0, T["s11"] - T["herz"] + 0.2)), one("pp6", "pop", T["anfassen"] - 0.2, 0.05, 0.5),
  one("hb", "heartbeat", T["schlag"] - 0.05, 0.08, T["s13"] - T["schlag"]), one("bp", "beep", T["schlag"], 0.04, 0.4), one("bp2", "beep", T["noch"], 0.04, 0.4),
  one("sk", "sparkle", T["arm"], 0.05, 1.2), one("pp7", "pop", T["farn"], 0.05, 0.5),
  one("th3", "thunder", T["donnert"] - 0.05, 0.1, 2.5), one("wh3", "whistle", T["platz"] - 0.2, 0.05, 0.8), one("ch", "cheer", T["x2"], 0.05, 1.8),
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
