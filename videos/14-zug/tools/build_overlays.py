# Video 14: gelbe Ein-Wort-Untertitel → compositions/untertitel.html
import json, re, html
D = json.load(open("tools/_timing.json")); T = D["T"]; SEG = D["seg"]
S = json.load(open("skript.json"))
for k, ws in enumerate(SEG):
    disp = [x for x in S[k]["text"].split() if x != "…"]; SEG[k] = [(disp[j], a, b) for (_, a, b, j) in ws]
EMOJI = {}  # Emojis stehen schon in den Level-Labels
# Stil wie Referenz-TikTok: EIN Wort, gelb (#e3fd06), Montserrat Black, dicke schwarze Kontur, Pop von klein auf groß, bei ~74 % Bildhöhe
used, items = set(), []
for k in range(len(SEG) - 1):  # letzter Satz steht auf der Endkarte
    for w in SEG[k]: items.append(("N", w))
subs, tl = [], []
for n, (who, (w, ws_, we)) in enumerate(items):
    s = max(0.1, ws_ - 0.03); e = we + 0.25
    if n + 1 < len(items): e = min(e, items[n + 1][1][1] - 0.03)
    e = max(e, s + 0.08)
    sid = f"u{n}"; emo = ""
    txt = w.strip(".,?!…:„“\"")
    c = txt.lower()
    fs = min(118, int(960 / (0.74 * max(1, len(txt)))))
    tl.append(f'    tl.fromTo("#{sid}-t", {{ scale: 0.15 }}, {{ scale: 1.22, duration: 0.07, ease: "power2.out" }}, {s:.2f}); tl.to("#{sid}-t", {{ scale: 1, duration: 0.07, ease: "power1.inOut" }}, {s + 0.07:.2f});')
    for key, em in EMOJI.items():
        if c.startswith(key) and key not in used:
            used.add(key); emo = f'<div id="{sid}e" class="emo">{em}</div>'
            tl.append(f'    tl.fromTo("#{sid}e", {{ opacity: 0, scale: 0.2, rotation: -25 }}, {{ opacity: 1, scale: 1, rotation: 8, duration: 0.2, ease: "back.out(3)" }}, {s:.2f});')
            break
    label = ""
    subs.append(f'    <div id="{sid}" class="clip sub" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0">{emo}{label}<p id="{sid}-t" style="font-size:{fs}px">{html.escape(txt)}</p></div>')
out = f'''<template>
  <style>
    @font-face {{ font-family: "MontBlack"; src: url("assets/fonts/Montserrat900.woff2") format("woff2"); font-weight: 900; }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .sub {{ position: absolute; left: 40px; width: 1000px; top: 1330px; height: 190px; display: flex; flex-direction: column; align-items: center; justify-content: center; }}
    .sub p {{ margin: 0; text-align: center; white-space: nowrap; font-family: "MontBlack", sans-serif; font-weight: 900; line-height: 1; letter-spacing: -1px; color: #e3fd06;
      -webkit-text-stroke: 16px #000; paint-order: stroke fill; text-shadow: 0 5px 0 #000, 0 0 18px rgba(0,0,0,.6); transform-origin: 50% 55%; }}
    .sub .who {{ position: absolute; top: -40px; font-family: "Lilita One", sans-serif; font-size: 34px; letter-spacing: 5px; -webkit-text-stroke: 6px #000; paint-order: stroke fill; }}
    .emo {{ position: absolute; top: -150px; font-family: "Emoji"; font-size: 104px; line-height: 1; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }}
  </style>
  <div id="root" data-composition-id="untertitel" data-width="1080" data-height="1920">
{chr(10).join(subs)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(tl)}
    window.__timelines["untertitel"] = tl;
  </script>
</template>
'''
open("compositions/untertitel.html", "w").write(out)
print("Untertitel", len(subs))
