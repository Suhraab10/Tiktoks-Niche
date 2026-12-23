# Video 134: Titel
import json
T = json.load(open("tools/_timing.json"))["T"]
s = T["s1"]; d = T["s2"] - s + 0.2; qs = T["s2"]; qd = T["s3"] - qs
open("compositions/title.html", "w").write(f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaFull.woff2") format("woff2"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #box {{ position: absolute; left: 50px; width: 980px; top: 240px; text-align: center; font-family: "Nunito", "Emoji"; font-weight: 900; }}
    #a {{ font-size: 84px; line-height: 1.05; color: #fff; -webkit-text-stroke: 16px #1a0f10; paint-order: stroke fill; text-shadow: 0 8px 0 #1a0f10; }}
    #q {{ position: absolute; left: 50px; width: 980px; top: 330px; text-align: center; font-family: "Lilita One", "Emoji"; font-size: 86px; line-height: 1.08; color: #ffe14a; -webkit-text-stroke: 16px #1a0f10; paint-order: stroke fill; text-shadow: 0 8px 0 #1a0f10; }}
    #q span {{ color: #6ad8ff; }}
    #b {{ display: inline-block; margin-top: 18px; font-size: 76px; color: #fff; background: #2a7ab8; padding: 0 34px 12px; border: 10px solid #1a0f10; border-radius: 28px; box-shadow: 0 10px 0 #1a0f10; transform: rotate(-2deg); }}
  </style>
  <div id="root" data-composition-id="title" data-width="1080" data-height="1920">
    <div id="box" class="clip" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="0">
      <div id="a">Fortnite-Rang = dein Leben 🎮</div>
      <div id="b">Schaffst du es nach oben?</div>
    </div>
    <div id="q" class="clip" data-start="{qs:.2f}" data-duration="{qd:.2f}" data-track-index="1">Gleich: von Bronze zu <span>Unreal</span> 👀</div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#a", {{ y: -80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.25, ease: "back.out(2)" }}, {s:.2f});
    tl.fromTo("#b", {{ scale: 2.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }}, {s + 0.3:.2f});
    tl.to("#b", {{ x: 8, duration: 0.05, yoyo: true, repeat: 5, ease: "none" }}, {s + 0.6:.2f});
    tl.to("#box", {{ opacity: 0, y: -50, duration: 0.25 }}, {s + d - 0.25:.2f});
    tl.fromTo("#q", {{ scale: 0.4, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }}, {qs:.2f});
    window.__timelines["title"] = tl;
  </script>
</template>
''')
print("title", s, d)
