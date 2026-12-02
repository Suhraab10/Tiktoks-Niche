# Erzeugt Untertitel, Begriff-Karten (durchgestrichen), Namens-Einblendungen, Zähler-HUD, Übergänge und Endkarte.
import json, re, html
D = json.load(open("tools/_timing.json")); T = D["T"]; SEG = D["seg"]
S = json.load(open("skript.json"))
FONTS = '@font-face { font-family: "EB Garamond Italic"; src: url("assets/fonts/EBGaramondItalic.ttf") format("truetype"); } @font-face { font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }'
NAMES = {"B": "BRAMAL", "E": "ENZO", "L": "DER LETZTE LOOKSMAXXER"}

# ---------- Untertitel: satzweise ----------
subs, tl = [], []
items = []
for k, ws in enumerate(SEG):
    if k == 0: continue  # Hook übernimmt Satz 1
    who = S[k]["who"]; cur = []
    for w in ws:
        cur.append(w)
        if re.search(r"[.?!…:]$", w[0]) and who == "N":
            items.append((who, cur)); cur = []
    if cur: items.append((who, cur))
for n, (who, ws) in enumerate(items):
    s = max(0.1, ws[0][1] - 0.08); e = ws[-1][2] + 0.25
    if n + 1 < len(items): e = min(e + 0.4, items[n + 1][1][0][1] - 0.06)
    txt = " ".join(w[0] for w in ws)
    sid = f"u{n}"; quote = who != "N"
    body = (f'<span class="who">{NAMES[who]}</span>„{html.escape(txt)}“' if quote else html.escape(txt))
    subs.append(f'    <div id="{sid}" class="clip sub{" q" if quote else ""}" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0"><p id="{sid}-t">{body}</p></div>')
    tl.append(f'    tl.fromTo("#{sid}-t", {{ opacity: 0, y: 12 }}, {{ opacity: 1, y: 0, duration: 0.2, ease: "power2.out" }}, {s:.2f}); tl.to("#{sid}-t", {{ opacity: 0, duration: 0.15 }}, {e - 0.16:.2f});')

# ---------- Begriff-Karten (werden rot durchgestrichen) ----------
def at(k, prefix, nth=0):
    hits = [w for w in SEG[k] if w[0].strip(".,?!…:„“").lower().startswith(prefix.lower())]
    return hits[nth][1]
TERMS = [(2, "Jawline", "JAWLINE-CHECK"), (2, "Mewing", "MEWING"), (2, "Knochen", "KNOCHENSTRUKTUR: 6/10"), (3, "Side", "SIDE PROFILE"),
         (4, "Jawline", "JAWLINE ANSPANNEN"), (6, "Mewing", "MEWING"), (6, "Looks", "LOOKS-RATING"), (6, "Mogger", "MOGGER-VERGLEICH"),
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
tags = [("BRAMAL", at(5, "Bramal"), T["chat"] - 0.1, "Looksmaxxer · Spiegel-Experte"), ("ENZO", T["enzo"] + 0.2, T["sucht"] + 1.2, "Looksmaxxer · Hunter Eyes")]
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
    .sub {{ position: absolute; left: 124px; width: 652px; top: 1060px; height: 200px; display: flex; align-items: center; justify-content: center; }}
    .sub p {{ margin: 0; padding: 10px 22px 14px; border-radius: 22px; background: rgba(6,6,10,.55); text-align: center; font-family: "EB Garamond Italic", serif; font-style: italic; font-size: 50px; line-height: 1.15; color: #f6f3ee; text-shadow: 0 2px 8px rgba(0,0,0,.95); }}
    .sub.q p {{ font-family: "Inter", sans-serif; font-style: normal; font-weight: 800; font-size: 46px; color: #fff; background: rgba(150,20,30,.72); }}
    .sub .who {{ display: block; font-size: 22px; letter-spacing: 4px; font-weight: 700; color: #ffd0d0; margin-bottom: 4px; }}
    .karte {{ position: absolute; left: 124px; width: 760px; top: 720px; display: flex; justify-content: center; }}
    .kin {{ position: relative; padding: 16px 34px; border-radius: 14px; background: rgba(10,10,14,.78); border: 3px solid rgba(255,255,255,.85); }}
    .kin span {{ font-family: "Lilita One", sans-serif; font-size: 64px; letter-spacing: 1px; color: #fff; text-shadow: 0 3px 0 rgba(0,0,0,.6); }}
    .kin i {{ position: absolute; left: -12px; right: -12px; top: 50%; height: 12px; margin-top: -6px; background: #ff2d3a; border-radius: 6px; transform-origin: left center; box-shadow: 0 0 18px rgba(255,40,60,.9); }}
    .tag {{ position: absolute; left: 124px; top: 920px; }}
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
