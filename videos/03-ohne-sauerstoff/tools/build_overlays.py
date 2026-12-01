# Erzeugt die HyperFrames-Komponenten aus skript.json, words.json und assets/timing.js
import json, re, html
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
T = {k: float(v) for k, v in re.findall(r"(\w+):\s*([\d.]+)", open("assets/timing.js").read())}
# Satzzeiten
sent, i = [], 0
for seg in S:
    n = len(seg["text"].split()); ws = W[i:i + n]; i += n
    sent.append((seg["text"], ws[0]["s"], ws[-1]["e"]))
FONTS = '''@font-face { font-family: "EB Garamond Italic"; src: url("assets/fonts/EBGaramondItalic.ttf") format("truetype"); }'''
# ---------- SubtitleOverlay ----------
subs, tl = [], []
for k, (txt, s0, e0) in enumerate(sent):
    if k == 0: continue
    s = max(0.1, s0 - 0.1); e = (sent[k + 1][1] - 0.15) if k + 1 < len(sent) else T["outro"] - 0.2
    e = min(e, e0 + 1.6) if k + 1 < len(sent) else e
    sid = f"sub{k}"
    subs.append(f'    <div id="{sid}" class="clip sub" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0"><p id="{sid}-t">{html.escape(txt)}</p></div>')
    tl.append(f'    tl.fromTo("#{sid}-t", {{ opacity: 0, y: 14, filter: "blur(6px)" }}, {{ opacity: 1, y: 0, filter: "blur(0px)", duration: 0.35, ease: "power2.out" }}, {s:.2f});')
    tl.append(f'    tl.to("#{sid}-t", {{ opacity: 0, duration: 0.25, ease: "power1.in" }}, {e - 0.26:.2f});')
title = '''    <div id="titel" class="clip" data-start="0" data-duration="{d:.2f}" data-track-index="1">
      <div id="titel-in"><div id="o2">O<sub>2</sub></div><h1>Was wäre, wenn es keinen <span class="hl">Sauerstoff</span> gäbe?</h1></div>
    </div>'''.format(d=T["event"] - 0.1)
outro = '''    <div id="outro" class="clip" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="1">
      <div id="outro-in">
        <h1>Was wäre, wenn es keinen <span class="hl">Sauerstoff</span> gäbe?</h1>
        <p class="fakt">SAUERSTOFF SIND 21 % DER LUFT, 89 % DES WASSERS<br>UND ETWA 65 % DEINES KÖRPERS</p>
        <p class="frage">Was soll als Nächstes verschwinden?<br><b>Schreib's in die Kommentare!</b></p>
        <p class="quelle">Gedankenexperiment · physikalische Modellierung auf Basis der Rolle von O₂, O₃, SiO₂/Beton und H₂O</p>
      </div>
    </div>'''.format(s=T["outro"], d=T["ende"] - T["outro"])
