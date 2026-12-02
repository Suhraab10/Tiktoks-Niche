# Erzeugt Untertitel, Begriff-Karten (durchgestrichen), Namens-Einblendungen, Zähler-HUD, Übergänge und Endkarte.
import json, re, html
D = json.load(open("tools/_timing.json")); T = D["T"]; SEG = D["seg"]
S = json.load(open("skript.json"))
FONTS = '@font-face { font-family: "EB Garamond Italic"; src: url("assets/fonts/EBGaramondItalic.ttf") format("truetype"); } @font-face { font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }'
NAMES = {"B": "BRAMAL", "E": "ENZO", "L": "CLAVICULAR"}

# ---------- Untertitel: TikTok-Stil, ohne Box, mittig etwas unterhalb der Mitte ----------
# Chunks à max. 4 Wörter, Wort-für-Wort-Pop; Satzende-Wörter + Schlüsselbegriffe gelb; sparsame Looksmaxxing-Symbole.
GELB = ("looksmaxx", "mewing", "jawline", "mogger", "psl", "hunter", "bramal", "enzo", "cooked", "fade", "clavicular", "tiktok", "back")
EMOJI = {"looksmaxxer": "🗿", "knochenstruktur": "🦴", "spiegel": "🪞", "cooked": "💀", "hunter": "👀", "pre-workout": "💊", "friseur": "💈",
         "psl-rating": "📊", "tiktok": "📱", "back": "🔥", "verzweifelt": "😰"}
used, items = set(), []
for k, ws in enumerate(SEG):
    if k == 0 or not ws: continue  # Hook übernimmt Satz 1
    who = S[k]["who"]; cur = []
    for j, w in enumerate(ws):
        cur.append(w)
        nxt = ws[j + 1] if j + 1 < len(ws) else None
        if len(cur) >= 4 or re.search(r"[.?!…:,]$", w[0]) or (nxt and nxt[1] - w[2] > 0.45):
            items.append((who, cur)); cur = []
    if cur: items.append((who, cur))
subs, tl = [], []
for n, (who, ws) in enumerate(items):
    s = max(0.1, ws[0][1] - 0.06); e = ws[-1][2] + 0.3
    if n + 1 < len(items): e = min(e + 0.3, items[n + 1][1][0][1] - 0.07)
    sid = f"u{n}"; spans, emo = [], ""
    for j, (w, ws_, we) in enumerate(ws):
        c = w.strip(".,?!…:„“").lower()
        gelb = re.search(r"[.?!…]$", w) or any(c.startswith(g) for g in GELB)
        spans.append(f'<span id="{sid}w{j}" class="w{" y" if gelb else ""}">{html.escape(w)}</span>')
        tl.append(f'    tl.fromTo("#{sid}w{j}", {{ opacity: 0, scale: 1.45, y: 10 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.14, ease: "back.out(3)" }}, {max(s, ws_ - 0.04):.2f});')
        for key, em in EMOJI.items():
            if c.startswith(key) and key not in used and not emo:
                used.add(key); emo = f'<div id="{sid}e" class="emo">{em}</div>'
                tl.append(f'    tl.fromTo("#{sid}e", {{ opacity: 0, scale: 0.2, rotation: -25 }}, {{ opacity: 1, scale: 1, rotation: 8, duration: 0.3, ease: "back.out(3)" }}, {max(s, ws_ - 0.04):.2f}); tl.to("#{sid}e", {{ rotation: -8, y: -10, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }}, {ws_ + 0.3:.2f});')
    label = f'<span class="who">{NAMES[who]}</span>' if who != "N" else ""
    subs.append(f'    <div id="{sid}" class="clip sub{" q" if who != "N" else ""}" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0">{emo}<p id="{sid}-t">{label}{" ".join(spans)}</p></div>')
    tl.append(f'    tl.to("#{sid}-t", {{ opacity: 0, scale: 0.92, duration: 0.07 }}, {e - 0.08:.2f});')

# ---------- Begriff-Karten (werden rot durchgestrichen) ----------
def at(k, prefix, nth=0):
    hits = [w for w in SEG[k] if w[0].strip(".,?!…:„“").lower().startswith(prefix.lower())]
    return hits[nth][1]
TERMS = [(2, "Mewing", "MEWING"), (2, "Jawline", "JAWLINE-CHECK"), (2, "Knochen", "KNOCHENSTRUKTUR: 6/10"),
         (6, "Looks", "LOOKS-RATING"), (6, "Mogger", "MOGGER-VERGLEICH"),
         (8, "Hunter", "HUNTER EYES?"), (10, "Low", "LOW TAPER FADE"), (11, "PSL", "PSL-RATING"), (11, "Looksmaxxing", "LOOKSMAXXING?")]
