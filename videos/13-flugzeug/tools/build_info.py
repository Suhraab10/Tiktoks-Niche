# Video 13 v3: Endkarte „PART 2 – Die einsame Insel“
import json
T = json.load(open("tools/_timing.json"))["T"]
s = T["wide"] + 0.4; d = T["ende"] - s
open("compositions/info.html", "w").write(f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #card {{ position: absolute; left: 70px; width: 940px; top: 250px; text-align: center; }}
    #p2 {{ display: inline-block; font-family: "Nunito"; font-weight: 900; font-size: 150px; color: #fff; background: #e3262b; padding: 0 44px 14px; border: 11px solid #1a0f10; border-radius: 34px; box-shadow: 0 12px 0 #1a0f10; transform: rotate(-3deg); }}
    #sub {{ margin-top: 40px; font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; font-size: 88px; line-height: 1.02; color: #ffe11a; -webkit-text-stroke: 16px #1a0f10; paint-order: stroke fill; text-shadow: 0 8px 0 #1a0f10; }}
    #cta {{ margin-top: 34px; font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; font-size: 50px; color: #fff; -webkit-text-stroke: 10px #1a0f10; paint-order: stroke fill; }}
  </style>
  <div id="root" data-composition-id="info" data-width="1080" data-height="1920">
    <div id="card" class="clip" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="0">
      <div id="p2">PART 2</div>
      <div id="sub">Gestrandet auf der einsamen Insel 🏝️</div>
      <div id="cta">Folgen, um es nicht zu verpassen 👀</div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#p2", {{ scale: 3, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }}, {s:.2f});
    tl.fromTo("#sub", {{ y: 60, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)" }}, {s + 0.35:.2f});
    tl.fromTo("#cta", {{ scale: 0 }}, {{ scale: 1, duration: 0.3, ease: "back.out(3)" }}, {s + 1.0:.2f});
    tl.to("#p2", {{ scale: 1.08, duration: 0.45, yoyo: true, repeat: {int(d / 0.45) - 3}, ease: "sine.inOut" }}, {s + 0.5:.2f});
    window.__timelines["info"] = tl;
  </script>
</template>
''')
print("info", s, d)