sub_html = f'''<template>
  <style>
    {FONTS}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .sub {{ position: absolute; left: 124px; width: 652px; top: 1030px; height: 210px; display: flex; align-items: center; justify-content: center; }}
    .sub p {{ max-width: 652px; margin: 0; padding: 10px 22px 14px; border-radius: 22px; background: rgba(4,8,20,.55); text-align: center; font-family: "EB Garamond Italic", serif; font-style: italic; font-size: 50px; line-height: 1.16; color: #f4f7ff;
      text-shadow: 0 2px 6px rgba(0,0,0,.95), 0 0 22px rgba(120,170,255,.55), 0 0 2px #000; }}
    #titel {{ position: absolute; left: 124px; width: 760px; top: 560px; display: flex; justify-content: center; }}
    #titel-in, #outro-in {{ text-align: center; max-width: 760px; }} #titel h1 {{ padding: 18px 26px 24px; border-radius: 30px; background: rgba(4,8,20,.5); }}
    #titel h1, #outro h1 {{ margin: 0; font-family: "EB Garamond Italic", serif; font-weight: 500; font-style: normal; font-size: 76px; line-height: 1.08; color: #fff; text-shadow: 0 3px 14px rgba(0,0,0,.85); }}
    .hl {{ color: #8fd0ff; text-shadow: 0 0 24px rgba(120,190,255,.9), 0 3px 14px rgba(0,0,0,.85); }}
    #o2 {{ display: inline-flex; width: 132px; height: 132px; margin-bottom: 26px; border-radius: 50%; align-items: center; justify-content: center; font-family: "Inter", sans-serif; font-weight: 900; font-size: 64px; color: #fff;
      background: radial-gradient(circle at 35% 30%, #9fdcff, #2f7fd8 70%); box-shadow: 0 0 40px rgba(110,190,255,.9); }}
    #o2 sub {{ font-size: 32px; margin-top: 26px; }}
    #outro {{ position: absolute; left: 124px; width: 760px; top: 420px; display: flex; justify-content: center; }}
    #outro .fakt {{ margin: 44px 0 0; font-family: "JetBrains Mono", monospace; font-size: 30px; letter-spacing: 2px; color: #9fb6d8; line-height: 1.5; }}
    #outro .frage {{ margin: 70px 0 0; font-family: "Inter", sans-serif; font-size: 50px; line-height: 1.25; color: #fff; }}
    #outro .frage b {{ color: #8fd0ff; }}
    #outro .quelle {{ margin: 60px auto 0; max-width: 640px; font-family: "Inter", sans-serif; font-size: 24px; line-height: 1.4; color: #a3adc2; }}
  </style>
  <div id="root" data-composition-id="untertitel" data-width="1080" data-height="1920">
{title}
{outro}
{chr(10).join(subs)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#titel-in", {{ opacity: 0, scale: 0.92 }}, {{ opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }}, 0.05);
    tl.fromTo("#o2", {{ scale: 0.8 }}, {{ scale: 1.08, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: 4 }}, 0.1);
    tl.to("#titel-in", {{ opacity: 0, y: -30, duration: 0.4, ease: "power1.in" }}, {T["event"] - 0.55:.2f});
    tl.fromTo("#outro-in", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }}, {T["outro"]:.2f});
{chr(10).join(tl)}
    window.__timelines["untertitel"] = tl;
  </script>
</template>
'''
open("compositions/untertitel.html", "w").write(sub_html)
# ---------- CountdownHud ----------
phases = [
  (0, T["event"], "SAUERSTOFF VERSCHWINDET IN", "21 % DER LUFT SIND SAUERSTOFF", T["event"], 0.0, ""),
  (T["event"], T["beton"], "SAUERSTOFF KEHRT ZURÜCK IN", "LUFTDRUCK FÄLLT UM ~21 % • KEIN FEUER", 5.0, 4.0, "ZEIT VERLANGSAMT ~8×"),
  (T["beton"], T["wasser"], "SAUERSTOFF KEHRT ZURÜCK IN", "BETON & GLAS VERLIEREN IHRE BINDUNG", 3.999, 3.0, "ZEIT VERLANGSAMT ~8×"),
  (T["wasser"], T["koerper"], "SAUERSTOFF KEHRT ZURÜCK IN", "H₂O OHNE O = WASSERSTOFFGAS", 2.999, 2.0, "ZEIT VERLANGSAMT ~8×"),
  (T["koerper"], T["rueck"], "SAUERSTOFF KEHRT ZURÜCK IN", "KÖRPERMASSE: ~65 % SAUERSTOFF", 1.999, 0.0, "ZEIT VERLANGSAMT ~8×"),
  (T["rueck"], T["outro"] - 0.3, "SAUERSTOFF ZURÜCK", "NACH 5 SEKUNDEN OHNE SAUERSTOFF", None, None, ""),
]
hud = f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #hud {{ position: absolute; left: 130px; top: 300px; width: 640px; padding: 14px 20px 16px; border-radius: 18px; background: rgba(4,8,20,.42); }}
    #hud-status {{ font-family: "Inter", sans-serif; font-weight: 700; font-size: 27px; letter-spacing: 3px; color: #e8f0ff; text-shadow: 0 2px 8px rgba(0,0,0,.9); }}
    #hud-timer {{ margin-top: 4px; font-family: "JetBrains Mono", monospace; font-weight: 700; font-size: 92px; line-height: 1; color: #ffffff; text-shadow: 0 0 18px rgba(140,190,255,.7), 0 3px 10px rgba(0,0,0,.9); }}
    #hud-sub {{ margin-top: 12px; font-family: "Inter", sans-serif; font-weight: 600; font-size: 24px; letter-spacing: 2px; color: #9fd0ff; text-shadow: 0 2px 8px rgba(0,0,0,.95); }}
    #hud-slow {{ margin-top: 8px; font-family: "JetBrains Mono", monospace; font-size: 20px; letter-spacing: 2px; color: #ffb36b; text-shadow: 0 2px 8px rgba(0,0,0,.95); }}
  </style>
  <div id="root" data-composition-id="hud" data-width="1080" data-height="1920">
    <div id="hud" class="clip" data-start="0" data-duration="{T["outro"] - 0.3:.2f}" data-track-index="0">
      <div id="hud-status"></div><div id="hud-timer"></div><div id="hud-sub"></div><div id="hud-slow"></div>
    </div>
  </div>
  <script>
    // Countdown als reine Funktion der Zeit (deterministisch beim Seeken)
    const PH = {json.dumps(phases, ensure_ascii=False)};
    const el = (id) => document.getElementById(id);
    function fmt(v) {{ v = Math.max(0, v); const s = Math.floor(v), ms = Math.floor((v - s) * 1000 + 1e-6); return "0:" + String(s).padStart(2, "0") + "." + String(ms).padStart(3, "0"); }}
    function draw(t) {{
      const p = PH.find((q) => t >= q[0] && t < q[1]) || PH[PH.length - 1];
      el("hud-status").textContent = p[2]; el("hud-sub").textContent = p[3]; el("hud-slow").textContent = p[6];
      el("hud-timer").textContent = p[4] === null ? "" : fmt(p[4] + (p[5] - p[4]) * Math.min(1, (t - p[0]) / (p[1] - p[0])));
    }}
    const proxy = {{ t: 0 }};
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo(proxy, {{ t: 0 }}, {{ t: {T["outro"]:.2f}, duration: {T["outro"]:.2f}, ease: "none", onUpdate: () => draw(proxy.t) }}, 0);
    tl.fromTo("#hud", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 0);
    draw(0);
    window.__timelines["hud"] = tl;
  </script>
