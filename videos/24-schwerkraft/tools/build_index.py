# Video 23: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; SFX sehr leise)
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
TF = T["eins"] + 0.53; H1, H2, H3 = T["stoss"], T["auto"], 19.95; PUSHB, RAM, PUSH4, GRIP = T["stoesst"], T["ramm"], T["abst"], T["fest"]
CD = [T["piept"]] + [T["zehn10"] + k * (T["drei"] - T["zehn10"]) / 7 for k in range(1, 7)] + [T["drei"], T["zwei"], T["eins"]]
SFX = loop("tr", "traffic", 2.6, T["ruck"] + 0.4, 0.12, "0.6", "0.4") + loop("wd", "wind", 9.8, TF, 0.09, "1.0", "0.3") + loop("we", "wind", T["s15"], E, 0.07, "0.8", "1.0") + loop("hb", "heart", T["s13"] - 0.3, TF, 0.16, "0.3", "0.2") + [
  one("hk0", "creak", 0.0, 0.14, 0.7), one("hk1", "whoosh", 0.62, 0.12, 0.6), one("hk2", "punch", 1.21, 0.28, 0.6), one("hk3", "whoosh", 1.3, 0.1, 0.6), one("hk4", "crash", 1.4, 0.2, 0.65), one("hk5", "whoosh", 1.98, 0.1, 0.6),
  one("bm", "boom", T["ruck"] - 0.05, 0.2, 2.0), one("ru", "rumble", T["ruck"], 0.18, 2.2), one("cr1", "creak", 6.8, 0.14, 2.5), one("cr2", "creak", 7.7, 0.12, 2.5), one("al1", "caralarm", 7.2, 0.07, 5.0), one("al2", "caralarm", 12.0, 0.05, 4.0),
  one("bl1", "blob", 7.0, 0.1, 3.0), one("bl2", "blob", T["spree"] + 0.2, 0.14, 3.0), one("bl3", "blob", T["blasen"], 0.12, 3.0), one("bl4", "blob", 31.43, 0.08, 3.0),
  one("al", "alarm", T["eil"] - 0.05, 0.08, 2.5),
  *[one(f"ld{k}", "land", x - 0.03, 0.16, 1.0) for k, x in enumerate([H1, H2, H3, PUSHB, PUSH4, GRIP])],
  *[one(f"ps{k}", "whoosh", x + 0.05, 0.1, 0.6) for k, x in enumerate([H1, H2, PUSHB, PUSH4])],
  one("gr", "swing", T["typ"] + 0.25, 0.12, 0.5), one("rm", "punch", RAM - 0.02, 0.3, 0.6), one("rm3", "punch", RAM + 0.3, 0.32, 0.6), one("gsw", "whoosh", RAM - 0.55, 0.14, 0.6), one("hat", "swing", RAM + 0.4, 0.1, 0.5), one("rm2", "fall", RAM + 0.4, 0.12, 1.0), one("ct", "swing", T["wieder"] - 0.1, 0.1, 0.5),
  *[one(f"bp{k}", "beep", x, 0.16, 0.5) for k, x in enumerate(CD)],
  one("lap", "lapse", T["s1"] + 0.25, 0.14, min(3.0, T["ruck"] - T["s1"])), *[one(f"tk{k}", "tick", T["s1"] + 0.3 + k * 0.2, 0.07, 0.15) for k in range(int((T["ruck"] - T["s1"] - 0.45) / 0.2))],
  one("tf", "boom", TF - 0.05, 0.22, 2.0), one("c1", "crash", TF + 0.9, 0.22, 3.0), one("c2", "crash", TF + 1.7, 0.22, 3.0), one("c3", "crash", TF + 2.4, 0.2, 3.0), one("sp1", "splash", T["spree2"] - 0.5, 0.26, 3.0), one("sp2", "splash", T["spree2"] + 0.4, 0.2, 3.0), one("al3", "caralarm", TF + 2.6, 0.07, 5.0),
  *[one(f"w{k}", "whoosh", c - 0.15, 0.07, 0.6) for k, c in enumerate([5.2, 19.6, T["n1"], T["s6"], T["s7"], 41.53, T["s12"], T["s13"], T["kracht"], 51.33, T["s15"]])]]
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
