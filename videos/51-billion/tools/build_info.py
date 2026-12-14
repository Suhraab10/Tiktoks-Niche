# Video 51: FOLG-MIR-Button, Karten, Kommentar-Frage + Folgen → compositions/info.html
import json
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
items, tl = [], []
def clip(i, s, e, inner, style="", tr=0):
    items.append(f'    <div id="{i}" class="clip box" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="{tr}" style="{style}">{inner}</div>')
    tl.append(f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.6)" }}, {s:.2f});')
    tl.append(f'    tl.to("#{i}", {{ opacity: 0, scale: 0.9, duration: 0.12 }}, {e - 0.13:.2f});')
# Fortschrittsbalken oben: AUSGEGEBEN x € von 1 Billion (immer sichtbar)
def eur(m):  # m in Mrd €
    return f"{round(m * 1e9):,}".replace(",", ".") + " €"
BUY = [(T["autohaus"], .05, "+50 Mio €"), (T["alle"], .25, "+200 Mio €"), (T["flotte"], 10.25, "+10 Mrd €"), (T["heli"], 15.25, "+5 Mrd €"), (T["insel"] + .3, 15.30, "+50 Mio €"),
  (T["warriors"] + .6, 26.30, "+11 Mrd €"), (T["lakers"] + .6, 36.30, "+10 Mrd €"), (T["celtics"] + .6, 43.00, "+6,7 Mrd €"), (T["bulls"] + .6, 49.00, "+6 Mrd €"),
  (T["real"] + .3, 58.50, "+9,5 Mrd €"), (T["barca"] + .3, 66.00, "+7,5 Mrd €"), (T["fuenfzig2"] + .4, 366.00, "+300 Mrd €"), (T["lambos"] + .4, 369.00, "+3 Mrd €"), (T["apple"] + .4, 1000, "+631 Mrd €")]
CLOCK = [(0, "08:00"), (T["autohaus"], "09:15"), (T["hyper"], "10:40"), (T["jets"], "12:30"), (T["yacht"], "14:10"), (T["basket"], "16:45"), (T["real"], "19:20"), (T["ach"], "21:05"), (T["nacht"], "23:30"), (T["apple"], "23:58"), (T["anruf"], "00:00")]
items.append('    <div id="bar" class="clip bar" data-start="0" data-duration="%.2f" data-track-index="1"><div class="track"><div id="fill" class="fill"></div></div></div>' % E)
tl.append('    tl.set("#fill", { width: "0.6%" }, 0);')
steps = [(0, 0)] + [(t, m) for t, m, _ in BUY]
for k, (t, m) in enumerate(steps):
    t1 = steps[k + 1][0] if k + 1 < len(steps) else T["schulden"]
    pct = (f"{m / 10:.2f}" if m < 100 else f"{m / 10:.1f}").replace(".", ",")
    items.append(f'    <div id="am{k}" class="clip amt" data-start="{t:.2f}" data-duration="{t1 - t:.2f}" data-track-index="2"><span class="v">{eur(m)}</span> <span class="p">{pct} %</span></div>')
    if k: tl.append(f'    tl.fromTo("#am{k} .v", {{ scale: 1.5, color: "#39ff88" }}, {{ scale: 1, color: "#ffffff", duration: 0.4, ease: "back.out(3)" }}, {t:.2f}); tl.to("#fill", {{ width: "{max(m / 10, 0.6):.2f}%", duration: {0.9 if m < 900 else 1.6}, ease: "power2.out" }}, {t:.2f});')
items.append(f'    <div id="amX" class="clip amt red" data-start="{T["schulden"]:.2f}" data-duration="{E - T["schulden"]:.2f}" data-track-index="2"><span class="v">−3.769.000.000.000 €</span> <span class="p">SCHULDEN</span></div>')
tl.append(f'    tl.to("#fill", {{ backgroundColor: "#ff2d3f", boxShadow: "0 0 30px #ff2d3f", duration: 0.2 }}, {T["schulden"]:.2f}); tl.to("#bar .track", {{ borderColor: "#ff2d3f", duration: 0.2 }}, {T["schulden"]:.2f}); tl.fromTo("#amX", {{ scale: 1.6 }}, {{ scale: 1, duration: 0.4, ease: "back.out(3)" }}, {T["schulden"]:.2f}); tl.to("#bar", {{ x: 10, duration: 0.05, yoyo: true, repeat: 9 }}, {T["schulden"]:.2f});')
for k, (t, c) in enumerate(CLOCK):
    t1 = CLOCK[k + 1][0] if k + 1 < len(CLOCK) else E
    items.append(f'    <div id="ck{k}" class="clip clock" data-start="{t:.2f}" data-duration="{t1 - t:.2f}" data-track-index="7">🕗 {c}</div>')
    if k: tl.append(f'    tl.fromTo("#ck{k}", {{ scale: 1.5 }}, {{ scale: 1, duration: 0.3, ease: "back.out(3)" }}, {t:.2f});')
