# Hook „POV: Du bist Feuerwehrmann in Prypjat“ – synchron zum ersten Satz → compositions/hook.html
import json, html
W = json.load(open("assets/voice/words.json")); ws = [w for w in W if w["seg"] == 0]
ende = ws[-1]["e"] + 0.45
tit = next(w for w in ws if w["w"].lower().startswith("prypjat"))
date0 = next(w for w in ws if w["w"].lower().startswith("sechsund"))
small = [w for w in ws if w["s"] < tit["s"]]
spans, tl = [], []
for k, w in enumerate(small):
    spans.append(f'<span id="hk-s{k}" class="sm">{html.escape(w["w"].upper())}</span>')
    tl.append(f'    tl.fromTo("#hk-s{k}", {{ opacity: 0, y: 30, scale: 1.6 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.18, ease: "back.out(3)" }}, {max(0.05, w["s"] - 0.04):.2f});')
t0 = tit["s"] - 0.04
tl += [f'    tl.fromTo("#hk-tit", {{ opacity: 0, scale: 2.6, filter: "blur(14px)" }}, {{ opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.2, ease: "power4.out" }}, {t0:.2f});',
       f'    tl.fromTo("#hk-ring", {{ opacity: 0.9, scale: 0.2 }}, {{ opacity: 0, scale: 2.4, duration: 0.6, ease: "power2.out" }}, {t0 + 0.12:.2f});',
       f'    tl.to("#hk-shake", {{ keyframes: [{{ x: -14, y: 6, duration: 0.03 }}, {{ x: 12, y: -8, duration: 0.03 }}, {{ x: -6, y: 4, duration: 0.03 }}, {{ x: 0, y: 0, duration: 0.04 }}] }}, {t0 + 0.14:.2f});',
       f'    tl.fromTo("#hk-shine", {{ x: -700 }}, {{ x: 900, duration: 0.9, ease: "power2.inOut" }}, {t0 + 0.35:.2f});',
       f'    tl.fromTo("#hk-date", {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }}, {date0["s"] - 0.05:.2f});',
       f'    tl.fromTo("#hk-clock", {{ opacity: 0, scale: 0.4 }}, {{ opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }}, {date0["s"] + 1.2:.2f});',
       f'    tl.to("#hk", {{ opacity: 0, y: -40, duration: 0.3, ease: "power2.in" }}, {ende - 0.3:.2f});']
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    @font-face {{ font-family: "EB Garamond Italic"; src: url("assets/fonts/EBGaramondItalic.ttf") format("truetype"); }}
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #hk {{ position: absolute; left: 90px; width: 900px; top: 230px; text-align: center; }}
    #hk-pov {{ display: inline-block; font-family: "Lilita One"; font-size: 66px; color: #fff; background: #d81e2c; padding: 6px 30px 10px; border-radius: 18px; box-shadow: 0 0 34px rgba(255,40,60,.85); -webkit-text-stroke: 5px #000; paint-order: stroke fill; }}
    #hk-line1 {{ margin-top: 18px; display: flex; justify-content: center; gap: 18px; }}
    .sm {{ display: inline-block; font-family: "Lilita One"; font-size: 70px; color: #fff; -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 6px 0 rgba(0,0,0,.7); }}
    #hk-tw {{ position: relative; display: inline-block; margin-top: 4px; overflow: hidden; padding: 0 20px; }}
    #hk-tit {{ display: inline-block; font-family: "Lilita One", "Emoji"; font-size: 150px; line-height: 1.05; letter-spacing: 6px; color: #c8ff3a; -webkit-text-stroke: 12px #0e1a04; paint-order: stroke fill;
      text-shadow: 0 0 40px rgba(170,255,60,.85), 0 10px 0 rgba(0,0,0,.65); }}
    #hk-shine {{ position: absolute; top: 0; left: 0; width: 160px; height: 100%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent); mix-blend-mode: overlay; }}
    #hk-ring {{ position: absolute; left: 50%; top: 50%; width: 600px; height: 600px; margin: -300px 0 0 -300px; border-radius: 50%; border: 8px solid rgba(190,255,90,.9); opacity: 0; }}
    #hk-date {{ margin-top: 6px; display: inline-block; padding: 8px 26px 12px; border-radius: 24px; background: rgba(4,8,20,.55); font-family: "EB Garamond Italic", serif; font-style: italic; font-size: 54px; color: #fff; text-shadow: 0 3px 12px rgba(0,0,0,.9); }}
    #hk-clock {{ display: inline-block; margin-left: 12px; font-family: "Lilita One"; font-style: normal; color: #ffe11a; }}
  </style>
  <div id="root" data-composition-id="hook" data-width="1080" data-height="1920">
    <div id="hk" class="clip" data-start="0" data-duration="{ende:.2f}" data-track-index="0"><div id="hk-shake">
      <div id="hk-pov">POV</div>
      <div id="hk-line1">{"".join(spans)}</div>
      <div id="hk-tw"><div id="hk-ring"></div><span id="hk-tit">☢PRYPJAT</span><div id="hk-shine"></div></div><br>
      <div id="hk-date">26. April 1986 <span id="hk-clock">🕐 01:05</span></div>
    </div></div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#hk-pov", {{ opacity: 0, scale: 2.4, rotation: -8 }}, {{ opacity: 1, scale: 1, rotation: -3, duration: 0.2, ease: "back.out(2.5)" }}, 0.02);
{chr(10).join(tl)}
    window.__timelines["hook"] = tl;
  </script>
</template>
'''
open("compositions/hook.html", "w").write(out); print("Hook bis", round(ende, 2))
