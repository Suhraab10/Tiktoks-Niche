# Video 134: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
GAMEW = [(T["s10"], T["s12"]), (T["s13"], T["s14"]), (T["s15"], T["s18"])]
CITYW = [(T["s0"], T["s9"]), (T["s12"], T["s13"]), (T["s14"], T["s15"]), (T["s18"], T["ende"])]
SFX = loop("mh", "musichappy", T["s0"], T["ende"], 0.03, "0.3", "1.0") + [x for n, (a, b) in enumerate(CITYW) for x in loop(f"ct{n}", "city", a, b, 0.03, "0.3", "0.3")] + [x for n, (a, b) in enumerate(GAMEW) for x in loop(f"ph{n}", "phonk", a, b, 0.035, "0.2", "0.3")] + loop("st", "storm", T["sturm"] - 0.3, T["s12"], 0.03, "0.3", "0.3") + [
  one("wo", "whoosh", 0.1, 0.04, 1.2), one("sk", "sparkle", T["bronze1"], 0.05, 1.0), one("rs", "riser", T["s2"], 0.035, 1.5), one("sp", "splash", T["eimer"], 0.05, 1.0),
  one("hn", "horn", T["pool"], 0.04, 1.0), one("pl", "plane", T["unreal7"] + 0.4, 0.035, 1.5), one("cw", "crowd", T["rez"], 0.035, 1.5), one("ap", "applause", T["verbeugen"], 0.035, 1.5),
  one("pp", "pop", T["gewinner"], 0.05, 0.6), one("c1", "crate", T["wand"], 0.05, 0.8), one("c2", "chunk", T["fenster"], 0.05, 0.8), one("b1", "bang", T["shotgun"], 0.045, 0.8), one("s1", "score", T["silber"], 0.045, 1.0),
  one("c3", "crate", T["oben"], 0.05, 0.6), one("c4", "knock", T["oben"] + 0.6, 0.05, 0.6), one("c5", "crate", T["oben"] + 1.2, 0.05, 0.6), one("s2", "score", T["gold11"], 0.045, 1.0),
  one("w2", "whoosh3", T["s12"] + 0.4, 0.04, 1.0), one("c6", "crate", T["s13"] + 0.3, 0.05, 0.6), one("c7", "chunk", T["s13"] + 0.9, 0.05, 0.6), one("s3", "score", T["diamant13"], 0.045, 1.0), one("w3", "whoosh3", T["s14"] + 0.2, 0.04, 1.0),
  one("c8", "knock", T["s15"] + 0.5, 0.05, 0.6), one("c9", "crate", T["schneller"] - 0.3, 0.05, 0.6), one("hb", "heartbeat", T["s16"], 0.04, 1.5), one("b2", "bang", T["schuss"], 0.05, 1.0), one("wi", "win", T["sieg"], 0.045, 1.5),
  one("ch", "cheer", T["champion"], 0.035, 1.5), one("bo", "boom", T["unreal17"], 0.04, 1.2), one("w4", "whoosh3", T["villa"], 0.04, 1.0), one("cl", "clap", T["klatscht"], 0.05, 1.2),
  one("pn", "phone", T["handy"] - 0.1, 0.05, 1.5), one("pd", "powerdown", T["grau"], 0.05, 1.5), one("th", "thud", T["huette20"], 0.05, 0.8), one("nt", "notif", T["kommentare"], 0.04, 0.8)]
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
