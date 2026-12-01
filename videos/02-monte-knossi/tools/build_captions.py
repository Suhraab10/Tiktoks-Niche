# Erzeugt compositions/captions.html aus assets/voice/words.json (ein Wort pro Clip)
import json, re, html
W = json.load(open("assets/voice/words.json"))
END = 46.5
KEY = {"Casinos","MontanaBlack","Bahnhof","Pappbecher","Slot-Streams","Millionen","Lambo","Kleingeld","zwanzig","Olga","Knossi","König","Pommes","Pappe","Ka-Ching","Ketchup","Alge","Neues","Kasten","Kirschen"}
items, tl = [], []
for i, w in enumerate(W):
    txt = re.sub(r"[.,:;!?„“\"]", "", w["w"])
    s = max(0.05, w["s"] - 0.03)
    e = (W[i + 1]["s"] - 0.03) if i + 1 < len(W) else END
    if e - s < 0.08: e = s + 0.08
    key = txt in KEY
    wid = f"cw{i}"
    items.append(f'    <div id="{wid}" class="clip cap{" key" if key else ""}{" quote" if w.get("who","N") != "N" else ""}" data-start="{s:.3f}" data-duration="{e - s:.3f}" data-track-index="0"><span id="{wid}-t"{' style="font-size:104px"' if len(txt) > 10 else ""}>{html.escape(txt)}</span></div>')
    tl.append(f'      tl.fromTo("#{wid}-t", {{ scale: {0.6 if key else 0.78} }}, {{ scale: 1, duration: {0.16 if key else 0.1}, ease: "back.out(3)" }}, {s:.3f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 0; right: 0; top: 1060px; height: 160px; display: flex; align-items: center; justify-content: center; overflow: visible; }}
    .cap span {{ display: inline-block; font-family: "Lilita One", sans-serif; font-size: 104px; line-height: 1; color: #e8ff3a;
      -webkit-text-stroke: 12px #141414; paint-order: stroke fill; text-shadow: 0 7px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.35); letter-spacing: 1px; }}
    .cap.key span {{ font-size: 132px; }}
    .cap.quote span {{ color: #ffffff; font-size: 140px; -webkit-text-stroke: 14px #c0122c; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(items)}
  </div>
  <script>
    document.fonts.load('104px "Lilita One"').then(() => {{
      const tl = gsap.timeline({{ paused: true }});
{chr(10).join(tl)}
      window.__timelines["captions"] = tl;
    }});
  </script>
</template>
'''
open("compositions/captions.html", "w").write(out)
print(len(items), "Wörter")
