# Video 12: Untertitel im Stil des 2D-Referenzbilds: hellblau (#a9dcff), dicke dunkle Kontur, Nunito Black,
# Häppchen à max. 3 Wörter, Wort-für-Wort-Pop. Figuren-Zitate mit kleinem Namen darüber, Gedanken mit 💭.
import json, re, html
D = json.load(open("tools/_timing.json")); SEG = D["seg"]
S = json.load(open("skript.json"))
NAMES = {"G": "GÜNTHER", "M": "MAX", "C": "💭 EMMA", "K": "TIM", "L": "LISA", "P": "PASSANTIN"}
NCOL = {"G": "#b9d47a", "M": "#ffb27a", "C": "#ff9ec0", "K": "#d0d0d8", "L": "#ffd75a", "P": "#d6a8ff"}
for k, ws in enumerate(SEG):
    disp = S[k]["text"].split(); SEG[k] = [(disp[j], a, b) for (_, a, b, j) in ws]
items = []
for k in range(1, len(SEG)):
    ws = SEG[k]; who = S[k]["who"]; cur = []
    if k == 12: who = "K2"
    for j, w in enumerate(ws):
        cur.append(w); nxt = ws[j + 1] if j + 1 < len(ws) else None
        if len(cur) >= 3 or re.search(r"[.?!…:,]$", w[0]) or (nxt and nxt[1] - w[2] > 0.4): items.append((who, cur)); cur = []
    if cur: items.append((who, cur))
NAMES["K2"] = "💭 TIM"; NCOL["K2"] = NCOL["K"]
subs, tl = [], []
for n, (who, ws) in enumerate(items):
    s = max(0.1, ws[0][1] - 0.05); e = ws[-1][2] + 0.3
    if n + 1 < len(items): e = min(e, items[n + 1][1][0][1] - 0.06)
    sid = f"u{n}"; spans = []
    for j, (w, a, b) in enumerate(ws):
        spans.append(f'<span id="{sid}w{j}" class="w">{html.escape(w)}</span>')
        tl.append(f'    tl.fromTo("#{sid}w{j}", {{ opacity: 0, scale: 0.55, y: 14 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.13, ease: "back.out(2.6)" }}, {max(s, a - 0.04):.2f});')
    label = f'<span class="who" style="color:{NCOL[who]}">{NAMES[who]}</span>' if who in NAMES else ""
    subs.append(f'    <div id="{sid}" class="clip sub" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0">{label}<p>{" ".join(spans)}</p></div>')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .sub {{ position: absolute; left: 70px; width: 940px; top: 1150px; height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; }}
    .sub p {{ margin: 0; text-align: center; font-family: "Nunito", sans-serif; font-weight: 900; font-size: 84px; line-height: 1.05; letter-spacing: -1px; color: #a9dcff;
      -webkit-text-stroke: 14px #14203a; paint-order: stroke fill; text-shadow: 0 6px 0 #14203a, 0 0 20px rgba(0,0,0,.35); }}
    .sub .w {{ display: inline-block; }}
    .sub .who {{ display: block; margin-bottom: 4px; font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; font-size: 38px; letter-spacing: 4px; -webkit-text-stroke: 8px #14203a; paint-order: stroke fill; }}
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
