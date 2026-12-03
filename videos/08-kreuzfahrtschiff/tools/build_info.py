# Video 08: Lebensleiste oben links + Info-Karten (Wassertemperatur, 1-10-1-Regel, Abo) → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]
items, tl = [], []
def clip(i, s, e, inner, style=""):
    items.append(f'    <div id="{i}" class="clip box" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
# Lebensleiste
S0 = T["splash"] + 0.5
items.append(f'    <div id="life" class="clip" data-start="{S0:.2f}" data-duration="{T["ende"] - S0:.2f}" data-track-index="1"><span class="heart" id="heart">❤️</span><div class="bar"><div class="fill" id="fill"></div></div><div class="lab">LEBEN</div></div>')
tl.append(f'    tl.fromTo("#life", {{ opacity: 0, x: -200 }}, {{ opacity: 1, x: 0, duration: 0.35, ease: "back.out(2)" }}, {S0:.2f});')
K = [(S0, 100), (T["regel"], 82), (T["eng"], 60), (T["hilfe"], 45), (T["ring"], 35), (T["welle"], 25), (T["nein"], 12), (T["sahur"], 5), (T["meer"], 4)]
col = lambda v: "#39e05a" if v > 55 else "#ffd21a" if v > 25 else "#ff2a3a"
tl.append(f'    tl.set("#fill", {{ width: "100%", backgroundColor: "#39e05a" }}, {S0:.2f});')
for (t0, v0), (t1, v1) in zip(K, K[1:]):
    tl.append(f'    tl.to("#fill", {{ width: "{v1}%", backgroundColor: "{col(v1)}", duration: {t1 - t0:.2f}, ease: "none" }}, {t0:.2f});')
P0 = T["welle"]
tl.append(f'    tl.to("#life", {{ scale: 1.06, duration: 0.25, yoyo: true, repeat: {int((T["weg"] - P0) / 0.25) // 2 * 2 - 1}, ease: "sine.inOut", transformOrigin: "left center" }}, {P0:.2f});')
tl.append(f'    tl.to("#heart", {{ scale: 1.3, duration: 0.2, yoyo: true, repeat: {int((T["weg"] - P0) / 0.2) // 2 * 2 - 1} }}, {P0:.2f});')
R = T["weg"] + 0.2
tl.append(f'    tl.to("#fill", {{ width: "100%", backgroundColor: "#ffcf3a", duration: 0.9, ease: "power2.out" }}, {R:.2f});')
tl.append(f'    tl.to("#life .bar", {{ boxShadow: "0 0 34px rgba(255,210,80,1)", duration: 0.4 }}, {R:.2f});')
# Karten
clip("temp", T["look"] + 0.6, T["schiff"] - 0.1, '<div class="pill">🌡️ Wasser: 8 °C</div>', "top:330px;")
clip("r1", T["minute"] - 0.05, T["eng"] - 0.05, '<div class="rule"><div><b>1</b> Min<br>Kälteschock</div><div><b>10</b> Min<br>Kraft</div><div><b>1</b> Std<br>bewusstlos</div></div>', "top:330px;")
clip("ring", T["ring"] + 0.15, T["kraft"] - 0.05, '<div class="banner green">🛟 RETTUNGSRING!</div>', "top:330px;")
clip("lost", T["nein"] - 0.05, T["leer"] - 0.05, '<div class="banner red">❌ RING WEG</div>', "top:330px;")
tl.append(f'    tl.to("#lost", {{ x: 10, duration: 0.05, repeat: 5, yoyo: true }}, {T["nein"] + 0.3:.2f});')
# Abo-Button
A = T["folg"] - 0.1
clip("abo", A, T["ende"], '<div class="sub"><span class="bell">🔔</span> FOLGEN</div><div id="tap" class="tap">👆</div>', "top:330px;")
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
