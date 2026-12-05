# Video 16: Endkarte „Was soll als Nächstes auf die Gleise?“
import json
T = json.load(open("tools/_timing.json"))["T"]
s = T["s18"] + 0.1; d = T["ende"] - s
open("compositions/info.html", "w").write(f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #card {{ position: absolute; left: 70px; width: 940px; top: 260px; text-align: center; }}
    #q {{ font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; font-size: 104px; line-height: 1.02; color: #fff; -webkit-text-stroke: 18px #1a0f10; paint-order: stroke fill; text-shadow: 0 9px 0 #1a0f10; }}
    #q b {{ color: #ffe11a; }}
    #cta {{ display: inline-block; margin-top: 40px; font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; font-size: 54px; white-space: nowrap; color: #fff; background: #e3262b; padding: 6px 36px 12px; border: 9px solid #1a0f10; border-radius: 28px; box-shadow: 0 10px 0 #1a0f10; transform: rotate(-2deg); }}
  </style>
  <div id="root" data-composition-id="info" data-width="1080" data-height="1920">
    <div id="card" class="clip" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="0">
      <div id="q">Was würdest <b>DU</b> in deinen letzten 2 Stunden machen?</div>
      <div id="cta">Schreib's in die Kommentare 👇</div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#q", {{ scale: 2.4, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }}, {s:.2f});
    tl.fromTo("#cta", {{ scale: 0 }}, {{ scale: 1, duration: 0.3, ease: "back.out(3)" }}, {s + 0.8:.2f});
    tl.to("#cta", {{ scale: 1.07, duration: 0.45, yoyo: true, repeat: {int(d / 0.45) - 3}, ease: "sine.inOut" }}, {s + 1.2:.2f});
    window.__timelines["info"] = tl;
  </script>
</template>
''')
print("info", s, d)
