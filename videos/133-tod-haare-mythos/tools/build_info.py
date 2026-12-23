# Abspann: (1) „Mach das ➕ weg & abonnier!“ während s16, (2) Account-Karte bis zum Ende
import json
D = json.load(open("tools/_timing.json")); T = D["T"]
s = T[f"s{len(D['seg']) - 1}"] + 0.1; e2 = D["seg"][-1][-1][2] + 0.15; d1 = e2 - s; d2 = T["ende"] - e2
open("compositions/info.html", "w").write(f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; }}
    #sub {{ position: absolute; left: 60px; width: 960px; top: 300px; text-align: center; }}
    #plusrow {{ display: flex; justify-content: center; align-items: center; gap: 34px; }}
    #avatar {{ width: 190px; height: 190px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #6ab0ff, #2f5fd0); border: 10px solid #fff; box-shadow: 0 10px 0 #1a0f10; position: relative; display: flex; align-items: center; justify-content: center; font-size: 96px; }}
    #plus {{ position: absolute; right: -18px; bottom: -18px; width: 86px; height: 86px; border-radius: 50%; background: #ff2d55; border: 7px solid #fff; color: #fff; font-size: 74px; line-height: 70px; text-align: center; }}
    #hand {{ position: absolute; right: -70px; bottom: -110px; font-size: 110px; }}
    #q {{ margin-top: 60px; font-size: 100px; line-height: 1.02; color: #fff; -webkit-text-stroke: 18px #1a0f10; paint-order: stroke fill; text-shadow: 0 9px 0 #1a0f10; }}
    #q b {{ color: #ffe11a; }}
    .pl {{ display: inline-block; width: 96px; height: 96px; line-height: 84px; border-radius: 50%; background: #ff2d55; color: #fff; -webkit-text-stroke: 0; text-shadow: none; border: 8px solid #1a0f10; vertical-align: 8px; font-size: 90px; }}
    #abo {{ display: inline-block; margin-top: 40px; font-size: 60px; color: #fff; background: #e3262b; padding: 8px 44px 14px; border: 9px solid #1a0f10; border-radius: 30px; box-shadow: 0 10px 0 #1a0f10; }}
    #end {{ position: absolute; inset: 0; background: linear-gradient(160deg, #1b2a4a, #0d1324 70%); }}
    #endin {{ position: absolute; left: 70px; width: 940px; top: 470px; text-align: center; color: #fff; }}
    .t {{ font-size: 66px; color: #ffe11a; margin-bottom: 50px; }}
    .row {{ display: flex; align-items: center; gap: 30px; margin: 0 auto 40px; width: 900px; background: rgba(255,255,255,0.08); border: 5px solid rgba(255,255,255,0.18); border-radius: 36px; padding: 26px 34px; }}
    .ic {{ display: flex; gap: 14px; }}
    .i {{ width: 84px; height: 84px; border-radius: 26px; display: flex; align-items: center; justify-content: center; font-size: 60px; color: #fff; }}
    .h {{ font-size: 52px; text-align: left; line-height: 1.05; }}
    .h small {{ display: block; font-size: 34px; color: #b8c4dc; }}
  </style>
  <div id="root" data-composition-id="info" data-width="1080" data-height="1920">
    <div id="sub" class="clip" data-start="{s:.2f}" data-duration="{d1:.2f}" data-track-index="0">
      <div id="plusrow"><div id="avatar">👏<div id="plus">+</div><div id="hand">👆</div></div></div>
      <div id="q">Mach das <span class="pl">+</span> weg<br>&amp; <b>abonnier!</b></div>
      <div id="abo">ABONNIEREN 🔔</div>
    </div>
    <div id="end" class="clip" data-start="{e2:.2f}" data-duration="{d2:.2f}" data-track-index="1">
      <div id="endin">
        <div class="t">Folg mir für mehr! 🔔</div>
        <div class="row r1"><div class="ic"><div class="i" style="background:#e3262b">▶</div></div><div class="h"><small>YouTube</small>@Knobelgedanken</div></div>
        <div class="row r2"><div class="ic"><div class="i" style="background:#111;border:4px solid #25f4ee">♪</div><div class="i" style="background:linear-gradient(45deg,#f9a03f,#e1306c,#8a3ab9)">◎</div><div class="i" style="background:#1877f2">f</div></div><div class="h"><small>TikTok · Instagram · Facebook</small>@Knobelgedanken</div></div>
      </div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#avatar", {{ scale: 0 }}, {{ scale: 1, duration: 0.3, ease: "back.out(2.5)" }}, {s:.2f});
    tl.fromTo("#q", {{ scale: 2.2, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }}, {s + 0.15:.2f});
    tl.fromTo("#hand", {{ x: 60, y: 60, opacity: 0 }}, {{ x: 0, y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }}, {s + 0.5:.2f});
    tl.to("#hand", {{ scale: 0.85, duration: 0.12, yoyo: true, repeat: 1 }}, {s + 0.95:.2f});
    tl.to("#plus", {{ scale: 0, rotation: 180, duration: 0.25, ease: "back.in(2)" }}, {s + 1.05:.2f});
    tl.fromTo("#abo", {{ scale: 0 }}, {{ scale: 1, duration: 0.3, ease: "back.out(3)" }}, {s + 1.3:.2f});
    tl.to("#abo", {{ scale: 1.07, duration: 0.4, yoyo: true, repeat: 1, ease: "sine.inOut" }}, {s + 1.7:.2f});
    tl.fromTo("#end", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.25 }}, {e2:.2f});
    tl.fromTo(".t", {{ y: -40, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.3 }}, {e2 + 0.1:.2f});
    tl.fromTo(".r1", {{ x: -1100 }}, {{ x: 0, duration: 0.4, ease: "back.out(1.4)" }}, {e2 + 0.25:.2f});
    tl.fromTo(".r2", {{ x: 1100 }}, {{ x: 0, duration: 0.4, ease: "back.out(1.4)" }}, {e2 + 0.45:.2f});
    window.__timelines["info"] = tl;
  </script>
</template>
''')
print("info", s, e2, d2)
