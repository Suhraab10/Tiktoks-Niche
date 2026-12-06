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
RA = T["werfen"] + 0.05; RB, RC, RG = 12.85, 13.12, 14.25; RBIG = T["krieg"] - 0.18; W0 = T["also"] + 0.35; W1 = W0 + 1.3; UI_ = T["haust"] + 0.18; SL = 48.45
SFX = loop("wa", "wind", 0, T["s5"] + 0.1, 0.1, "0.3", "0.4") + loop("wb", "wind", W0, T["s12"], 0.1, "0.3", "0.5") + loop("wc", "wind", T["s14"], E, 0.14, "0.5", "1.0") + loop("he", "heli", 33.5, 39.6, 0.18, "1.0", "1.0") + [
  one("bm0", "boom", 0.0, 0.14, 2.0), one("ls", "lapse", T["s5"] - 0.1, 0.2, 3.0), one("ls2", "lapse", T["s5"] + 2.6, 0.14, 3.0), one("al", "alarm", T["eil"] - 0.05, 0.1, 2.5), one("ra", "radio", T["n1"] - 0.15, 0.16, 0.8),
  one("fi", "fire", T["s8"], 0.12, 5.0), one("dr1", "door", T["haus"] - 0.02, 0.2, 1.6), one("dr2", "door", 26.55, 0.18, 1.6), one("wi", "window", W0 + 0.5, 0.18, 1.0),
  one("cr1", "crunch", W1 - 0.2, 0.13, 3.2), one("cr2", "crunch", T["s8"], 0.12, T["dann"] - T["s8"]), one("rs1", "runsnow", T["ab"], 0.15, 0.7), one("rs2", "runsnow", T["renn"] - 0.1, 0.15, 1.0), one("cr3", "crunch", T["du50"] - 0.1, 0.12, T["groll"] - T["du50"]),
  one("tA", "throw", RA - 0.1, 0.16, 0.6), one("tB", "throw", RB - 0.1, 0.14, 0.6), one("tC", "throw", RC - 0.1, 0.14, 0.6), one("tG", "throw", RG - 0.15, 0.16, 0.6), one("tBig", "throw", RBIG - 0.1, 0.2, 0.6),
  *[one(f"wz{k}", "throw", x, 0.09, 0.6) for k, x in enumerate([8.15, 8.5, 8.85, 9.2, 9.75, 9.95, 13.2])],
  *[one(f"sp{k}", "splat", x, v, 0.8) for k, (x, v) in enumerate([(T["voll"], 0.2), (10.25, 0.1), (10.45, 0.1), (12.2, 0.13), (12.35, 0.11), (12.5, 0.13), (12.65, 0.11), (RB + 0.3, 0.15), (RC + 0.3, 0.15), (T["mitten"], 0.26), (RBIG + 0.38, 0.22), (RBIG + 0.83, 0.18), (6.3, 0.06), (7.1, 0.06), (15.9, 0.08)])],
  one("hk0", "whoosh", 0.3, 0.1, 0.6), one("hk1", "splat", 0.42, 0.26, 0.8), one("hk2", "whoosh", 0.72, 0.12, 0.6), one("hk3", "swing", 1.1, 0.12, 0.5), one("hk4", "punch", 1.41, 0.22, 0.6), one("hk5", "whoosh", 1.47, 0.1, 0.6), one("hk6", "wind", 1.5, 0.12, 0.85),
  one("fa1", "fall", T["voll"] + 0.15, 0.14, 1.0), one("fa2", "fall", RBIG + 0.8, 0.16, 1.0), one("sm", "slowmo", 13.45, 0.16, 2.0),
  one("ch", "chute", 35.3, 0.16, 0.8), *[one(f"cd{k}", "crate", x, 0.15, 0.8) for k, x in enumerate([36.6, 36.85, 37.05])],
  one("sw", "swing", 40.4, 0.18, 0.7), one("pu", "punch", UI_ - 0.03, 0.24, 1.0), one("fa3", "fall", UI_ + 0.35, 0.18, 1.0), one("sp9", "splat", UI_ + 0.4, 0.2, 0.8),
  one("ru1", "rumble", T["groll"] - 0.1, 0.26, 6.0), one("ru2", "rumble", T["schnell"] - 0.5, 0.26, 6.0), one("sl", "slide", SL, 0.2, 4.0), one("ld", "land", 48.4, 0.15, 1.2), one("sm2", "slowmo", T["absprung"] + 0.05, 0.2, 2.0),
  *[one(f"bd{k}", "boom", x - 0.1, 0.12, 2.0) for k, x in enumerate([T["s6"], T["s8"], T["s11"], T["s14"]])],
  *[one(f"w{k}", "whoosh", c - 0.15, 0.08, 0.6) for k, c in enumerate([4.3, 13.45, T["mitten"], T["n1"], T["s6"], W0, T["s8"], T["s11"], T["du50"] - 0.1, T["absprung"] + 0.08, T["s14"]])]]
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
