# Erzeugt compositions/captions.html aus assets/voice/words.json (ein Wort pro Clip)
import json, re, html
W = json.load(open("assets/voice/words.json"))
END = 53.5
KEY = {"Casinos","MontanaBlack","Bahnhof","Pappbecher","Slot-Streams","Millionen","Lambo","Kleingeld","zwanzig","Olga","Knossi","König","Postbote","Pakete","Scheiße","Alge","Lichter","Musik","Casino","Ka-Ching","Niere","Streamer","arbeitslos","Kommentare"}
items, tl = [], []
for i, w in enumerate(W):
    txt = re.sub(r"[.,:;!?„“\"]", "", w["w"])
    s = max(0.05, w["s"] - 0.03)
    e = (W[i + 1]["s"] - 0.03) if i + 1 < len(W) else END
    if e - s < 0.08: e = s + 0.08
    key = txt in KEY
    wid = f"cw{i}"
    items.append(f'    <div id="{wid}" class="clip cap{" key" if key else ""}{" quote" if w.get("who","N") != "N" else ""}" data-start="{s:.3f}" data-duration="{e - s:.3f}" data-track-index="0"><span id="{wid}-t"{' style="font-size:92px"' if len(txt) > 10 else ""}>{html.escape(txt)}</span></div>')
    tl.append(f'      tl.fromTo("#{wid}-t", {{ scale: {0.6 if key else 0.78} }}, {{ scale: 1, duration: {0.16 if key else 0.1}, ease: "back.out(3)" }}, {s:.3f});')
out = f'''<template>
  <style>
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 0; right: 0; top: 1060px; height: 160px; display: flex; align-items: center; justify-content: center; overflow: visible; }}
    .cap span {{ display: inline-block; font-family: "Lilita One", sans-serif; font-size: 104px; line-height: 1; color: #ffffff;
      -webkit-text-stroke: 12px #141414; paint-order: stroke fill; text-shadow: 0 7px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.35); letter-spacing: 1px; }}
    .cap.key span {{ font-size: 124px; }}
    .cap.quote span {{ color: #ffffff; font-size: 140px; -webkit-text-stroke: 14px #c0122c; }}
    #qcard {{ position: absolute; left: 90px; right: 90px; top: 330px; padding: 44px 40px 48px; border-radius: 44px; background: rgba(12,8,24,.72); border: 6px solid #ffffff; text-align: center; font-family: "Lilita One", sans-serif; color: #fff; }}
    #qcard .q1 {{ font-size: 82px; line-height: 1.05; display: block; }}
    #qcard .q2 {{ font-size: 54px; line-height: 1.1; display: block; margin-top: 22px; color: #ffd84a; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(items)}
    <div id="qcard" class="clip" data-start="46.85" data-duration="6.65" data-track-index="1"><div id="qcard-in"><span class="q1">Welcher Streamer wäre noch arbeitslos?</span><span class="q2">Schreib's in die Kommentare!</span></div></div>
  </div>
  <script>
    document.fonts.load('104px "Lilita One"').then(() => {{
      const tl = gsap.timeline({{ paused: true }});
{chr(10).join(tl)}
      tl.fromTo("#qcard-in", {{ scale: 0.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.2)" }}, 46.85);
      window.__timelines["captions"] = tl;
    }});
  </script>
</template>
'''
open("compositions/captions.html", "w").write(out)
print(len(items), "Wörter")