for k, (t, m, txt) in enumerate(BUY):
    clip(f"tag{k}", t, t + 1.3, f'<div class="tag">{txt}</div>', "top:360px;", 8)
# 4. Wand (Pflicht in jedem Video): Abo-Button + Like-Herz während des Freeze
A0, A1 = T["abo"] + 0.25, T["warb"] - 0.05
clip("abo", A0, A1, '<div class="sub"><span class="bell">🔔</span> ABONNIEREN</div><div class="like"><span class="heart">❤️</span> LIKE</div>', "top:330px;", 5)
tl.append(f'    tl.to("#abo .bell", {{ rotation: 20, duration: 0.08, yoyo: true, repeat: 7 }}, {A0 + 0.5:.2f});')
tl.append(f'    tl.fromTo("#abo .like", {{ scale: 0.4, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "back.out(3)" }}, {A0 + 1.2:.2f}); tl.to("#abo .heart", {{ scale: 1.35, duration: 0.15, yoyo: true, repeat: 3 }}, {A0 + 1.6:.2f});')
# Ende: Frage + Folgen
A = T["cut"] + 0.3
clip("frage", A, E, '<div class="ask">Was hättest DU als Erstes gekauft? 🤔<br><small>💬 Schreib\'s in die Kommentare!</small></div><div class="sub"><span class="bell">🔔</span> FOLGEN</div><div class="handle">@Knobelgedanken</div><div id="tap" class="tap">👆</div>', "top:420px;", 6)
tl.append(f'    tl.fromTo("#tap", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: 0, duration: 0.3 }}, {A + 1.2:.2f}); tl.to("#tap", {{ scale: 0.8, duration: 0.1, yoyo: true, repeat: 1 }}, {A + 1.6:.2f});')
tl.append(f'    tl.to("#frage .sub", {{ backgroundColor: "#3a3a44", duration: 0.1 }}, {A + 1.65:.2f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; font-family: "Lilita One", "Emoji", sans-serif; color: #fff; }}
    .box {{ position: absolute; left: 90px; width: 900px; display: flex; flex-direction: column; align-items: center; text-align: center; }}
    .hud {{ position: absolute; left: 0; right: 0; margin: 0 auto; width: fit-content; top: 175px; padding: 12px 34px 14px; border-radius: 30px; background: rgba(8,10,24,.82); border: 5px solid #39ff88; box-shadow: 0 0 24px rgba(57,255,136,.55); font-size: 54px; -webkit-text-stroke: 6px #000; paint-order: stroke fill; white-space: nowrap; }}
    .bar {{ position: absolute; left: 70px; width: 940px; top: 150px; }}
    .track {{ height: 46px; border-radius: 24px; background: rgba(8,10,24,.82); border: 5px solid #39ff88; box-shadow: 0 0 24px rgba(57,255,136,.5); overflow: hidden; }}
    .fill {{ height: 100%; width: 0.6%; background: linear-gradient(#7dffb0, #18c060); }}
    .amt {{ position: absolute; left: 0; right: 0; top: 210px; text-align: center; font-size: 58px; -webkit-text-stroke: 7px #000; paint-order: stroke fill; white-space: nowrap; }}
    .amt .v {{ display: inline-block; }}
    .amt .p {{ color: #39ff88; font-size: 46px; }}
    .amt.red .v, .amt.red .p {{ color: #ff3b4a; }}
    .clock {{ position: absolute; right: 70px; top: 82px; font-size: 48px; -webkit-text-stroke: 6px #000; paint-order: stroke fill; }}
    .tag {{ font-size: 96px; color: #39ff88; -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 0 30px rgba(57,255,136,.9); }}
    .meme {{ font-size: 70px; line-height: 1.1; -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 6px 0 rgba(0,0,0,.4); }}
    .hud .ic {{ font-family: "Emoji"; font-size: 52px; }}
    .hud .cnt {{ display: inline-block; color: #39ff88; }}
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