</template>
'''
open("compositions/hud.html", "w").write(hud)
# ---------- SceneTransition ----------
flashes = [(T["event"], "#ffffff", 0.9), (T["beton"], "#cfe2ff", 0.8), (T["rueck"], "#ffffff", 1.0)]
fl_html, fl_tl = [], []
for k, (t0, col, a) in enumerate(flashes):
    fl_html.append(f'    <div id="blitz{k}" class="clip blitz" data-start="{t0 - 0.12:.2f}" data-duration="1.0" data-track-index="0" style="background:{col}"></div>')
    fl_tl.append(f'    tl.fromTo("#blitz{k}", {{ opacity: 0 }}, {{ opacity: {a}, duration: 0.12, ease: "power2.in" }}, {t0 - 0.12:.2f}); tl.to("#blitz{k}", {{ opacity: 0, duration: 0.8, ease: "power2.out" }}, {t0:.2f});')
tr = f'''<template>
  <style> #root {{ position: absolute; inset: 0; pointer-events: none; }} .blitz {{ position: absolute; inset: 0; opacity: 0; }} #schwarz {{ position: absolute; inset: 0; background: #000; opacity: 0; }} </style>
  <div id="root" data-composition-id="uebergang" data-width="1080" data-height="1920">
{chr(10).join(fl_html)}
    <div id="schwarz" class="clip" data-start="{T["outro"] - 1.2:.2f}" data-duration="{T["ende"] - T["outro"] + 1.2:.2f}" data-track-index="1"></div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(fl_tl)}
    tl.fromTo("#schwarz", {{ opacity: 0 }}, {{ opacity: 1, duration: 1.0, ease: "power1.inOut" }}, {T["outro"] - 1.2:.2f});
    window.__timelines["uebergang"] = tl;
  </script>
</template>
'''
open("compositions/uebergang.html", "w").write(tr)
# ---------- FormelKarte ----------
cards = [(T["uv"] + 0.3, T["beton"] - 0.4, 'O<sub>3</sub> <span class="x">✕</span>', "OZONSCHICHT WEG"),
         (T["beton"] + 0.6, T["glasShot"] - 0.2, "SiO<sub>2</sub> − O = Si", "BETON · GLAS · GESTEIN"),
         (T["wasser"] + 0.4, T["koerper"] - 0.3, 'H<sub>2</sub>O → H<sub>2</sub> + <span class="x">O</span>', "WASSER WIRD ZU GAS"),
         (T["koerper"] + 0.6, T["rueck"] - 0.5, "≈ 65 % O", "DEIN KÖRPER")]
c_html, c_tl = [], []
for k, (s0, e0, f, lab) in enumerate(cards):
    c_html.append(f'    <div id="formel{k}" class="clip formel" data-start="{s0:.2f}" data-duration="{e0 - s0:.2f}" data-track-index="0"><div id="formel{k}-in" class="karte"><div class="f">{f}</div><div class="l">{lab}</div></div></div>')
    c_tl.append(f'    tl.fromTo("#formel{k}-in", {{ opacity: 0, scale: 0.85 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }}, {s0:.2f}); tl.to("#formel{k}-in", {{ opacity: 0, duration: 0.3 }}, {e0 - 0.32:.2f});')
fo = f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .formel {{ position: absolute; left: 124px; width: 760px; top: 700px; display: flex; justify-content: center; }}
    .karte {{ padding: 26px 46px 22px; border-radius: 26px; background: rgba(6,12,28,.72); border: 2px solid rgba(160,200,255,.55); box-shadow: 0 0 34px rgba(110,170,255,.35); text-align: center; }}
    .karte .f {{ font-family: "JetBrains Mono", monospace; font-weight: 700; font-size: 72px; color: #fff; }}
    .karte .f sub {{ font-size: 40px; }}
    .karte .x {{ color: #ff6b6b; text-decoration: line-through; }}
    .karte .l {{ margin-top: 8px; font-family: "Inter", sans-serif; font-weight: 700; font-size: 24px; letter-spacing: 3px; color: #9fd0ff; }}
  </style>
  <div id="root" data-composition-id="formeln" data-width="1080" data-height="1920">
{chr(10).join(c_html)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(c_tl)}
    window.__timelines["formeln"] = tl;
  </script>
</template>
'''
open("compositions/formeln.html", "w").write(fo)
print("Sätze:", [(round(s, 2), round(e, 2)) for _, s, e in sent])
