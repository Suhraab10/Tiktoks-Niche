# Video 36: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik; lautes Atmen, Panik)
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
SCN = [T["s1"], T["notaus"] - 0.1, T["tuer1"] - 0.25, T["s2"], T["denkst"], T["s4"], T["y1"], T["s5"], T["luft6"], T["s7"], T["minus"] - 0.3, T["s8"], T["helfen"] - 0.2, T["p1"], T["s10"], T["dreitausend"] + 0.2, T["s11"], T["s13"], T["s14"], T["gurt"] - 0.7, T["x2"], T["s16"]]
CUTS = [c for c in SCN if c not in (T["s14"],)]
SFX = loop("st", "storm", 0, T["s1"], 0.09, "0.05", "0.2") + loop("pa", "pant", 0, T["s1"], 0.14, "0.05", "0.2") + loop("sc", "screams", 0.3, T["s1"], 0.05, "0.1", "0.2") \
  + loop("dr", "drone", T["s1"], T["knall"], 0.07, "0.3", "0.05") + loop("br", "breath", T["denkst"], T["knall"], 0.13, "0.4", "0.05") \
  + loop("st2", "storm", T["knall"], T["s10"], 0.09, "0.05", "0.3") + loop("pa2", "pant", T["knall"] + 0.3, T["s12"], 0.14, "0.2", "0.6") + loop("sc2", "screams", T["knall"] + 0.2, T["s8"], 0.05, "0.1", "0.4") \
  + loop("rb", "rumble", T["p1"], T["ruhe"], 0.08, "0.3", "0.8") + loop("sc3", "screams", T["ruckelt"] - 0.2, T["s12"], 0.06, "0.2", "0.6") + loop("dr2", "drone", T["ruhe"], T["ende"], 0.05, "0.8", "0.8") + [
  one("bg", "bang", 0.0, 0.1, 1.0), one("al", "alarm", 0.2, 0.05, 2.0),
  one("ch", "chime", T["s1"] + 0.4, 0.05, 1.5), one("wo", "whoosh", T["s1"] - 0.1, 0.05, 1.0), one("hb", "heartbeat", T["denkst"], 0.08, T["s4"] - T["denkst"]), one("cr", "creak", T["ziehst"], 0.07, 1.2), one("cl", "click", T["nichts"], 0.05, 0.4),
  one("hb2", "heartbeat", T["s5"], 0.08, T["knall"] - T["s5"]), one("cr2", "creak", T["trotzdem"], 0.07, 1.0), one("gs", "gasp", T["y1"] - 0.25, 0.06, 0.8),
  one("bl", "blast", T["knall"] - 0.03, 0.14, 2.5), one("sh", "shock", T["knall"], 0.08, 1.5), one("ws", "wind", T["knall"] + 0.1, 0.09, 4.0), one("gl", "glass", T["fliegt"] - 0.5, 0.04, 1.0), one("ba", "baby", T["nebel"], 0.03, 2.0),
  one("ms", "masks", T["plopp"] - 0.05, 0.09, 1.5), one("al2", "alarm", T["plopp"] + 0.3, 0.05, 2.5), one("gs2", "gasp", T["deine"] - 0.2, 0.07, 0.8), one("al3", "alarm", T["p1"], 0.05, 2.3),
  one("qk", "quake", T["ruckelt"], 0.07, 3.0), one("pn", "panic", T["schreien"] - 0.2, 0.05, 2.5), one("hb3", "heartbeat", T["herz"] - 0.1, 0.09, T["s12"] - T["herz"] + 0.1), one("wh", "whimper", T["ruhe"] - 0.3, 0.04, 1.5),
  one("ap", "applause", T["leben"] - 0.2, 0.05, 2.5), one("pp", "pop", T["handys"], 0.05, 0.5), one("pp2", "pop", T["ueberlebt"], 0.05, 0.5), one("ti", "tinnitus", T["s14"] - 0.05, 0.03, 1.5), one("cl2", "click", T["gurt"], 0.08, 0.4), one("ch2", "chime", T["x2"] - 0.6, 0.04, 1.5),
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
