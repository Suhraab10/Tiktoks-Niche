# Erzeugt Untertitel, Begriff-Karten (durchgestrichen), Namens-Einblendungen, Zähler-HUD, Übergänge und Endkarte.
import json, re, html
D = json.load(open("tools/_timing.json")); T = D["T"]; SEG = D["seg"]
S = json.load(open("skript.json"))
FONTS = '@font-face { font-family: "EB Garamond Italic"; src: url("assets/fonts/EBGaramondItalic.ttf") format("truetype"); } @font-face { font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }'
NAMES = {"F": "DEIN KUMPEL"}
for k, ws in enumerate(SEG):
    disp = S[k]["text"].split()
    if len(disp) == len(ws): SEG[k] = [(d, a, b) for d, (_, a, b) in zip(disp, ws)]

# ---------- Untertitel: TikTok-Stil, ohne Box, mittig etwas unterhalb der Mitte ----------
# Chunks à max. 4 Wörter, Wort-für-Wort-Pop; Satzende-Wörter + Schlüsselbegriffe gelb; sparsame Looksmaxxing-Symbole.
GELB = ("dezibel", "schrei", "times", "schmerzgrenze", "milliarden", "astronauten", "druckwelle", "donner", "pfeifen", "was", "kommentare", "100", "120", "199", "194", "50", "8", "tauben", "smartwatches", "babys", "hunde")
EMOJI = {"tauben": "🕊️", "autoalarmanlagen": "🚨", "smartwatches": "⌚", "welt": "🌍", "tokio": "🗼", "u-bahn": "🚇", "zahnarzt": "🦷", "pilot": "✈️",
         "astronauten": "🚀", "kreis": "⭕", "babys": "👶", "kumpel": "🤝", "kommentare": "💬"}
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

# ---------- Infokarten (Fakten zum Schrei) ----------
def at(k, prefix, nth=0):
    hits = [w for w in SEG[k] if w[0].strip(".,?!…:„“").lower().startswith(prefix.lower())]
    return hits[nth][1]
CARDS = [(at(1, "Motorrad") - 0.05, T["times"] - 0.1, "🏍️", "MOTORRAD ≈ 100 dB", ""),
         (at(2, "Schmerzgrenze") - 0.05, T["tauben"] - 0.1, "⚠️", "SCHMERZGRENZE", "red"),
         (at(6, "Weltall") - 0.1, T["innen"] - 0.1, "🔇", "IM ALL: 0 dB", ""),
         (at(7, "50") - 0.05, T["rech"] - 0.1, "📏", "50 KILOMETER", ""),
         (at(8, "194") - 0.05, T["langsam"] - 0.1, "💥", "MAX. IN LUFT: 194 dB", "red"),
         (T["langsam"] + 0.15, at(9, "Der") - 0.1, "🐢", "SCHALL: 343 m/s", ""),
         (at(9, "Minute") - 0.1, T["donner"] - 0.1, "⏱️", "25 KM ≈ 73 SEKUNDEN", ""),
         (at(10, "Pfeifen") - 0.05, T["aufhoeren"] - 0.1, "", "PIIIIIIEP …", "white")]
cards, ctl = [], []
for n, (t0, t1, em, label, cls) in enumerate(CARDS):
    cid = f"k{n}"
    cards.append(f'    <div id="{cid}" class="clip karte" data-start="{t0:.2f}" data-duration="{t1 - t0:.2f}" data-track-index="1"><div id="{cid}-in" class="kin {cls}">{f"<i>{em}</i>" if em else ""}<span>{html.escape(label)}</span></div></div>')
    ctl.append(f'    tl.fromTo("#{cid}-in", {{ opacity: 0, scale: 1.6, rotation: {(-1) ** n * 4} }}, {{ opacity: 1, scale: 1, rotation: {(-1) ** n * -2}, duration: 0.2, ease: "back.out(2.5)" }}, {t0:.2f}); tl.to("#{cid}-in", {{ opacity: 0, y: -20, duration: 0.15 }}, {t1 - 0.16:.2f});')
    if cls == "white": ctl.append(f'    tl.to("#{cid}-in", {{ x: 6, duration: 0.03, repeat: {int((t1 - t0) / 0.03) - 8}, yoyo: true }}, {t0 + 0.2:.2f});')
