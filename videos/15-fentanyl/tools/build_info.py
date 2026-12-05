# Video 15: Endkarte mit Hilfe-Nummern
import json
T = json.load(open("tools/_timing.json"))["T"]
s = T["nummer"] - 0.1; d = T["ende"] - s
open("compositions/info.html", "w").write(f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #card {{ position: absolute; left: 60px; width: 960px; top: 230px; padding: 40px 30px 46px; text-align: center; font-family: "Nunito"; font-weight: 900; background: #fbf7ef; border: 10px solid #1a0f10; border-radius: 40px; box-shadow: 0 14px 0 #1a0f10; }}
    #h {{ font-size: 76px; color: #e3262b; }}
    .r {{ margin-top: 26px; font-size: 40px; color: #3b2a26; }}
    .n {{ font-size: 74px; color: #1a0f10; letter-spacing: 1px; }}
  </style>
  <div id="root" data-composition-id="info" data-width="1080" data-height="1920">
    <div id="card" class="clip" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="0">
      <div id="h">Du brauchst Hilfe?</div>
      <div class="r" id="r1">Sucht &amp; Drogen Hotline (anonym)<div class="n">01806 313031</div></div>
      <div class="r" id="r2">Telefonseelsorge (kostenlos, 24/7)<div class="n">0800 111 0 111</div></div>
      <div class="r" id="r3">Notfall<div class="n" style="color:#e3262b">112</div></div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#card", {{ scale: 0.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }}, {s:.2f});
    tl.fromTo("#r1", {{ x: -80, opacity: 0 }}, {{ x: 0, opacity: 1, duration: 0.25 }}, {s + 0.3:.2f});
    tl.fromTo("#r2", {{ x: 80, opacity: 0 }}, {{ x: 0, opacity: 1, duration: 0.25 }}, {s + 0.55:.2f});
    tl.fromTo("#r3", {{ scale: 0 }}, {{ scale: 1, duration: 0.25, ease: "back.out(3)" }}, {s + 0.8:.2f});
    window.__timelines["info"] = tl;
  </script>
</template>
''')
print("info", s, d)
