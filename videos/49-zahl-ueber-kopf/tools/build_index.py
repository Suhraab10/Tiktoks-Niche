# Video 49: index.html (Film, Hook, Info, Untertitel, Stimme, SFX, keine Musik)
# SFX extrem leise (Vorgabe des Creators): Lautstärken 0,05–0,14, mix_audio.py hält 24 dB Abstand zur Stimme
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
SFX = loop("st", "street", 0, T["morgen"], 0.07, "0.3", "0.5") + loop("bi", "birds", 0, T["morgen"], 0.05, "0.3", "0.5") + [
  ("wo", "whoosh", 0.2, 1.5, 0.12, ""), ("wo2", "whoosh", T["wie"], 1.5, 0.12, ""),
  ("p1", "pop", T["baecker"] + 0.6, 0.6, 0.14, ""), ("p2", "pop", T["lehrerin"] + 0.6, 0.6, 0.14, ""), ("p3", "pop", T["nachbar"] + 0.8, 0.6, 0.14, ""),
  ("sp", "sparkle", T["null"], 2.0, 0.12, ""), ("ap", "applause", T["beneid"], 3.0, 0.08, 'data-fade-out="0.8"'),
  ("dg", "ding", T["mE"] + 0.4, 2.5, 0.16, ""), ("sh", "shock", T["eins"], 1.5, 0.14, ""), ("ab", "whoosh", T["abo"], 1.5, 0.12, ""), ("ab2", "pop", T["abo"] + 1.45, 0.6, 0.14, ""), ("wh", "whoosh", T["warb"], 1.5, 0.12, ""), ("wh2", "whoosh", T["bfreund"], 1.5, 0.1, ""), ("wh3", "whoosh", T["nachb2"], 1.5, 0.1, ""),
  ("dr", "drone", T["spiegel"], T["dann"] - T["spiegel"], 0.07, 'data-fade-in="1.0" data-fade-out="1.0"'), ("ht", "heart", T["springt"], T["dann"] - T["springt"], 0.08, ""),
  ("gl", "glitch", T["genau"], 1.0, 0.1, ""), ("ti", "tinnitus", T["binich"], 2.5, 0.05, ""), ("dg2", "ding", T["frage"], 2.5, 0.1, ""),
  ("q1", "pop", T["zwei"] + 0.2, 0.6, 0.14, ""), ("q2", "pop", T["fuenf"] + 0.2, 0.6, 0.14, ""), ("q3", "pop", T["zwanzig"] + 0.2, 0.6, 0.16, ""), ("q4", "shock", T["zwanzig"] + 0.2, 1.5, 0.1, ""),
  ("vs", "shock", T["versteh"], 1.5, 0.12, ""), ("sp2", "sparkle", T["dich"], 2.0, 0.1, ""),
  ("d1", "whoosh", T["dann"], 1.5, 0.12, ""), ("d2", "whoosh", T["dann"] + (T["nach47"] - T["dann"]) / 3, 1.5, 0.12, ""), ("d3", "whoosh", T["dann"] + 2 * (T["nach47"] - T["dann"]) / 3, 1.5, 0.12, ""), ("n47", "pop", T["nach47"], 0.6, 0.14, "")] + loop("st2", "street", T["dann"], E, 0.06, "0.5", "0.8")
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
  f'      <audio id="voice" class="clip" src="assets/voice/voice.wav" data-start="0" data-duration="{min(VD, E):.2f}" data-track-index="6" data-volume="1"></audio>']
for n, (i, f, s, d, v, x) in enumerate(SFX):
    d = min(d, dur(f"assets/sfx/{f}.mp3"))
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