cards, ctl = [], []
times = [at(k, p) for k, p, _ in TERMS]
for n, ((k, p, label), t0) in enumerate(zip(TERMS, times)):
    t1 = min(t0 + 1.5, (times[n + 1] - 0.05) if n + 1 < len(times) else t0 + 1.5)
    cid = f"k{n}"
    cards.append(f'    <div id="{cid}" class="clip karte" data-start="{t0 - 0.05:.2f}" data-duration="{t1 - t0 + 0.05:.2f}" data-track-index="1"><div id="{cid}-in" class="kin"><span>{html.escape(label)}</span><i id="{cid}-x"></i></div></div>')
    ctl.append(f'    tl.fromTo("#{cid}-in", {{ opacity: 0, scale: 1.6, rotation: {(-1) ** n * 4} }}, {{ opacity: 1, scale: 1, rotation: {(-1) ** n * -2}, duration: 0.18, ease: "back.out(2.5)" }}, {t0 - 0.05:.2f});')
    ctl.append(f'    tl.fromTo("#{cid}-x", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.18, ease: "power3.out" }}, {t0 + 0.35:.2f}); tl.to("#{cid}-in", {{ opacity: 0, y: -20, duration: 0.15 }}, {t1 - 0.16:.2f});')

# ---------- Namens-Einblendungen ----------
tags = [("BRAMAL", at(5, "Bramal"), T["chat"] - 0.1, "Looksmaxxer · Spiegel-Experte"), ("ENZO", T["enzo"] + 0.2, T["sucht"] + 1.2, "Looksmaxxer · Hunter Eyes"), ("CLAVICULAR", at(12, "Clavicular") - 0.1, T["back"] - 0.1, "Der letzte Looksmaxxer")]
tg, ttl = [], []
for n, (name, s0, e0, sub) in enumerate(tags):
    tg.append(f'    <div id="n{n}" class="clip tag" data-start="{s0:.2f}" data-duration="{e0 - s0:.2f}" data-track-index="2"><div id="n{n}-in" class="tin"><b>{name}</b><small>{sub}</small></div></div>')
    ttl.append(f'    tl.fromTo("#n{n}-in", {{ x: -420, opacity: 0 }}, {{ x: 0, opacity: 1, duration: 0.3, ease: "power3.out" }}, {s0:.2f}); tl.to("#n{n}-in", {{ x: -420, opacity: 0, duration: 0.25, ease: "power2.in" }}, {e0 - 0.26:.2f});')

endq = f'''    <div id="ende" class="clip" data-start="{T["outro"]:.2f}" data-duration="{T["ende"] - T["outro"]:.2f}" data-track-index="3"><div id="ende-in">
      <h2>Was wäre, wenn es keine <span>Looksmaxxer</span> gäbe?</h2><p>Welcher Looksmaxxer darf auf keinen Fall fehlen?<br><b>Schreib's in die Kommentare!</b></p></div></div>'''