cd = [("3", T["drei"], T["zwei"]), ("2", T["zwei"], T["eins"]), ("1", T["eins"], T["schrei"]), ("AAAAAH!", T["schrei"], T["schrei2"] + 0.6)]
for n, (txt, t0, t1) in enumerate(cd):
    cid = f"c{n}"
    cards.append(f'    <div id="{cid}" class="clip count" data-start="{t0 - 0.05:.2f}" data-duration="{t1 - t0:.2f}" data-track-index="2"><b id="{cid}-in" class="{"scr" if n == 3 else ""}">{txt}</b></div>')
    ctl.append(f'    tl.fromTo("#{cid}-in", {{ opacity: 0, scale: 3.2 }}, {{ opacity: 1, scale: 1, duration: 0.18, ease: "power4.out" }}, {t0 - 0.05:.2f}); tl.to("#{cid}-in", {{ opacity: 0, scale: 0.7, duration: 0.12 }}, {t1 - 0.17:.2f});')
    if n == 3: ctl.append(f'    tl.to("#{cid}-in", {{ keyframes: [{{ x: -18, y: 8, rotation: -3, duration: 0.04 }}, {{ x: 16, y: -10, rotation: 3, duration: 0.04 }}, {{ x: 0, y: 0, rotation: 0, duration: 0.04 }}], repeat: {int((t1 - t0) / 0.12) - 2} }}, {t0 + 0.15:.2f});')
