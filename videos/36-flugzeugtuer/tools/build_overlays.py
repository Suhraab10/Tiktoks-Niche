# Video 35: Ein-Wort-Untertitel; früher (Stil Video 12): Untertitel im Stil des 2D-Referenzbilds: hellblau (#a9dcff), dicke dunkle Kontur, Nunito Black,
# Häppchen à max. 3 Wörter, Wort-für-Wort-Pop. Figuren-Zitate mit kleinem Namen darüber, Gedanken mit 💭.
import json, re, html
D = json.load(open("tools/_timing.json")); SEG = D["seg"]
S = json.load(open("skript.json"))
NAMES = {"F": "STEWARDESS", "P": "PILOT 📻", "K": "SITZNACHBAR"}
NCOL = {"F": "#ff8ad8", "P": "#9fd8ff", "K": "#ffd21a"}
for k, ws in enumerate(SEG):
    disp = [x for x in S[k]["text"].split() if x != "…"]; SEG[k] = [(disp[j], a, b) for (_, a, b, j) in ws if disp[j] not in ("–", "—")]
# Ab Video 35: immer genau EIN Wort, Pop-Animation, dicke schwarze Kontur
flat = [(S[k]["who"], w, a, b) for k in range(len(SEG)) for (w, a, b) in SEG[k]]
subs, tl = [], []
for n, (who, w, a, b) in enumerate(flat):
    s = max(0.05, a - 0.03); e = b + 0.35
    if n + 1 < len(flat): e = min(e, flat[n + 1][2] - 0.03)
    e = max(e, s + 0.12); sid = f"u{n}"; L = len(w); fs = 116 if L <= 9 else 100 if L <= 12 else 84 if L <= 16 else max(48, int(1250 / L))
    label = f'<span class="who" style="color:{NCOL[who]}">{NAMES[who]}</span>' if who in NAMES else ""
    subs.append(f'    <div id="{sid}" class="clip sub" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0">{label}<p id="{sid}p" style="font-size:{fs}px">{html.escape(w)}</p></div>')
    tl.append(f'    tl.fromTo("#{sid}p", {{ scale: 0.35, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.14, ease: "back.out(3)" }}, {s:.2f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("assets/fonts/Nunito900.woff2") format("woff2"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .sub {{ position: absolute; left: 60px; width: 960px; top: 1080px; height: 260px; display: flex; flex-direction: column; align-items: center; justify-content: center; }}
    .sub p {{ margin: 0; white-space: nowrap; text-align: center; font-family: "Nunito", sans-serif; font-weight: 900; font-size: 92px; line-height: 1.08; letter-spacing: 0px; color: #ffffff;
      -webkit-text-stroke: 30px #000000; paint-order: stroke fill; text-shadow: 0 8px 0 #000000, 0 0 26px rgba(0,0,0,.6); }}
    .sub .w {{ display: inline-block; }}
    .sub .who {{ display: block; margin-bottom: 4px; font-family: "Nunito", "Emoji", sans-serif; font-weight: 900; font-size: 38px; letter-spacing: 4px; -webkit-text-stroke: 9px #000000; paint-order: stroke fill; }}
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