out = f'''<template>
  <style>
    {FONTS}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    .sub {{ position: absolute; left: 110px; width: 860px; top: 1040px; height: 260px; display: flex; flex-direction: column; align-items: center; justify-content: center; }}
    .sub p {{ margin: 0; text-align: center; font-family: "Lilita One", sans-serif; font-size: 82px; line-height: 1.08; letter-spacing: 1px; color: #fff;
      -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 6px 0 rgba(0,0,0,.85), 0 0 22px rgba(0,0,0,.55); }}
    .sub .w {{ display: inline-block; }}
    .sub .y {{ color: #ffe11a; }}
    .sub .who {{ display: block; margin: 0 auto 8px; font-family: "Inter", sans-serif; font-weight: 900; font-size: 26px; letter-spacing: 5px; color: #ff4d5a; -webkit-text-stroke: 5px #000; text-shadow: 0 2px 6px rgba(0,0,0,.9); }}
    .emo {{ position: absolute; top: -110px; font-family: "Emoji"; font-size: 104px; line-height: 1; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }}
    .karte {{ position: absolute; left: 124px; width: 760px; top: 720px; display: flex; justify-content: center; }}
    .kin {{ position: relative; padding: 16px 34px; border-radius: 14px; background: rgba(10,10,14,.78); border: 3px solid rgba(255,255,255,.85); }}
    .kin span {{ font-family: "Lilita One", sans-serif; font-size: 64px; letter-spacing: 1px; color: #fff; text-shadow: 0 3px 0 rgba(0,0,0,.6); }}
    .kin i {{ position: absolute; left: -12px; right: -12px; top: 50%; height: 12px; margin-top: -6px; background: #ff2d3a; border-radius: 6px; transform-origin: left center; box-shadow: 0 0 18px rgba(255,40,60,.9); }}
    .tag {{ position: absolute; left: 124px; top: 500px; }}
    .tin {{ padding: 12px 28px 14px 22px; border-left: 10px solid #ff2d3a; background: rgba(8,8,12,.8); }}
    .tin b {{ display: block; font-family: "Lilita One", sans-serif; font-size: 72px; color: #fff; letter-spacing: 2px; line-height: 1; }}
    .tin small {{ display: block; margin-top: 6px; font-family: "Inter", sans-serif; font-weight: 600; font-size: 24px; letter-spacing: 2px; color: #ff9aa2; }}
    #ende {{ position: absolute; left: 124px; width: 760px; top: 560px; display: flex; justify-content: center; text-align: center; }}
    #ende-in {{ padding: 34px 30px 40px; border-radius: 30px; background: rgba(6,8,16,.72); }}
    #ende h2 {{ margin: 0; font-family: "EB Garamond Italic", serif; font-style: italic; font-weight: 500; font-size: 76px; line-height: 1.08; color: #fff; }}
    #ende h2 span {{ color: #ff6b74; }}
    #ende p {{ margin: 40px 0 0; font-family: "Inter", sans-serif; font-size: 46px; line-height: 1.25; color: #fff; }}
    #ende p b {{ color: #ff6b74; }}
  </style>
  <div id="root" data-composition-id="untertitel" data-width="1080" data-height="1920">
{chr(10).join(subs)}
{chr(10).join(cards)}
{chr(10).join(tg)}
{endq}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(tl)}
{chr(10).join(ctl)}
{chr(10).join(ttl)}
    tl.fromTo("#ende-in", {{ opacity: 0, scale: 0.9 }}, {{ opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }}, {T["outro"]:.2f});
    window.__timelines["untertitel"] = tl;
  </script>
</template>
'''
open("compositions/untertitel.html", "w").write(out)

# ---------- Zähler-HUD ----------
lm_first = at(1, "Looksmaxxer"); lm_last = at(12, "letzter"); restart = T["wieder"] + 0.4
hud = f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #hud {{ position: absolute; left: 130px; top: 300px; padding: 14px 22px 16px; border-radius: 16px; background: rgba(6,6,10,.5); }}
    #hud-l {{ font-family: "Inter", sans-serif; font-weight: 700; font-size: 24px; letter-spacing: 3px; color: #e8e8ee; }}
    #hud-n {{ font-family: "JetBrains Mono", monospace; font-weight: 700; font-size: 78px; line-height: 1.05; color: #fff; text-shadow: 0 0 16px rgba(255,80,90,.6); }}
  </style>
  <div id="root" data-composition-id="hud" data-width="1080" data-height="1920">
    <div id="hud" class="clip" data-start="{T["wach"]:.2f}" data-duration="{T["outro"] - T["wach"] - 0.2:.2f}" data-track-index="0"><div id="hud-l">LOOKSMAXXER WELTWEIT</div><div id="hud-n">0</div></div>
  </div>
  <script>
    const el = document.getElementById("hud-n");
    const fmt = (v) => Math.round(v).toLocaleString("de-DE");
    function val(t) {{ if (t < {lm_first:.2f}) return 8400000 * (1 - Math.pow((t - {T["wach"]:.2f}) / ({lm_first:.2f} - {T["wach"]:.2f}), 0.5));
      if (t < {lm_last:.2f}) return 0; if (t < {restart:.2f}) return 1; return 1 + Math.pow(Math.max(0, t - {restart:.2f}) / 2.6, 3) * 8400000; }}
    const proxy = {{ t: 0 }}; const tl = gsap.timeline({{ paused: true }});
    tl.fromTo(proxy, {{ t: 0 }}, {{ t: {T["ende"]:.2f}, duration: {T["ende"]:.2f}, ease: "none", onUpdate: () => {{ el.textContent = fmt(Math.max(0, Math.min(8400000, val(proxy.t)))); el.style.color = val(proxy.t) < 1 ? "#ff5a66" : "#ffffff"; }} }}, 0);
    tl.fromTo("#hud", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {T["wach"]:.2f});
    tl.fromTo("#hud-n", {{ scale: 1 }}, {{ scale: 1.25, duration: 0.15, yoyo: true, repeat: 1 }}, {lm_last:.2f});
    window.__timelines["hud"] = tl;
  </script>
</template>
'''
open("compositions/hud.html", "w").write(hud)
print("Untertitel", len(subs), "Karten", len(cards))
