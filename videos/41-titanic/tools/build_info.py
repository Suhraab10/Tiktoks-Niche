# Video 41: Uhr oben links (Bordzeit), Info-Karten (Rettungsboote, Wasser −2 °C, Kälte, Tote), Ende mit Frage + Folgen → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
items, tl = [], []
def clip(i, s, e, inner, style="", cls="box"):
    items.append(f'    <div id="{i}" class="clip {cls}" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
# Bordzeit
HOOK = round(json.load(open("tools/_timing.json"))["seg"][0][-1][2] + 0.45, 2)
CL = [(HOOK, "23:39"), (T["schramm"], "23:40"), (T["sinkt"], "00:45"), (T["schraeg"], "01:50"), (T["bricht"], "02:17"), (T["wasser"], "02:20"), (T["haende"], "02:30"), (T["carp"], "04:10")]
for k, (s, txt) in enumerate(CL):
    e = CL[k + 1][0] if k + 1 < len(CL) else T["tote"]
    items.append(f'    <div id="ck{k}" class="clip clock" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="1"><span class="ic">🕰️</span><span>{txt}</span></div>')
    tl.append(f'    tl.fromTo("#ck{k} span:last-child", {{ y: -30, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.25, ease: "back.out(2)" }}, {s:.2f});')
tl.append(f'    tl.fromTo("#ck0", {{ opacity: 0, x: -200 }}, {{ opacity: 1, x: 0, duration: 0.35, ease: "back.out(2)" }}, {HOOK});')
# Karten
clip("std", T["sinkt"] + 0.05, T["sinkt"] + 1.9, '<div class="banner dark">⏳ 1 STUNDE SPÄTER</div>', "top:330px;")
clip("boote", T["boote"] + 0.25, T["sos"] - 0.05, '<div class="facts"><div><b>2.224</b><br>an Bord</div><div class="vs">vs</div><div><b>1.178</b><br>Plätze in Booten</div></div>', "top:300px;")
clip("sos", T["fern"] + 0.1, T["frauen"] - 0.05, '<div class="pill ice">📡 Carpathia: 4 Stunden entfernt</div>', "top:330px;")
clip("temp", T["wasser"] + 0.4, T["heck"] - 0.1, '<div class="pill ice">🌡️ Wasser: −2 °C</div>', "top:330px;")
clip("kalt", T["haende"] + 0.3, T["still"] - 0.1, '<div class="pill ice">⏱️ Nach 15–30 Minuten: erfroren</div>', "top:330px;")
clip("tote", T["tote"] + 0.3, T["frage"] - 0.05, '<div class="banner red">🕯️ über 1.500 Tote</div>', "top:330px;")
# Ende: Frage + Folgen
A = T["frage"] + 0.2
clip("frage", A, E, '<div class="ask">💬 Schreib\'s in die Kommentare!</div><div class="sub"><span class="bell">🔔</span> FOLGEN</div><div class="handle">@Knobelgedanken</div><div id="tap" class="tap">👆</div>', "top:250px;")
tl.append(f'    tl.fromTo("#tap", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: 0, duration: 0.3 }}, {A + 1.2:.2f}); tl.to("#tap", {{ scale: 0.8, duration: 0.1, yoyo: true, repeat: 1 }}, {A + 1.6:.2f});')
tl.append(f'    tl.to("#frage .sub", {{ backgroundColor: "#3a3a44", duration: 0.1 }}, {A + 1.65:.2f});')
tl.append(f'    tl.to("#frage .bell", {{ rotation: 20, duration: 0.08, yoyo: true, repeat: 7 }}, {A + 1.75:.2f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; font-family: "Lilita One", "Emoji", sans-serif; color: #fff; }}
    .box {{ position: absolute; left: 90px; width: 900px; display: flex; flex-direction: column; align-items: center; text-align: center; }}
    .clock {{ position: absolute; left: 44px; top: 170px; display: flex; align-items: center; gap: 12px; padding: 8px 26px 10px 16px; border-radius: 30px; background: rgba(6,8,18,.72); border: 3px solid #d8b864; box-shadow: 0 0 20px rgba(216,184,100,.45); font-size: 56px; }}
    .clock .ic {{ font-family: "Emoji"; font-size: 48px; }}
    .clock span:last-child {{ display: inline-block; color: #ffe9a8; letter-spacing: 2px; }}
    .pill {{ padding: 14px 30px; border-radius: 40px; background: rgba(8,6,24,.75); font-size: 56px; }}
    .pill.ice {{ border: 4px solid #8fe3ff; box-shadow: 0 0 30px rgba(120,220,255,.8); }}
    .banner {{ font-size: 70px; padding: 18px 34px; border-radius: 26px; -webkit-text-stroke: 7px #000; paint-order: stroke fill; }}
    .banner.dark {{ background: rgba(10,12,24,.85); border: 4px solid #d8b864; font-size: 64px; }}
    .banner.red {{ background: rgba(140,14,28,.9); box-shadow: 0 0 40px rgba(255,40,60,.7); }}
    .banner.green {{ background: rgba(20,130,60,.9); box-shadow: 0 0 40px rgba(60,255,120,.7); }}
    .facts {{ display: flex; align-items: center; gap: 24px; padding: 20px 34px; border-radius: 30px; background: rgba(8,6,24,.78); border: 4px solid #ff3347; box-shadow: 0 0 30px rgba(255,50,70,.6); font-size: 40px; line-height: 1.05; }}
    .facts b {{ font-size: 92px; color: #ffe11a; -webkit-text-stroke: 7px #000; paint-order: stroke fill; }}
    .facts .vs {{ font-size: 50px; color: #ff6b78; }}
    .ask {{ font-size: 64px; padding: 16px 30px; border-radius: 26px; background: rgba(8,6,24,.8); -webkit-text-stroke: 6px #000; paint-order: stroke fill; margin-bottom: 26px; }}
    .sub {{ display: flex; align-items: center; gap: 18px; font-size: 92px; padding: 18px 56px; border-radius: 30px; background: #e0182a; box-shadow: 0 0 50px rgba(255,40,60,.85); }}
    .bell {{ font-family: "Emoji"; display: inline-block; }}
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
