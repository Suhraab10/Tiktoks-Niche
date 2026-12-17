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
CUTS = SCN
SFX = loop("rt", "roomtone", 0, T["ende"], 0.03, "0.1", "0.5") + loop("wa", "water", T["s8"], T["s12"], 0.03, "0.3", "0.4") + loop("uw", "underwater", T["s4"], T["s6"], 0.03, "0.3", "0.3") + [
  one("im", "implode", T["verschw"], 0.05, 1.0), one("gs", "gasp", T["verschw"] + 0.2, 0.04, 1.0), one("pd", "powerdown", T["nichts"], 0.04, 1.2), one("pd2", "powerdown", T["dunkel"], 0.04, 1.2),
  one("pp", "pop", T["jagen"], 0.05, 0.5), one("pp2", "pop", T["verstecken"], 0.05, 0.5), one("pp3", "pop", T["weg3"], 0.05, 0.5), one("sp", "sparkle", T["eier"], 0.05, 1.2), one("st", "stamp", T["termin"], 0.05, 0.6),
  one("rb", "rumble", T["gefaehrlich6"], 0.04, 1.5), one("sw", "swell", T["zieht"] - 0.3, 0.04, 1.5), one("ch", "chime", T["zweimal"], 0.04, 1.0), one("pd3", "powerdown", T["schwaecher"], 0.04, 1.2), one("st2", "stamp", T["drittel"], 0.05, 0.6),
  one("pp4", "pop", T["krebse"], 0.05, 0.5), one("pp5", "pop", T["muscheln"], 0.05, 0.5), one("pp6", "pop", T["watt"], 0.05, 0.5), one("im2", "implode", T["finsternis"], 0.04, 1.0), one("ch2", "chime", T["stabil"], 0.04, 1.0),
  one("rb2", "rumble", T["kippen"], 0.05, 1.5), one("fi", "fire", T["hitze"], 0.04, 1.2), one("sh", "shiver", T["eiszeit"], 0.04, 1.2), one("ti", "tick", T["millionen"], 0.03, 1.0), one("wo", "whoosh2", T["haut"], 0.04, 0.8), one("ch3", "chime", T["milliarden"], 0.04, 1.0),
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
