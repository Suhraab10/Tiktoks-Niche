# Video 10: Countdown 3-2-1 + PUFF, Zeitsprung-Karten, Kommentar-Frage + Abo → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]
items, tl = [], []
def clip(i, s, e, inner, style=""):
    items.append(f'    <div id="{i}" class="clip box" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
# Countdown 3-2-1 → PUFF
for k, n in enumerate(["3", "2", "1"]):
    t0 = T["count"] + k * 0.75
    items.append(f'    <div id="cd{k}" class="clip cd" data-start="{t0:.2f}" data-duration="0.75" data-track-index="1"><div class="ring"></div><span>{n}</span></div>')
    tl.append(f'    tl.fromTo("#cd{k} span", {{ scale: 2.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.22, ease: "back.out(2.4)" }}, {t0:.2f}); tl.to("#cd{k} span", {{ scale: 0.7, opacity: 0, duration: 0.15 }}, {t0 + 0.58:.2f});')
    tl.append(f'    tl.fromTo("#cd{k} .ring", {{ scale: 0.4, opacity: 1 }}, {{ scale: 1.6, opacity: 0, duration: 0.7, ease: "power2.out" }}, {t0:.2f});')
P = T["poof"]
items.append(f'    <div id="puff" class="clip cd puff" data-start="{P:.2f}" data-duration="0.9" data-track-index="1"><span>PUFF!</span></div>')
tl.append(f'    tl.fromTo("#puff span", {{ scale: 0.3, opacity: 0, rotation: -12 }}, {{ scale: 1, opacity: 1, rotation: -6, duration: 0.25, ease: "back.out(3)" }}, {P:.2f}); tl.to("#puff span", {{ scale: 1.3, opacity: 0, duration: 0.25 }}, {P + 0.62:.2f});')
# Zeitsprung-Karten
for k, (key, big, small) in enumerate([("y1", "1 JAHR", "SPÄTER"), ("y10", "10 JAHRE", "SPÄTER"), ("y25", "25 JAHRE", "SPÄTER")]):
    t0 = T[key]; t1 = t0 + 1.25
    items.append(f'    <div id="yr{k}" class="clip yr" data-start="{t0:.2f}" data-duration="{t1 - t0:.2f}" data-track-index="2"><div class="yb">{big}</div><div class="ys">{small}</div></div>')
    tl.append(f'    tl.fromTo("#yr{k}", {{ opacity: 0, x: -500, skewX: -18 }}, {{ opacity: 1, x: 0, skewX: 0, duration: 0.3, ease: "power3.out" }}, {t0:.2f}); tl.to("#yr{k}", {{ opacity: 0, x: 500, skewX: 18, duration: 0.25, ease: "power3.in" }}, {t1 - 0.26:.2f});')
# ERROR-Glitch nach dem Crash
E0 = T["crash"] + 0.05
items.append(f'    <div id="err" class="clip box" data-start="{E0:.2f}" data-duration="1.45" data-track-index="3" style="top:330px;"><div class="banner red">⚠️ ERROR 404<br><span style="font-size:48px">MÄNNER NICHT GEFUNDEN</span></div></div>')
tl.append(f'    tl.fromTo("#err", {{ opacity: 0, x: -40, skewX: 25 }}, {{ opacity: 1, x: 0, skewX: 0, duration: 0.12 }}, {E0:.2f}); tl.to("#err", {{ x: 18, duration: 0.04, yoyo: true, repeat: 5 }}, {E0 + 0.15:.2f}); tl.to("#err", {{ opacity: 0, duration: 0.1 }}, {E0 + 1.33:.2f});')
# Kommentar-Frage am Ende
Q = T["schuld"] + 2.2
clip("frage", Q, T["ende"], '<div class="ask">Team Männer 🙋‍♂️ oder Team ohne 🙅‍♀️?<br><small>Schreib\'s in die Kommis 👇</small></div>', "top:300px;")
# Abo-Button
A = T["schuld"] + 2.8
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
    .cd {{ position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }}
    .cd span {{ font-size: 420px; color: #fff; -webkit-text-stroke: 22px #000; paint-order: stroke fill; text-shadow: 0 0 60px rgba(255,80,180,.95), 0 14px 0 rgba(0,0,0,.6); margin-top: -380px; }}
    .cd .ring {{ position: absolute; width: 560px; height: 560px; border-radius: 50%; border: 18px solid #ff5fc8; box-shadow: 0 0 60px #ff2bd6; margin-top: -380px; }}
    .puff span {{ font-size: 230px; color: #ffe11a; text-shadow: 0 0 70px rgba(255,120,220,1), 0 14px 0 rgba(0,0,0,.6); }}
    .yr {{ position: absolute; left: 0; right: 0; top: 520px; display: flex; flex-direction: column; align-items: center; }}
    .yb {{ font-size: 170px; line-height: .95; color: #fff; -webkit-text-stroke: 16px #000; paint-order: stroke fill; text-shadow: 0 0 50px rgba(80,170,255,.95), 0 12px 0 rgba(0,0,0,.6); }}
    .ys {{ font-size: 90px; color: #ffe11a; -webkit-text-stroke: 12px #000; paint-order: stroke fill; letter-spacing: 12px; }}
    .ask {{ font-size: 64px; line-height: 1.15; padding: 26px 34px; border-radius: 30px; background: rgba(10,8,30,.78); border: 4px solid #ff5fc8; box-shadow: 0 0 40px rgba(255,60,200,.7); }}
    .ask small {{ font-size: 50px; color: #ffe11a; }}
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
