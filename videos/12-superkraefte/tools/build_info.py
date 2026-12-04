# Video 12: Abschlussfrage als gezeichnete Karte
import json
T = json.load(open("tools/_timing.json"))["T"]
s = T["q21"] + 0.15; d = T["ende"] - s
open("compositions/info.html", "w").write(f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #card {{ position: absolute; left: 90px; width: 900px; top: 170px; padding: 26px 30px 30px; background: #fbf3e3; border: 9px solid #3b1d16; border-radius: 34px; box-shadow: 0 12px 0 rgba(59,29,22,.35); text-align: center; transform: rotate(-1.5deg); }}
    #q {{ font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; font-size: 60px; line-height: 1.08; color: #3b1d16; }}
    .chips {{ display: flex; justify-content: center; gap: 18px; margin-top: 22px; }}
    .chip {{ font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; font-size: 38px; padding: 10px 20px; border: 6px solid #3b1d16; border-radius: 22px; color: #3b1d16; }}
  </style>
  <div id="root" data-composition-id="info" data-width="1080" data-height="1920">
    <div id="card" class="clip" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="0">
      <div id="q">Welche Superkraft würdest DU nehmen? 👇</div>
      <div class="chips"><span id="c0" class="chip" style="background:#b9d47a">👻 Unsichtbar</span><span id="c1" class="chip" style="background:#ffb27a">🧠 Gedanken</span><span id="c2" class="chip" style="background:#ffd75a">⚡ Speed</span></div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#card", {{ y: -420, rotation: -8 }}, {{ y: 0, rotation: -1.5, duration: 0.5, ease: "back.out(1.8)" }}, {s:.2f});
    tl.fromTo("#c0", {{ scale: 0 }}, {{ scale: 1, duration: 0.25, ease: "back.out(3)" }}, {s + 0.5:.2f});
    tl.fromTo("#c1", {{ scale: 0 }}, {{ scale: 1, duration: 0.25, ease: "back.out(3)" }}, {s + 0.65:.2f});
    tl.fromTo("#c2", {{ scale: 0 }}, {{ scale: 1, duration: 0.25, ease: "back.out(3)" }}, {s + 0.8:.2f});
    tl.to("#card", {{ rotation: 1.5, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: {int(d / 0.8) - 2} }}, {s + 0.6:.2f});
    window.__timelines["info"] = tl;
  </script>
</template>
''')
print("info", s, d)
