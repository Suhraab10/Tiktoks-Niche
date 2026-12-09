# Video 42: Freiheitspunkte-HUD, Strafen-Stempel, FREI!-Karte, Kommentar-Frage + Folgen → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
items, tl = [], []
def clip(i, s, e, inner, style="", tr=0):
    items.append(f'    <div id="{i}" class="clip box" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="{tr}" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
# Punkte-HUD (oben links) von „Aber ich war anders“ bis „Endlich frei“
H0, H1 = T["anders"], T["mayor"]
steps = [(H0, 0), (T["abwasch"] + 0.4, 1000), (T["gehalt"] + 0.4, 2500), (T["binden"] + 0.15, 5000), (T["notruf"] + 0.15, 6500), (T["selbst"] + 0.15, 8000), (T["voll"] + 0.1, 10000)]
spans = "".join(f'<span id="pv{k}">{v:,}'.replace(",", ".") + "</span>" for k, (_, v) in enumerate(steps))
items.append(f'    <div id="hud" class="clip hud" data-start="{H0:.2f}" data-duration="{H1 - H0:.2f}" data-track-index="1"><span class="ic">🔓</span><div class="cnt">{spans}</div><span class="of">/ 10.000</span></div>')
tl.append(f'    tl.fromTo("#hud", {{ opacity: 0, x: -300 }}, {{ opacity: 1, x: 0, duration: 0.3, ease: "power3.out" }}, {H0:.2f}); tl.to("#hud", {{ opacity: 0, duration: 0.15 }}, {H1 - 0.16:.2f});')
for k, (t0, v) in enumerate(steps):
    tl.append(f'    tl.set("#pv{k}", {{ opacity: 0 }}, 0); tl.set("#pv{k}", {{ opacity: 1 }}, {t0:.2f});' + (f' tl.set("#pv{k - 1}", {{ opacity: 0 }}, {t0:.2f});' if k else ""))
    if k:
        tl.append(f'    tl.fromTo("#pv{k}", {{ scale: 1.6 }}, {{ scale: 1, duration: 0.3, ease: "back.out(3)" }}, {t0:.2f});')
        pid = f"plus{k}"; items.append(f'    <div id="{pid}" class="clip plus" data-start="{t0:.2f}" data-duration="0.9" data-track-index="{2 + k % 2}">+' + f'{v - steps[k - 1][1]:,}'.replace(',', '.') + '</div>')
        tl.append(f'    tl.fromTo("#{pid}", {{ opacity: 0, y: 40, scale: 0.5 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.22, ease: "back.out(3)" }}, {t0:.2f}); tl.to("#{pid}", {{ opacity: 0, y: -60, duration: 0.3 }}, {t0 + 0.58:.2f});')
tl.append(f'    tl.to("#hud", {{ borderColor: "#39ff88", boxShadow: "0 0 40px rgba(57,255,136,.9)", duration: 0.2 }}, {T["voll"] + 0.1:.2f});')
# Strafen-Stempel
for i, key, txt, end in [("st15", "j15", "15 JAHRE", "onkel"), ("st20", "j20", "20 JAHRE", "opa"), ("stl", "lebens", "LEBENSLÄNGLICH", "anders"), ("stm", "minus", "−5.000", "bruder")]:
    t0 = T[key] + 0.05; t1 = T[end]
    items.append(f'    <div id="{i}" class="clip stamp" data-start="{t0:.2f}" data-duration="{t1 - t0:.2f}" data-track-index="4"><span>{txt}</span></div>')
    tl.append(f'    tl.fromTo("#{i} span", {{ scale: 3, opacity: 0, rotation: -4 }}, {{ scale: 1, opacity: 1, rotation: -10, duration: 0.18, ease: "power4.in" }}, {t0:.2f}); tl.to("#{i}", {{ opacity: 0, duration: 0.12 }}, {t1 - 0.13:.2f});')
# FREI!
F0 = T["frei"]
items.append(f'    <div id="frei" class="clip stamp" data-start="{F0:.2f}" data-duration="{T["mayor"] - F0:.2f}" data-track-index="4"><span class="g">FREI! 🔓</span></div>')
tl.append(f'    tl.fromTo("#frei span", {{ scale: 0.2, opacity: 0, rotation: 8 }}, {{ scale: 1, opacity: 1, rotation: -6, duration: 0.3, ease: "back.out(3)" }}, {F0:.2f}); tl.to("#frei", {{ opacity: 0, duration: 0.12 }}, {T["mayor"] - 0.13:.2f});')
# Regel-Karten
clip("rg1", T["r1"], T["r2"] - 0.05, '<div class="rule">📜 REGEL 1</div>', "top:300px;", 5)
clip("rg3", T["r3"], T["notall"] - 0.05, '<div class="rule">📜 REGEL 3</div>', "top:300px;", 5)
clip("rg2", T["r2"], T["r3"] - 0.05, '<div class="rule">📜 REGEL 2</div>', "top:300px;", 5)
# Ende: Frage + Folgen + Handle
A = T["frage"] + 0.2
clip("frage", A, E, '<div class="ask">Wie viele Punkte hättest du? 🤔<br><small>💬 Schreib\'s in die Kommentare!</small></div><div class="sub"><span class="bell">🔔</span> FOLGEN</div><div class="handle">@Knobelgedanken</div><div id="tap" class="tap">👆</div>', "top:230px;", 6)
tl.append(f'    tl.fromTo("#tap", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: 0, duration: 0.3 }}, {A + 1.2:.2f}); tl.to("#tap", {{ scale: 0.8, duration: 0.1, yoyo: true, repeat: 1 }}, {A + 1.6:.2f});')
tl.append(f'    tl.to("#frage .sub", {{ backgroundColor: "#3a3a44", duration: 0.1 }}, {A + 1.65:.2f});')
tl.append(f'    tl.to("#frage .bell", {{ rotation: 20, duration: 0.08, yoyo: true, repeat: 7 }}, {A + 1.75:.2f});')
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
    .rule {{ font-size: 70px; padding: 12px 36px; border-radius: 26px; background: #e2232b; -webkit-text-stroke: 6px #000; paint-order: stroke fill; box-shadow: 0 0 34px rgba(255,40,60,.75); }}
    .ask {{ font-size: 62px; line-height: 1.15; padding: 18px 30px; border-radius: 26px; background: rgba(8,6,24,.8); -webkit-text-stroke: 6px #000; paint-order: stroke fill; margin-bottom: 26px; }}
    .ask small {{ font-size: 50px; color: #ffe11a; }}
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
