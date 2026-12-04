# Video 13: Titel „POV: Dein Flugzeug stürzt ab“ (kein „Was wäre wenn“, keine Kursiv-Zeile)
import json
T = json.load(open("tools/_timing.json"))["T"]
d = round(T["t1"] + 0.7, 2)
words = "Dein Flugzeug stürzt ab".split()
spans = " ".join(f'<span id="w{i}" class="w">{w}</span>' for i, w in enumerate(words))
open("compositions/title.html", "w").write(f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #box {{ position: absolute; left: 60px; width: 960px; top: 230px; text-align: center; }}
    #pov {{ display: inline-block; font-family: "Nunito"; font-weight: 900; font-size: 92px; color: #fff; background: #e3262b; padding: 4px 34px 10px; border: 9px solid #1a0f10; border-radius: 26px; transform: rotate(-3deg); box-shadow: 0 10px 0 #1a0f10; }}
    #main {{ margin-top: 34px; font-family: "Nunito"; font-weight: 900; font-size: 118px; line-height: 1.0; color: #fff; -webkit-text-stroke: 18px #1a0f10; paint-order: stroke fill; text-shadow: 0 9px 0 #1a0f10; }}
    #main .w {{ display: inline-block; margin: 0 10px; }}
    #w3 {{ color: #ff4a3a; }}
  </style>
  <div id="root" data-composition-id="title" data-width="1080" data-height="1920">
    <div id="box" class="clip" data-start="0" data-duration="{d}" data-track-index="0">
      <div id="pov">POV:</div>
      <div id="main">{spans}</div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#pov", {{ scale: 2.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.22, ease: "back.out(2)" }}, 0.02);
{chr(10).join(f'    tl.fromTo("#w{i}", {{ scale: 2.4, opacity: 0, y: -40 }}, {{ scale: 1, opacity: 1, y: 0, duration: 0.18, ease: "back.out(2.4)" }}, {0.35 + i * 0.22:.2f});' for i in range(len(words)))}
    tl.to("#box", {{ x: 10, duration: 0.05, yoyo: true, repeat: 7, ease: "none" }}, 1.05);
    tl.to("#w3", {{ y: 26, rotation: 8, duration: 0.5, ease: "power2.in" }}, 1.2);
    tl.to("#box", {{ opacity: 0, y: -60, duration: 0.3 }}, {d - 0.3:.2f});
    window.__timelines["title"] = tl;
  </script>
</template>
''')
print("title", d)
