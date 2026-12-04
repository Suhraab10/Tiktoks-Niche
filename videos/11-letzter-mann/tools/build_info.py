# Video 11: Eilmeldungs-Bauchbinde, Handy mit Nachrichten-Flut, TAG-3-Karte, Kommentar-Frage + Abo → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]
items, tl = [], []
def clip(i, s, e, inner, style=""):
    items.append(f'    <div id="{i}" class="clip box" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
import json as _j
TALK_E = T["ende"] - 2.8
# Eilmeldungs-Bauchbinde (wie im Fernsehen)
N0 = T["news"] + 0.3; N1 = T["ich"] + 1.2
items.append(f'    <div id="lt" class="clip lt" data-start="{N0:.2f}" data-duration="{N1 - N0:.2f}" data-track-index="1"><div class="ltl">EILMELDUNG</div><div class="ltr">LETZTER MANN DER WELT GEFUNDEN – ER IST SINGLE</div></div>')
tl.append(f'    tl.fromTo("#lt", {{ x: -1100 }}, {{ x: 0, duration: 0.35, ease: "power3.out" }}, {N0:.2f}); tl.to("#lt", {{ x: 1100, duration: 0.25, ease: "power3.in" }}, {N1 - 0.26:.2f});')
tl.append(f'    tl.fromTo("#lt .ltl", {{ backgroundColor: "#ff2a3f" }}, {{ backgroundColor: "#a5121f", duration: 0.25, repeat: 9, yoyo: true }}, {N0:.2f});')
# Handy mit Nachrichten-Flut
H0 = T["handy"] - 0.15; H1 = T["tuff"] - 0.05
msgs = ["Heirate mich!! 💍", "Bist du noch single? 😍", "Date heute Abend??", "Ich bin 5 Min entfernt 🏃‍♀️", "Meine Mama will dich kennenlernen", "❤️❤️❤️❤️❤️", "Antwortest du bitte?!", "Ich hab Kuchen gebacken 🎂"]
bub = "".join(f'<div id="m{k}" class="msg">{m}</div>' for k, m in enumerate(msgs))
items.append(f'    <div id="ph" class="clip ph" data-start="{H0:.2f}" data-duration="{H1 - H0:.2f}" data-track-index="2"><div class="phone"><div class="notch"></div><div class="badge"><span id="cnt">0</span></div><div class="list">{bub}</div></div><div id="hearts" class="hearts">💌 💕 💍 😍 💌 ❤️</div></div>')
tl.append(f'    tl.fromTo("#ph .phone", {{ y: 900, rotation: 8 }}, {{ y: 0, rotation: -4, duration: 0.4, ease: "back.out(1.6)" }}, {H0:.2f}); tl.to("#ph .phone", {{ y: 1000, rotation: 10, duration: 0.3, ease: "power2.in" }}, {H1 - 0.3:.2f});')
for k in range(len(msgs)):
    tt = H0 + 0.35 + k * 0.28
    tl.append(f'    tl.fromTo("#m{k}", {{ opacity: 0, scale: 0.4, x: 80 }}, {{ opacity: 1, scale: 1, x: 0, duration: 0.18, ease: "back.out(2.5)" }}, {tt:.2f});')
tl.append(f'    tl.to("#ph .phone", {{ x: 10, duration: 0.04, repeat: 40, yoyo: true, ease: "none" }}, {H0 + 0.5:.2f});')
tl.append(f'    {{ const o = {{ v: 0 }}; tl.to(o, {{ v: 10000, duration: {H1 - H0 - 0.9:.2f}, ease: "power2.in", onUpdate: () => {{ document.querySelector("#cnt").textContent = Math.round(o.v).toLocaleString("de-DE") + (o.v > 9999 ? "+" : ""); }} }}, {H0 + 0.4:.2f}); }}')
tl.append(f'    tl.fromTo("#hearts", {{ opacity: 0, y: 60, scale: 0.6 }}, {{ opacity: 1, y: -260, scale: 1.2, duration: 1.4, ease: "power1.out" }}, {H0 + 1.0:.2f}); tl.to("#hearts", {{ opacity: 0, duration: 0.3 }}, {H0 + 2.3:.2f});')
# TAG 3 im Versteck
D0 = T["vers"] + 0.15
clip("tag", D0, D0 + 1.7, '<div class="banner dark">🕯️ TAG 3 IM VERSTECK</div>', "top:300px;")
# Kommentar-Frage am Ende
Q = TALK_E + 0.15
clip("frage", Q, T["ende"], '<div class="ask">Traum 😍 oder Ruhe 😴?<br><small>Schreib\'s in die Kommis 👇</small></div>', "top:300px;")
# Abo-Button
A = TALK_E + 0.75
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
    .lt {{ position: absolute; left: 40px; right: 40px; top: 1280px; display: flex; font-family: "Lilita One"; box-shadow: 0 10px 30px rgba(0,0,0,.5); }}
    .ltl {{ background: #d81e3a; padding: 14px 22px; font-size: 46px; }}
    .ltr {{ flex: 1; background: #0b1c3d; padding: 14px 20px; font-size: 34px; line-height: 1.15; color: #fff; display: flex; align-items: center; }}
    .ph {{ position: absolute; inset: 0; }}
    .phone {{ position: absolute; left: 230px; top: 330px; width: 620px; height: 1040px; border-radius: 70px; background: #0d0f14; border: 14px solid #2b2e35; box-shadow: 0 30px 80px rgba(0,0,0,.6); overflow: hidden; }}
    .notch {{ position: absolute; left: 210px; top: 14px; width: 170px; height: 38px; border-radius: 20px; background: #000; }}
    .badge {{ position: absolute; right: 30px; top: 70px; background: #ff2a3f; border-radius: 40px; padding: 8px 26px; font-size: 54px; box-shadow: 0 0 30px rgba(255,40,60,.8); }}
    .list {{ position: absolute; left: 26px; right: 26px; top: 170px; display: flex; flex-direction: column; gap: 16px; }}
    .msg {{ font-family: "Lilita One", "Emoji"; font-size: 40px; color: #111; background: #f2f2f6; border-radius: 30px; padding: 16px 24px; align-self: flex-start; box-shadow: 0 4px 10px rgba(0,0,0,.3); }}
    .msg:nth-child(odd) {{ background: #ffd1e6; }}
    .hearts {{ position: absolute; left: 0; right: 0; top: 1100px; text-align: center; font-family: "Emoji"; font-size: 110px; }}
    .banner.dark {{ background: rgba(10,8,6,.82); box-shadow: 0 0 30px rgba(255,180,80,.5); font-size: 64px; }}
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
