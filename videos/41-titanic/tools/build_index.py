# Video 41: index.html (Film, Hook, Info, Untertitel, Stimme, SFX – keine Musik, die macht der Creator selbst)
# SFX extrem leise (Vorgabe des Creators): Lautstärken 0,05–0,14, mix_audio.py hält 24 dB Abstand zur Stimme
import json, subprocess, os
T = json.load(open("tools/_timing.json"))["T"]
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
E = T["ende"]; HOOK = round(json.load(open("tools/_timing.json"))["seg"][0][-1][2] + 0.45, 2); VD = round(dur("assets/voice/voice.wav"), 2)
TC = T["schramm"] - 0.25; TB = T["bricht"] + 0.7; JT0 = T["spring"] + 0.35
def loop(i, f, s, e, v, fi="0.4", fo="0.6"):
    L = dur(f"assets/sfx/{f}.mp3") - 0.3; out = []; k = 0; x = s
    while x < e - 0.1:
        d = min(L, e - x); out.append((f"{i}{k}", f, x, d, v, f'data-fade-in="{fi if k == 0 else "0.25"}" data-fade-out="{fo if x + d >= e - 0.01 else "0.25"}"'))
        if x + d >= e - 0.01: break
        x += d - 0.25; k += 1
    return out
SFX = loop("oc", "ocean", 0, T["wasser"], 0.06) + loop("wi", "wind", 0, E, 0.05) + loop("wa", "walla", T["lachen"] - 0.2, T["sinkt"], 0.05) + loop("pa", "panic", T["boote"], TB, 0.045) + loop("hb", "heartbeat", T["messer"], T["still"] + 0.6, 0.07, fo="1.5") + loop("sh", "shiver", T["messer"] + 0.1, T["still"], 0.09, fo="1.2") + loop("sx", "screams", T["hilfe"] - 0.5, T["still"], 0.05, fo="2") + loop("pe", "pad", T["still"] + 0.2, E, 0.07, fi="1.5", fo="2") + [
  ("sw1", "swim", T["hilfe"] - 0.3, 3.4, 0.07, 'data-fade-out="0.6"'),
  ("ho1", "horn", 0.3, 4.0, 0.08, 'data-fade-out="0.8"'), ("be1", "bell", T["eisberg"] - 0.1, 2.6, 0.13, 'data-fade-out="0.5"'),
  ("gr1", "groan", T["schramm"] - 0.05, 3.0, 0.13, 'data-fade-out="0.5"'), ("ru1", "rumble", T["schramm"], 3.6, 0.11, 'data-fade-out="0.8"'), ("ib1", "icebreak", T["schramm"] + 0.3, 2.5, 0.1, ""),
  ("ch1", "chunk", TC + 0.6, 1.5, 0.1, ""), ("uw1", "underwater", T["reisst"], T["lachen"] - T["reisst"], 0.1, 'data-fade-out="0.2"'), ("ch2", "chunk", T["lachen"] + 0.4, 1.5, 0.08, ""),
  ("la1", "laugh", T["lachen"] + 0.1, 3.0, 0.1, 'data-fade-out="0.5"'), ("ba1", "bass", T["sinkt"] - 0.02, 2.0, 0.12, ""),
  ("wh1", "whistle", T["sinkt"] + 0.35, 1.3, 0.08, 'data-fade-out="0.3"'), ("sk1", "spark", T["sinkt"] + 1.45, 1.0, 0.1, ""),
  ("wh2", "whistle", T["sinkt"] + 1.9, 1.3, 0.08, 'data-fade-out="0.3"'), ("sk2", "spark", T["sinkt"] + 3.0, 1.0, 0.11, ""),
  ("cr1", "creak", T["platz"] + 0.3, 1.2, 0.11, ""), ("cr2", "creak", T["schraeg"] + 0.2, 1.2, 0.12, ""), ("cr3", "creak", T["schraeg"] + 1.1, 1.2, 0.1, ""),
  ("pd1", "pad", T["band"] - 0.1, T["bricht"] - T["band"] + 0.6, 0.07, 'data-fade-in="0.4" data-fade-out="0.5"'),
  ("pw1", "powerdown", TB - 0.6, 2.5, 0.11, ""), ("de1", "debris", TB - 0.1, 4.0, 0.13, 'data-fade-out="0.8"'), ("ru2", "rumble", TB, 4.0, 0.12, 'data-fade-out="1"'), ("sc1", "screams", TB + 0.4, 3.0, 0.05, 'data-fade-out="1"'),
  ("wo1", "whoosh", JT0, 1.2, 0.1, ""), ("sp1", "splash", T["wasser"] - 0.05, 2.2, 0.14, 'data-fade-out="0.5"'),
  ("uw2", "underwater", T["wasser"] + 0.05, (T["wasser"] + T["messer"]) / 2 - T["wasser"], 0.12, 'data-fade-out="0.15"'), ("ga1", "gasp", (T["wasser"] + T["messer"]) / 2, 3.0, 0.11, 'data-fade-out="0.5"'), ("sw2", "swell", T["tote"], 6.0, 0.06, 'data-fade-in="0.6" data-fade-out="1"'),
  ("pg1", "ping", T["frage"] + 1.8, 1.0, 0.09, "")]
SFX = [x for x in SFX if os.path.exists(f"assets/sfx/{x[1]}.mp3")]
comp = lambda i, src, s, d, tr, z, kind="graphics": f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="{tr}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
lines = [comp("film", "film", 0, E, 0, 1), comp("hook", "hook", 0, HOOK, 1, 6), comp("info", "info", 0, E, 2, 4), comp("untertitel", "untertitel", 0, E, 3, 5, "captions"),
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
