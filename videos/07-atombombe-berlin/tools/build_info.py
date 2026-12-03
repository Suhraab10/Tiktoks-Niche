# Video 07: Info-Einblendungen (Ort, 800 KT, Hiroshima-Vergleich, Größe, Tipps, Abo-Button) → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]
items, tl = [], []
def clip(i, s, e, inner, style=""):
    items.append(f'    <div id="{i}" class="clip box" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
# Ort
clip("loc", T["dive"] + 0.1, T["hoch"] - 0.05, '<div class="pill">📍 Alexanderplatz, Berlin</div>', "top:250px;")
# 800 KT
clip("kt", T["kt"] + 0.05, T["hiro"], '<div class="big">800 KT</div><div class="small">= 800.000 Tonnen TNT</div>', "top:250px;")
# Hiroshima-Raster (kompakt, oben)
icons = "".join(f'<span id="hi{k}" class="ic{" first" if k == 0 else ""}">💣</span>' for k in range(54))
clip("hiro", T["hiro"] + 0.05, T["panik"] - 0.05, f'<div class="small">1 💣 = Hiroshima (15 KT)</div><div class="grid">{icons}</div><div id="x53" class="big y">× 53</div>', "top:200px;")
for k in range(1, 54):
    tl.append(f'    tl.fromTo("#hi{k}", {{ opacity: 0, scale: 0 }}, {{ opacity: 1, scale: 1, duration: 0.12, ease: "back.out(3)" }}, {T["hiro"] + 0.45 + k * 0.022:.3f});')
tl.append(f'    tl.fromTo("#x53", {{ opacity: 0, scale: 2.4 }}, {{ opacity: 1, scale: 1, duration: 0.25, ease: "power3.out" }}, {T["hiro"] + 0.5 + 53 * 0.022:.2f});')
# Tipps
clip("no", T["geh"] + 0.25, T["leg"] - 0.05, '<div class="banner red">❌ NICHT ANS FENSTER!</div>', "top:340px;")
tl.append(f'    tl.to("#no", {{ x: 10, duration: 0.05, repeat: 5, yoyo: true }}, {T["geh"] + 0.55:.2f});')
clip("yes", T["leg"] + 0.1, T["spaeter"] - 0.05, '<div class="banner green">✅ HINLEGEN &amp; KOPF SCHÜTZEN</div>', "top:340px;")
clip("tim", T["spaeter"] + 0.05, T["bunker"] - 0.05, '<div class="pill">⏱ In 15 km: Druckwelle nach ca. 40 Sekunden</div>', "top:340px;")
# Bunker: nur für Abonnenten
clip("only", T["aber"] + 0.1, T["sec"] - 0.05, '<div class="banner red">🔒 NUR FÜR ABONNENTEN</div>', "top:300px;")
clip("ok", T["okay"] - 0.05, T["rein"], '<div class="banner green">✅ ABONNIERT – REIN!</div>', "top:300px;")
# Abo-Button
clip("abo", T["rein"] + 0.2, T["ende"], '<div class="sub"><span class="bell">🔔</span> ABONNIEREN</div><div id="tap" class="tap">👆</div>', "top:300px;")
tl.append(f'    tl.fromTo("#tap", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: 0, duration: 0.3 }}, {T["rein"] + 0.8:.2f}); tl.to("#tap", {{ scale: 0.8, duration: 0.1, yoyo: true, repeat: 1 }}, {T["rein"] + 1.2:.2f});')
tl.append(f'    tl.to("#abo .sub", {{ backgroundColor: "#3a3a44", duration: 0.1 }}, {T["rein"] + 1.25:.2f});')
tl.append(f'    tl.to("#abo .bell", {{ rotation: 20, duration: 0.08, yoyo: true, repeat: 7 }}, {T["rein"] + 1.35:.2f});')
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