tg, ttl = [], []
endq = f'''    <div id="ende" class="clip" data-start="{T["karte"]:.2f}" data-duration="{T["ende"] - T["karte"]:.2f}" data-track-index="3"><div id="ende-in">
      <h2>Was würdest <span>DU</span> schreien?</h2><p><b>Schreib's in die Kommentare!</b> 💬</p></div></div>'''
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
    .karte {{ position: absolute; left: 124px; width: 760px; top: 760px; display: flex; justify-content: center; }}
    .count {{ position: absolute; left: 0; width: 1080px; top: 640px; display: flex; justify-content: center; }}
    .count b {{ display: inline-block; font-family: "Lilita One", sans-serif; font-size: 300px; line-height: 1; color: #fff; -webkit-text-stroke: 16px #0b1430; paint-order: stroke fill; text-shadow: 0 0 50px rgba(120,190,255,.95), 0 12px 0 rgba(0,0,0,.6); }}
    .count b.scr {{ font-size: 170px; color: #ff3a3a; -webkit-text-stroke: 14px #1a0004; text-shadow: 0 0 60px rgba(255,40,40,1), 0 10px 0 rgba(0,0,0,.6); }}
    .kin {{ position: relative; display: flex; align-items: center; gap: 18px; padding: 16px 34px; border-radius: 18px; background: rgba(10,10,14,.78); border: 3px solid rgba(255,255,255,.85); }}
    .kin i {{ font-style: normal; font-family: "Emoji"; font-size: 64px; }}
    .kin.red {{ border-color: #ff3a4a; box-shadow: 0 0 40px rgba(255,40,60,.7); }}
    .kin.red span {{ color: #ff5a66; }}
    .kin.white {{ background: none; border: none; }}
    .kin.white span {{ font-size: 96px; -webkit-text-stroke: 10px #000; paint-order: stroke fill; }}
    .kin span {{ font-family: "Lilita One", sans-serif; font-size: 64px; letter-spacing: 1px; color: #fff; text-shadow: 0 3px 0 rgba(0,0,0,.6); }}
    .tag {{ position: absolute; left: 124px; top: 500px; }}
    .tin {{ padding: 12px 28px 14px 22px; border-left: 10px solid #ff2d3a; background: rgba(8,8,12,.8); }}
    .tin b {{ display: block; font-family: "Lilita One", sans-serif; font-size: 72px; color: #fff; letter-spacing: 2px; line-height: 1; }}
    .tin small {{ display: block; margin-top: 6px; font-family: "Inter", sans-serif; font-weight: 600; font-size: 24px; letter-spacing: 2px; color: #ff9aa2; }}
    #ende {{ position: absolute; left: 124px; width: 830px; top: 470px; display: flex; justify-content: center; text-align: center; }}
    #ende-in {{ padding: 34px 30px 40px; border-radius: 30px; background: rgba(6,8,16,.72); }}
    #ende h2 {{ margin: 0; font-family: "Lilita One", sans-serif; font-weight: 400; font-size: 92px; line-height: 1.08; color: #fff; }}
    #ende h2 span {{ color: #ffe11a; }}
    #ende p {{ margin: 30px 0 0; font-family: "Lilita One", "Emoji", sans-serif; font-size: 58px; line-height: 1.25; color: #fff; }}
    #ende p b {{ color: #ffe11a; font-weight: 400; }}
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
    tl.fromTo("#ende-in", {{ opacity: 0, scale: 0.9 }}, {{ opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }}, {T["karte"]:.2f});
    window.__timelines["untertitel"] = tl;
  </script>
</template>
'''
open("compositions/untertitel.html", "w").write(out)

# ---------- HUD: Menschen, die schreien + Lautstärke bei dir ----------
hud = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #hud {{ position: absolute; left: 110px; top: 250px; width: 560px; padding: 16px 24px 20px; border-radius: 18px; background: rgba(6,6,14,.55); }}
    .hl {{ font-family: "Inter", sans-serif; font-weight: 800; font-size: 21px; letter-spacing: 3px; color: #d8d8e4; }}
    #hud-n {{ font-family: "Lilita One", sans-serif; font-size: 70px; line-height: 1.05; color: #fff; text-shadow: 0 0 16px rgba(255,140,60,.6); }}
    #hud-db {{ font-family: "Lilita One", sans-serif; font-size: 54px; line-height: 1.05; color: #fff; transform-origin: left center; }}
    #bar {{ position: relative; height: 16px; margin-top: 8px; border-radius: 8px; background: rgba(255,255,255,.15); }}
    #fill {{ position: absolute; left: 0; top: 0; bottom: 0; width: 0%; border-radius: 8px; background: linear-gradient(90deg,#3fdc6a,#ffe11a 55%,#ff8a2a 75%,#ff2d3a); }}
    #mark {{ position: absolute; top: -8px; width: 4px; height: 32px; background: #fff; left: 97%; }}
  </style>
  <div id="root" data-composition-id="hud" data-width="1080" data-height="1920">
    <div id="hud" class="clip" data-start="{T["schrei"]:.2f}" data-duration="{T["frage"] - T["schrei"]:.2f}" data-track-index="0">
      <div class="hl" id="l1">MENSCHEN, DIE SCHREIEN</div><div id="hud-n">0</div>
      <div class="hl" id="l2" style="margin-top:10px">LAUTSTÄRKE BEI DIR</div><div id="hud-db">72 dB</div><div id="bar"><div id="fill"></div><div id="mark"></div></div>
    </div>
  </div>
  <script>
    const T = {json.dumps(T)};
    const N = document.getElementById("hud-n"), DB = document.getElementById("hud-db"), F = document.getElementById("fill"), L2 = document.getElementById("l2"), MK = document.getElementById("mark");
    const sm = (a, b, x) => {{ const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }};
    const fmt = (v) => Math.round(v).toLocaleString("de-DE");
    function people(t) {{ if (t < T.schrei) return 0; if (t < T.einzeln) return 50000 * sm(T.schrei, T.schrei + 0.5, t); if (t < T.times) return 1;
      if (t < T.welt) return 1 + 49999 * sm(T.times, T.times + 1.8, t); if (t < T.still) return 50000 + (8e9 - 50000) * Math.pow(sm(T.welt, T.tokio - 0.3, t), 2.2); return 0; }}
    function db(t) {{ if (t < T.schrei) return 72; if (t < T.einzeln) return 72 + 48 * sm(T.schrei, T.schrei + 0.4, t); if (t < T.times) return 100; if (t < T.weltall) return 100 + 20 * sm(T.times, T.herum + 0.5, t);
      if (t < T.kreis) return t < T.innen ? 0 : 120; if (t < T.rech) return 120; if (t < T.langsam) return 120 + 79 * sm(T.rech, T.rech + 2.2, t); if (t < T.still) return 199 - 79 * sm(T.langsam, T.langsam + 1, t); return 30; }}
    const proxy = {{ t: 0 }}; const tl = gsap.timeline({{ paused: true }});
    tl.fromTo(proxy, {{ t: 0 }}, {{ t: {T["ende"]:.2f}, duration: {T["ende"]:.2f}, ease: "none", onUpdate: () => {{ const t = proxy.t; const p = people(t), d = db(t);
      N.textContent = fmt(p); DB.textContent = Math.round(d) + " dB" + (d >= 194 ? "  ⚠" : "");
      DB.style.color = d >= 120 ? "#ff5a66" : "#ffffff"; F.style.width = Math.min(100, d / 2.0) + "%"; MK.style.display = t > T.rech && t < T.still ? "block" : "none";
      L2.textContent = t >= T.weltall && t < T.innen ? "LAUTSTÄRKE IM ALL" : "LAUTSTÄRKE BEI DIR"; }} }}, 0);
    tl.fromTo("#hud", {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.3 }}, {T["schrei"]:.2f});
    tl.fromTo("#hud-db", {{ scale: 1 }}, {{ scale: 1.2, duration: 0.15, yoyo: true, repeat: 5 }}, {T["rech"] + 1.8:.2f});
    window.__timelines["hud"] = tl;
  </script>
</template>
'''
open("compositions/hud.html", "w").write(hud)
print("Untertitel", len(subs), "Karten", len(cards))
