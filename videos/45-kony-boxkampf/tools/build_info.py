# Video 45: LIVE-HUD, Runde/Zählen-Stempel, VS-Karte, Frage + Teil 2 + Folgen → compositions/info.html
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
# LIVE-HUD mit Zuschauerzahl
H0, H1 = T["chat"], T["views"] + 0.85
steps = [(H0, "12"), (T["chat"] + 1.0, "8.400"), (T["null"], "310.000"), (T["null"] + 0.8, "1.200.000"), (T["views"] + 0.05, "2.000.000")]
spans = "".join(f'<span id="pv{k}">{v}</span>' for k, (_, v) in enumerate(steps))
items.append(f'    <div id="hud" class="clip hud" data-start="{H0:.2f}" data-duration="{H1 - H0:.2f}" data-track-index="1"><span class="live">LIVE</span><span class="ic">👁</span><div class="cnt">{spans}</div></div>')
tl.append(f'    tl.fromTo("#hud", {{ opacity: 0, x: -300 }}, {{ opacity: 1, x: 0, duration: 0.3, ease: "power3.out" }}, {H0:.2f}); tl.to("#hud", {{ opacity: 0, duration: 0.15 }}, {H1 - 0.16:.2f});')
for k, (t0, v) in enumerate(steps):
    tl.append(f'    tl.set("#pv{k}", {{ opacity: 0 }}, 0); tl.set("#pv{k}", {{ opacity: 1 }}, {t0:.2f});' + (f' tl.set("#pv{k - 1}", {{ opacity: 0 }}, {t0:.2f}); tl.fromTo("#pv{k}", {{ scale: 1.5 }}, {{ scale: 1, duration: 0.3, ease: "back.out(3)" }}, {t0:.2f});' if k else ""))
stamp("r1", T["freiE"] + 0.05, T["freiE"] + 1.5, "RUNDE 1 🥊")
stamp("r2", T["guckt"] + 0.05, T["guckt"] + 1.2, "RUNDE 2 🔔")
stamp("ko", T["boden"] + 0.5, T["zahl"], "K.O.?!")
# REC-Rahmen: Handy-Aufnahmen (Statement des Tätowierers, Gimble Walk)
for i, (a, b) in enumerate([(T["tnull"], (T["tnull"] + T["ring"]) / 2 + 0.3), (T["filmt"], T["haken"])]):
    items.append(f'    <div id="rec{i}" class="clip rec" data-start="{a:.2f}" data-duration="{b - a:.2f}" data-track-index="7"><span class="dot"></span>REC</div>')
    tl.append(f'    tl.to("#rec{i} .dot", {{ opacity: 0.15, duration: 0.3, yoyo: true, repeat: 9 }}, {a:.2f});')
for i, (key, n) in enumerate([("zahl", "7"), ("acht", "8"), ("neun", "9")]):
    t0 = T[key] + 0.1; t1 = (T["acht"], T["neun"], T["frage"])[i] + 0.05
    stamp(f"n{n}", t0, t1, n, "num")
clip("vs", T["ring"] + 0.05, T["deal"] - 0.05, '<div class="rule"><span style="color:#ff5a5a">KONY</span> 🥊 <span style="color:#7fb0ff">TÄTOWIERER</span></div>', "top:300px;", 5)
# Ende: Frage + Teil 2 + Folgen + Handle
A = T["frage"] + 0.2
clip("frage", A, E, '<div class="ask">Wer gewinnt? 🤔<br><span style="color:#7fb0ff">TÄTOWIERER</span> oder <span style="color:#ff5a5a">KONY</span>?<br><small>💬 Schreib deinen Tipp in die Kommentare!</small></div><div class="part">TEIL 2 KOMMT 🔥</div><div class="sub"><span class="bell">🔔</span> FOLGEN</div><div class="handle">@Knobelgedanken</div><div id="tap" class="tap">👆</div>', "top:200px;", 6)
tl.append(f'    tl.fromTo("#frage .part", {{ scale: 0.3, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.35, ease: "back.out(3)" }}, {T["teil"]:.2f}); tl.set("#frage .part", {{ opacity: 0 }}, 0);')
tl.append(f'    tl.fromTo("#tap", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: 0, duration: 0.3 }}, {A + 3.2:.2f}); tl.to("#tap", {{ scale: 0.8, duration: 0.1, yoyo: true, repeat: 1 }}, {A + 3.6:.2f});')
tl.append(f'    tl.to("#frage .sub", {{ backgroundColor: "#3a3a44", duration: 0.1 }}, {A + 3.65:.2f});')
tl.append(f'    tl.to("#frage .bell", {{ rotation: 20, duration: 0.08, yoyo: true, repeat: 7 }}, {A + 3.75:.2f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; font-family: "Lilita One", "Emoji", sans-serif; color: #fff; }}
    .box {{ position: absolute; left: 90px; width: 900px; display: flex; flex-direction: column; align-items: center; text-align: center; }}
    .rec {{ position: absolute; inset: 40px 40px 60px 40px; border: 6px solid rgba(255,255,255,.85); border-radius: 30px; font-size: 64px; padding: 150px 0 0 40px; -webkit-text-stroke: 6px #000; paint-order: stroke fill; }}
    .rec .dot {{ display: inline-block; width: 46px; height: 46px; border-radius: 50%; background: #ff2b3a; margin-right: 16px; border: 5px solid #000; }}
    .hud {{ position: absolute; left: 44px; top: 170px; display: flex; align-items: center; gap: 12px; padding: 10px 28px 12px 18px; border-radius: 34px; background: rgba(8,10,24,.8); border: 4px solid #e2232b; box-shadow: 0 0 24px rgba(226,35,43,.55); font-size: 60px; }}
    .hud .ic {{ font-family: "Emoji"; font-size: 52px; }}
    .hud .cnt {{ position: relative; width: 300px; height: 70px; color: #ffcf3a; -webkit-text-stroke: 7px #000; paint-order: stroke fill; }}
    .hud .cnt span {{ position: absolute; right: 0; top: 0; line-height: 70px; }}
    .hud .live {{ background: #e2232b; border-radius: 12px; padding: 0 14px; font-size: 50px; }}
    .stamp span.num {{ font-size: 260px; padding: 0 70px; color: #fff; border-color: #fff; background: rgba(226,35,43,.9); -webkit-text-stroke: 8px #000; }}
    .part {{ font-size: 80px; color: #ffe14a; -webkit-text-stroke: 8px #000; paint-order: stroke fill; margin-bottom: 20px; text-shadow: 0 0 30px rgba(255,200,40,.9); }}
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
