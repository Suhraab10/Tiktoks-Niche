# Video 49: FOLG-MIR-Button, Karten, Kommentar-Frage + Folgen → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
items, tl = [], []
def clip(i, s, e, inner, style="", tr=0):
    items.append(f'    <div id="{i}" class="clip box" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="{tr}" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
# Stempel / Karten
def stamp(i, t0, t1, txt, cls=""):
    items.append(f'    <div id="{i}" class="clip stamp" data-start="{t0:.2f}" data-duration="{t1 - t0:.2f}" data-track-index="4"><span class="{cls}">{txt}</span></div>')
    tl.append(f'    tl.fromTo("#{i} span", {{ scale: 3, opacity: 0, rotation: -4 }}, {{ scale: 1, opacity: 1, rotation: -10, duration: 0.18, ease: "power4.in" }}, {t0:.2f}); tl.to("#{i}", {{ opacity: 0, duration: 0.12 }}, {t1 - 0.13:.2f});')
# 4. Wand: Abo-Button + Like-Herz, nur während der eingefrorenen Stadt
A0, A1 = T["abo"] + 0.25, T["warb"] - 0.05
clip("abo", A0, A1, '<div class="sub"><span class="bell">🔔</span> ABONNIEREN</div><div class="like"><span class="heart">❤️</span> LIKE</div>', "top:250px;", 5)
tl.append(f'    tl.to("#abo .bell", {{ rotation: 20, duration: 0.08, yoyo: true, repeat: 7 }}, {A0 + 0.5:.2f});')
tl.append(f'    tl.fromTo("#abo .like", {{ scale: 0.4, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "back.out(3)" }}, {A0 + 1.2:.2f}); tl.to("#abo .heart", {{ scale: 1.35, duration: 0.15, yoyo: true, repeat: 3 }}, {A0 + 1.6:.2f});')
A = T["frage"] + 2.4
clip("frage", A, E, '<div class="ask">Welche Zahl steht über deinem Kopf? 🤔<br><small>💬 Schreib\'s in die Kommentare!</small></div><div class="sub"><span class="bell">🔔</span> FOLGEN</div><div class="handle">@Knobelgedanken</div><div id="tap" class="tap">👆</div>', "top:230px;", 6)
tl.append(f'    tl.fromTo("#tap", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: 0, duration: 0.3 }}, {A + 1.2:.2f}); tl.to("#tap", {{ scale: 0.8, duration: 0.1, yoyo: true, repeat: 1 }}, {A + 1.6:.2f});')
tl.append(f'    tl.to("#frage .sub", {{ backgroundColor: "#3a3a44", duration: 0.1 }}, {A + 1.65:.2f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; font-family: "Lilita One", "Emoji", sans-serif; color: #fff; }}
    .box {{ position: absolute; left: 90px; width: 900px; display: flex; flex-direction: column; align-items: center; text-align: center; }}
    .hud {{ position: absolute; left: 44px; top: 170px; display: flex; align-items: center; gap: 12px; padding: 10px 28px 12px 18px; border-radius: 34px; background: rgba(8,10,24,.8); border: 4px solid #ffcf3a; box-shadow: 0 0 24px rgba(255,207,58,.55); font-size: 60px; }}
    .hud .ic {{ font-family: "Emoji"; font-size: 52px; }}
    .hud .cnt {{ position: relative; width: 210px; height: 70px; color: #ffcf3a; -webkit-text-stroke: 7px #000; paint-order: stroke fill; }}
    .hud .cnt span {{ position: absolute; right: 0; top: 0; line-height: 70px; }}
    .hud .of {{ font-size: 44px; color: #fff; -webkit-text-stroke: 6px #000; paint-order: stroke fill; }}
    .plus {{ position: absolute; left: 330px; top: 270px; font-size: 96px; color: #39ff88; -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 0 30px rgba(57,255,136,.9); }}
    .stamp {{ position: absolute; inset: 0; display: flex; align-items: flex-start; justify-content: center; }}
    .stamp span {{ margin-top: 330px; font-size: 140px; color: #ff2d3f; padding: 6px 40px; border: 14px solid #ff2d3f; border-radius: 26px; background: rgba(255,255,255,.88); -webkit-text-stroke: 4px #7a0010; paint-order: stroke fill; box-shadow: 0 10px 0 rgba(0,0,0,.35); }}
    .stamp span.g {{ color: #18b04a; border-color: #18b04a; -webkit-text-stroke: 4px #0a4a1e; font-size: 150px; }}
    .stamp span.f {{ font-size: 92px; color: #fff3d6; border-color: #fff3d6; background: rgba(40,30,20,.72); -webkit-text-stroke: 3px #3a2a10; }}
    .rule {{ font-size: 70px; padding: 12px 36px; border-radius: 26px; background: #e2232b; -webkit-text-stroke: 6px #000; paint-order: stroke fill; box-shadow: 0 0 34px rgba(255,40,60,.75); }}
    .ask {{ font-size: 62px; line-height: 1.15; padding: 18px 30px; border-radius: 26px; background: rgba(8,6,24,.8); -webkit-text-stroke: 6px #000; paint-order: stroke fill; margin-bottom: 26px; }}
    .ask small {{ font-size: 50px; color: #ffe11a; }}
    .sub {{ display: flex; align-items: center; gap: 18px; font-size: 92px; padding: 18px 56px; border-radius: 30px; background: #e0182a; box-shadow: 0 0 50px rgba(255,40,60,.85); }}
    .bell {{ font-family: "Emoji"; display: inline-block; }}
    .like {{ display: flex; align-items: center; gap: 14px; margin-top: 22px; font-size: 80px; padding: 14px 48px; border-radius: 30px; background: #ffffff; color: #e0182a; -webkit-text-stroke: 0; box-shadow: 0 0 40px rgba(255,80,120,.8); }}
    .heart {{ font-family: "Emoji"; display: inline-block; }}
    .handle {{ margin-top: 14px; font-size: 54px; -webkit-text-stroke: 7px #000; paint-order: stroke fill; }}
    .tap {{ font-family: "Emoji"; font-size: 120px; margin-top: -40px; margin-left: 300px; }}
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
