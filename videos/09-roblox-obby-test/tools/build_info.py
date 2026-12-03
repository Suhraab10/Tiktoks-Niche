# Video 09: Todeszähler oben links + Checkpoint/Chat-Karten + Abo → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]
items, tl = [], []
def clip(i, s, e, inner, style=""):
    items.append(f'    <div id="{i}" class="clip box" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
# Todeszähler oben links (Obby-HUD): 💀 99 → 100 beim Lava-Tod
S0 = T["tode"]; D = T["respawn"] - 0.15
items.append(f'    <div id="life" class="clip" data-start="{S0:.2f}" data-duration="{T["ende"] - S0:.2f}" data-track-index="1"><span class="heart">💀</span><div class="cnt"><span id="c99">99</span><span id="c100">100</span></div><div class="lab">TODE</div></div>')
tl.append(f'    tl.fromTo("#life", {{ opacity: 0, x: -200 }}, {{ opacity: 1, x: 0, duration: 0.35, ease: "back.out(2)" }}, {S0:.2f});')
tl.append(f'    tl.set("#c100", {{ opacity: 0 }}, 0); tl.to("#c99", {{ opacity: 0, y: -40, duration: 0.15 }}, {D:.2f}); tl.fromTo("#c100", {{ opacity: 0, scale: 2.2 }}, {{ opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }}, {D:.2f});')
tl.append(f'    tl.to("#life", {{ x: 12, duration: 0.05, repeat: 7, yoyo: true }}, {D:.2f});')
# Checkpoint-Banner + ADMIN-Warnung
clip("cp", T["respawn"] + 0.1, T["noob"] - 0.1, '<div class="banner green">🚩 CHECKPOINT 99</div>', "top:330px;")
clip("ez", T["ez"] - 0.05, T["dreht"] - 0.1, '<div class="chat"><b>[Noob]:</b> ez</div>', "top:330px;")
# Abo-Button
A = T["folg"] - 0.1
clip("abo", A, T["ende"], '<div class="sub"><span class="bell">🔔</span> FOLGEN</div><div id="tap" class="tap">👆</div>', "top:1320px;")
tl.append(f'    tl.fromTo("#tap", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: 0, duration: 0.3 }}, {A + 0.6:.2f}); tl.to("#tap", {{ scale: 0.8, duration: 0.1, yoyo: true, repeat: 1 }}, {A + 1.0:.2f});')
tl.append(f'    tl.to("#abo .sub", {{ backgroundColor: "#3a3a44", duration: 0.1 }}, {A + 1.05:.2f});')
tl.append(f'    tl.to("#abo .bell", {{ rotation: 20, duration: 0.08, yoyo: true, repeat: 7 }}, {A + 1.15:.2f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; font-family: "Lilita One", "Emoji", sans-serif; color: #fff; }}
    .box {{ position: absolute; left: 90px; width: 900px; display: flex; flex-direction: column; align-items: center; text-align: center; }}
    .pill {{ padding: 14px 30px; border-radius: 40px; background: rgba(8,6,24,.72); border: 3px solid #00e5ff; box-shadow: 0 0 26px rgba(0,229,255,.6); font-size: 44px; }}
    .big {{ font-size: 150px; line-height: 1; -webkit-text-stroke: 10px #000; paint-order: stroke fill; text-shadow: 0 0 40px rgba(255,120,40,.95), 0 8px 0 rgba(0,0,0,.6); }}
    .big.y {{ color: #ffe11a; font-size: 96px; margin-top: 6px; }}
    .small {{ font-size: 44px; -webkit-text-stroke: 7px #000; paint-order: stroke fill; text-shadow: 0 4px 0 rgba(0,0,0,.7); margin-top: 6px; }}
    .grid {{ display: grid; grid-template-columns: repeat(9, 52px); gap: 4px; margin-top: 10px; padding: 12px; border-radius: 24px; background: rgba(8,6,24,.6); }}
    .ic {{ font-family: "Emoji"; font-size: 40px; line-height: 52px; }}
    .ic.first {{ filter: drop-shadow(0 0 12px #ff3355); }}
    .cmp {{ display: flex; align-items: flex-end; gap: 90px; padding: 30px 50px; border-radius: 30px; background: rgba(8,6,24,.6); }}
    .col {{ display: flex; flex-direction: column; align-items: center; }}
    .tower {{ width: 10px; height: 72px; background: #bff6ff; box-shadow: 0 0 14px #00e5ff; border-radius: 4px; position: relative; }}
    .tower::after {{ content: ""; position: absolute; left: -7px; top: 18px; width: 24px; height: 24px; border-radius: 50%; background: #bff6ff; }}
    .ball {{ width: 370px; height: 370px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff6d0, #ffb040 45%, #e0501a 80%); box-shadow: 0 0 60px rgba(255,140,40,.9); }}
    .emo {{ font-family: "Emoji"; font-size: 140px; }}
    .banner {{ font-size: 70px; padding: 18px 34px; border-radius: 26px; -webkit-text-stroke: 7px #000; paint-order: stroke fill; }}
    .banner.red {{ background: rgba(200,20,40,.88); box-shadow: 0 0 40px rgba(255,40,60,.9); }}
    .banner.green {{ background: rgba(20,150,60,.88); box-shadow: 0 0 40px rgba(60,255,120,.8); font-size: 60px; }}
    #life {{ position: absolute; left: 44px; top: 170px; display: flex; align-items: center; gap: 12px; }}
    .heart {{ font-family: "Emoji"; font-size: 64px; display: inline-block; }}
    .bar {{ width: 360px; height: 44px; border-radius: 22px; background: rgba(10,10,20,.75); border: 5px solid #fff; overflow: hidden; box-shadow: 0 0 18px rgba(0,0,0,.7); }}
    .fill {{ height: 100%; width: 100%; border-radius: 16px; background: #39e05a; }}
    .cnt {{ position: relative; width: 150px; height: 80px; font-size: 76px; -webkit-text-stroke: 8px #000; paint-order: stroke fill; color: #ff4a4a; }}
    .cnt span {{ position: absolute; left: 0; top: 0; }}
    .chat {{ font-family: sans-serif; font-weight: 700; font-size: 46px; padding: 14px 26px; border-radius: 12px; background: rgba(0,0,0,.6); color: #fff; }}
    .chat b {{ color: #ffe11a; }}
    .lab {{ font-size: 40px; -webkit-text-stroke: 7px #000; paint-order: stroke fill; }}
    .rule {{ display: flex; gap: 20px; }}
    .rule div {{ font-size: 40px; line-height: 1.05; padding: 16px 22px; border-radius: 24px; background: rgba(6,20,40,.82); border: 3px solid #4fc3ff; box-shadow: 0 0 24px rgba(79,195,255,.6); }}
    .rule b {{ font-size: 76px; color: #ffe11a; -webkit-text-stroke: 6px #000; paint-order: stroke fill; }}
    .sub {{ display: flex; align-items: center; gap: 18px; font-size: 92px; padding: 22px 56px; border-radius: 30px; background: #e0182a; box-shadow: 0 0 50px rgba(255,40,60,.85); }}
    .bell {{ font-family: "Emoji"; display: inline-block; }}
    .tap {{ font-family: "Emoji"; font-size: 120px; margin-top: -30px; margin-left: 260px; }}
  </style>
  <div id="root" data-composition-id="info" data-width="1080" data-height="1920">
{chr(10).join(items)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(tl)}
    window.__timelines["info"] = tl;
  </script>
</template>
'''
open("compositions/info.html", "w").write(out)
print("Info-Clips", len(items))
