# Video 42: Untertitel mit farbigem Sprecher-Label pro Figur, rote Schlüsselwörter → compositions/untertitel.html
import json, re, html
D = json.load(open("tools/_timing.json")); T = D["T"]; SEG = D["seg"]
S = json.load(open("skript.json"))
NAMES = {"K": "KONYGEBONY", "T": "DER TÄTOWIERER", "R": "RINGRICHTER"}
NCOL = {"K": "#ff5a5a", "T": "#5aa0ff", "R": "#ffd23a"}
for k, ws in enumerate(SEG):
    disp = S[k]["text"].split(); SEG[k] = [(disp[j], a, b) for (_, a, b, j) in ws if j < len(disp)]
ROT = ("stirn", "tattoo", "wallah", "billah", "skills", "ring", "millionen", "cooked", "sheesh", "tack", "gimble", "walk", "amena", "sucuk", "geil", "ringgirl", "kontert", "haken", "boden", "neun", "legende", "live", "schief", "gesicht", "ausverkauft", "gleichzeitig")
EMOJI = {"tattoo": "🖋️", "legende": "👑", "live": "🔴", "millionen": "👀", "ring": "🥊", "cooked": "💀", "sheesh": "😮‍💨", "sandsack": "🎯", "ausverkauft": "🏟️", "tattoomaschine": "⚡", "move": "🤫", "ringgirl": "😍", "gimble": "📱", "kontert": "🤯", "boden": "💥", "kommentare": "💬"}
used, items = set(), []
for k in range(1, len(SEG)):  # Hook-Sätze (0 und letzter) übernimmt die Hook-Animation
    ws = SEG[k]; who = S[k]["who"]; cur = []
    for j, w in enumerate(ws):
        cur.append(w); nxt = ws[j + 1] if j + 1 < len(ws) else None
        if len(cur) >= 4 or re.search(r"[.?!…:,]$", w[0]) or (nxt and nxt[1] - w[2] > 0.45): items.append((who, cur)); cur = []
    if cur: items.append((who, cur))
subs, tl = [], []
for n, (who, ws) in enumerate(items):
    s = max(0.1, ws[0][1] - 0.06); e = ws[-1][2] + 0.3
    if n + 1 < len(items): e = min(e + 0.3, items[n + 1][1][0][1] - 0.07)
    sid = f"u{n}"; spans, emo = [], ""
    for j, (w, ws_, we) in enumerate(ws):
        c = w.strip(".,?!…:„“").lower()
        cls = " r" if any(c.startswith(g) for g in ROT) else (" y" if re.search(r"[.?!…]$", w) else "")
        spans.append(f'<span id="{sid}w{j}" class="w{cls}">{html.escape(w)}</span>')
        tl.append(f'    tl.fromTo("#{sid}w{j}", {{ opacity: 0, scale: 1.45, y: 10 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.14, ease: "back.out(3)" }}, {max(s, ws_ - 0.04):.2f});')
        for key, em in EMOJI.items():
            if c.startswith(key) and key not in used and not emo:
                used.add(key); emo = f'<div id="{sid}e" class="emo">{em}</div>'
                tl.append(f'    tl.fromTo("#{sid}e", {{ opacity: 0, scale: 0.2, rotation: -25 }}, {{ opacity: 1, scale: 1, rotation: 8, duration: 0.3, ease: "back.out(3)" }}, {max(s, ws_ - 0.04):.2f}); tl.to("#{sid}e", {{ rotation: -8, y: -10, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }}, {ws_ + 0.3:.2f});')
    label = f'<span class="who" style="color:{NCOL[who]}">{NAMES[who]}</span>' if who in NAMES else ""
    subs.append(f'    <div id="{sid}" class="clip sub{" wh" if who == "L" else ""}" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0">{emo}<p id="{sid}-t">{label}{" ".join(spans)}</p></div>')
    tl.append(f'    tl.to("#{sid}-t", {{ opacity: 0, scale: 0.92, duration: 0.07 }}, {e - 0.08:.2f});')
    if who == "L": tl.append(f'    tl.to("#{sid}-t", {{ x: 3, duration: 0.05, repeat: {max(1, int((e - s) / 0.05) - 2)}, yoyo: true, ease: "none" }}, {s:.2f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .sub {{ position: absolute; left: 110px; width: 860px; top: 1040px; height: 260px; display: flex; flex-direction: column; align-items: center; justify-content: center; }}
    .sub p {{ margin: 0; text-align: center; font-family: "Lilita One", sans-serif; font-size: 82px; line-height: 1.08; letter-spacing: 1px; color: #fff;
      -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 6px 0 rgba(0,0,0,.85), 0 0 22px rgba(0,0,0,.55); }}
    .sub.wh p {{ font-size: 74px; text-shadow: 0 6px 0 rgba(0,0,0,.85), 0 0 30px rgba(120,160,255,.7); }}
    .sub .w {{ display: inline-block; }}
    .sub .y {{ color: #ffe11a; }}
    .sub .r {{ color: #ff3347; text-shadow: 0 6px 0 rgba(0,0,0,.85), 0 0 26px rgba(255,30,50,.8); }}
    .sub .who {{ display: block; margin: 0 auto 8px; font-family: "Lilita One", sans-serif; font-size: 34px; letter-spacing: 5px; color: #ff4d5a; -webkit-text-stroke: 6px #000; paint-order: stroke fill; }}
    .emo {{ position: absolute; top: -110px; font-family: "Emoji"; font-size: 104px; line-height: 1; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }}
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
