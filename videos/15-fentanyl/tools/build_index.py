# Video 15: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
SFX = loop("bu", "bus", 0, T["koerper"], 0.1, "0.05", "0.4") + loop("bu2", "bus", T["s11"], E, 0.08, "0.4", "1.0") + [
  one("la", "laugh", 0.1, 0.16, 3.0), one("br0", "breath", 0.0, 0.08, 4.0), one("sc", "scratch", T["s1"] - 0.02, 0.2, 1.0), one("th0", "thud", T["s1"] + 1.0, 0.14, 2.0),
  one("xr", "xray", T["koerper"] - 0.1, 0.12, 2.0), one("hb", "heartbeat", T["koerper"] + 0.4, 0.1, 2.5),
  one("w3", "whoosh", T["s3"] - 0.1, 0.1, 1.0), one("p0", "pop", T["s3"] + 0.1, 0.12, 0.5), one("p1", "pop", T["fuenfzig"], 0.12, 0.5), one("ri", "riser", T["fuenfzig"] + 0.3, 0.08, 2.0), one("th1", "thud", T["mg"], 0.16, 2.0),
  one("w4", "whoosh", T["s4"] - 0.1, 0.1, 1.0), one("w4b", "whoosh", T["s4"] + 1.4, 0.08, 1.0), one("sp", "sparkle", T["dopa"], 0.14, 2.0),
  one("w5", "whoosh", T["s5"] - 0.1, 0.08, 1.0), one("p2", "pop", T["s5"] + 0.05, 0.1, 0.5), one("p3", "pop", T["s5"] + 0.6, 0.1, 0.5), one("p4", "pop", T["s5"] + 1.3, 0.1, 0.5), one("ri2", "riser", T["s5"] + 1.6, 0.1, 1.5), one("th2", "thud", T["s5"] + 2.5, 0.16, 2.0), one("sp2", "sparkle", T["denkt"], 0.1, 2.0),
  one("w6", "whoosh", T["s6"] - 0.1, 0.08, 1.0), one("p5", "pop", T["mehr"], 0.1, 0.5), one("p6", "pop", T["mehr"] + 0.6, 0.1, 0.5), one("p7", "pop", T["noch"], 0.12, 0.5), one("th3", "thud", T["noch"] + 0.5, 0.14, 2.0),
  one("sh", "shiver", T["s7"] + 0.2, 0.14, 4.0), one("gl", "glitch", T["schmerz"], 0.08, 0.6), one("gl2", "glitch", T["panik"], 0.08, 0.6), one("hb2", "heartbeat", T["panik"], 0.12, 1.0),
  one("w8", "whoosh", T["s8"] - 0.1, 0.08, 1.0), one("th4", "thud", T["sucht"], 0.18, 2.0),
  one("xr2", "xray", T["s9"], 0.1, 2.0), one("hb3", "heartbeat", T["atmung"], 0.12, 2.0),
  one("br1", "breath", T["s10"], 0.18, 6.0), one("bp", "beep", T["s10"] + 1.0, 0.08, 4.0),
  one("hb4", "heartbeat", T["s11"], 0.12, 4.0), one("bp2", "beep", T["s12"], 0.12, 1.0), one("fl", "flatline", T["stopp"] + 0.3, 0.16, 3.0),
  one("di", "dial", T["notruf"], 0.12, 2.5), one("spr", "spray", T["naloxon"] + 0.3, 0.16, 1.0), one("w14", "whoosh", T["s14"], 0.08, 1.0),
  one("tb", "trombone", T["j1"] + 0.9, 0.12, 2.5), one("hbk", "heartbreak", T["j2"] + 0.5, 0.16, 1.0),
  *[one(f"st{k}", "stamp", T["j3"] + 0.25 + k * 0.18, 0.1, 0.5) for k in range(9)], one("th5", "thud", T["j3b"], 0.14, 2.0),
  *[one(f"kk{k}", "kick", T["j4"] + 0.4 + k * 0.12, 0.08, 1.0) for k in range(0, 8, 2)]]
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
