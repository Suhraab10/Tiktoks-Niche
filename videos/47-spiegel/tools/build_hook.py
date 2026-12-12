# Standard-Hook „WAS WÄRE, WENN …“ für alle Videos des Kanals.
# Liest hook.json + den ersten Satz aus skript.json/words.json und schreibt compositions/hook.html.
# hook.json: { "highlight": "Sauerstoff", "icon": "O<sub>2</sub>", "ende": 7.4 }
import json, html

import sys
cfg = json.load(open("hook.json"))
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
SEGI, PFX, OUT, CID = (int(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4]) if len(sys.argv) > 4 else (0, "hk", "compositions/hook.html", "hook")
ws = [dict(w) for w in W if w["seg"] == SEGI]; off = ws[0]["s"] - 0.03 if SEGI else 0.0
for w in ws: w["s"] -= off; w["e"] -= off
ende = ws[-1]["e"] + 0.55  # Glitch + Rauschen, dann weg
big = ws[:3]            # „Was wäre, wenn“
rest = ws[3:]           # Rest der Frage

slams, slam_tl = [], []
for k, w in enumerate(big):
    txt = html.escape(w["w"].upper()); t0 = max(0.0, w["s"] - 0.04)
    slams.append(f'<span id="hk-w{k}" class="hk-big">{txt}</span>')
    slam_tl.append(f'''    tl.fromTo("#hk-w{k}", {{ opacity: 0, scale: 2.8, rotation: {(-1) ** k * 7}, filter: "blur(14px)" }}, {{ opacity: 1, scale: 1, rotation: 0, filter: "blur(0px)", duration: 0.16, ease: "power4.out" }}, {t0:.3f});
    tl.fromTo("#hk-ring{k}", {{ opacity: 0.9, scale: 0.2 }}, {{ opacity: 0, scale: 2.4, duration: 0.55, ease: "power2.out" }}, {t0 + 0.1:.3f});
    tl.to("#hk-shake", {{ keyframes: [{{ x: -14, y: 6, duration: 0.03 }}, {{ x: 12, y: -8, duration: 0.03 }}, {{ x: -6, y: 4, duration: 0.03 }}, {{ x: 0, y: 0, duration: 0.04 }}] }}, {t0 + 0.12:.3f});''')

line2, l2_tl = [], []
hl = cfg["highlight"].lower()
for k, w in enumerate(rest):
    raw = w["w"]; clean = raw.strip(".,?!").lower(); t0 = max(0.0, w["s"] - 0.03)
    if clean == hl:
        line2.append(f'<span id="hk-r{k}" class="hk-word hk-hl">{html.escape(raw.rstrip(".,?!"))}</span>{html.escape(raw[len(raw.rstrip(".,?!")):])}')
        l2_tl.append(f'''    tl.fromTo("#hk-r{k}", {{ opacity: 0, scale: 0.3, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.32, ease: "back.out(3)" }}, {t0:.3f});
    tl.fromTo("#hk-icon", {{ opacity: 0, y: -260, scale: 0.6 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "bounce.out" }}, {t0:.3f});
    tl.fromTo("#hk-r{k}", {{ textShadow: "0 0 10px rgba(120,190,255,.5)" }}, {{ textShadow: "0 0 46px rgba(120,190,255,1)", duration: 0.6, ease: "sine.inOut", repeat: {max(1, int((ende - t0 - 1.2) / 0.6))}, yoyo: true }}, {t0 + 0.35:.3f});''')
    else:
        line2.append(f'<span id="hk-r{k}" class="hk-word">{html.escape(raw)}</span>')
        l2_tl.append(f'    tl.fromTo("#hk-r{k}", {{ opacity: 0, y: 22 }}, {{ opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }}, {t0:.3f});')

breath_start = ws[-1]["e"] + 0.02
out = f'''<template>
  <style>
    @font-face {{ font-family: "Emoji"; src: url("assets/fonts/NotoColorEmoji.ttf"); }}
    @font-face {{ font-family: "Lilita One"; src: url("assets/fonts/LilitaOne.ttf") format("truetype"); }}
    @font-face {{ font-family: "EB Garamond Italic"; src: url("assets/fonts/EBGaramondItalic.ttf") format("truetype"); }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    #hk {{ position: absolute; left: 124px; width: 760px; top: 560px; text-align: center; }}
    #hk-icon {{ display: inline-flex; width: 108px; height: 108px; margin-bottom: 14px; border-radius: 50%; align-items: center; justify-content: center; font-family: "Emoji", sans-serif; font-size: 58px; color: #fff;
      background: radial-gradient(circle at 35% 30%, #ff9aa2, #c81e2e 70%); box-shadow: 0 0 46px rgba(255,80,90,.95); }}
    #hk-icon sub {{ font-size: 26px; margin-top: 22px; }}
    #hk-line1 {{ position: relative; display: flex; justify-content: center; gap: 20px; flex-wrap: nowrap; }}
    .hk-big {{ display: inline-block; font-family: "Lilita One", sans-serif; font-size: 104px; line-height: 1; color: #ffffff; -webkit-text-stroke: 10px #0b1430; paint-order: stroke fill;
      text-shadow: 0 0 30px rgba(120,190,255,.9), 0 8px 0 rgba(0,0,0,.6); }}
    .hk-ring {{ position: absolute; left: 50%; top: 50%; width: 520px; height: 520px; margin: -260px 0 0 -260px; border-radius: 50%; border: 8px solid rgba(160,210,255,.9); opacity: 0; }}
    #hk-line2 {{ margin-top: 18px; padding: 10px 24px 16px; border-radius: 28px; background: rgba(4,8,20,.5); display: inline-block; max-width: 760px;
      font-family: "Lilita One", sans-serif; font-size: 62px; line-height: 1.15; color: #fff; -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 5px 0 rgba(0,0,0,.75); }}
    .hk-word {{ display: inline-block; margin: 0 8px; }}
    .hk-hl {{ color: #ff7b84; font-size: 76px; }}
  </style>
  <div id="root" data-composition-id="hook" data-width="1080" data-height="1920">
    <div id="hk" class="clip" data-start="0" data-duration="{ende:.2f}" data-track-index="0">
      <div id="hk-glitch"><div id="hk-shake"><div id="hk-breath">
        <div id="hk-icon">{cfg["icon"]}</div>
        <div id="hk-line1"><div id="hk-ring0" class="hk-ring"></div><div id="hk-ring1" class="hk-ring"></div><div id="hk-ring2" class="hk-ring"></div>{"".join(slams)}</div>
        <div id="hk-line2">{" ".join(line2)}</div>
      </div></div></div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.set("#hk-shake", {{ x: 0, y: 0 }}, 0);
{chr(10).join(slam_tl)}
    tl.fromTo("#hk-line2", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.15 }}, {max(0, rest[0]["s"] - 0.05):.3f});
{chr(10).join(l2_tl)}
    tl.fromTo("#hk-breath", {{ scale: 1 }}, {{ scale: 1.035, duration: 0.9, ease: "sine.inOut", repeat: {max(1, (int((ende - 0.6 - breath_start) / 0.9) - 1) // 2 * 2 + 1)}, yoyo: true }}, {breath_start:.3f});
    tl.to("#hk-glitch", {{ keyframes: [{{ x: -26, skewX: 18, textShadow: "-14px 0 #ff0040, 14px 0 #00e5ff", duration: 0.05 }}, {{ x: 22, skewX: -12, duration: 0.05 }}, {{ x: -8, y: 12, duration: 0.04 }}, {{ x: 30, skewX: 25, duration: 0.05 }}, {{ x: -18, y: -10, duration: 0.05 }}, {{ x: 0, skewX: 0, duration: 0.04 }}], repeat: 1 }}, {ws[-1]["e"] - 0.08:.3f});
    tl.to("#hk-glitch", {{ keyframes: [{{ opacity: 0.2, duration: 0.04 }}, {{ opacity: 1, duration: 0.04 }}, {{ opacity: 0, duration: 0.03 }}, {{ opacity: 0.8, duration: 0.04 }}, {{ opacity: 0, duration: 0.03 }}] }}, {ende - 0.22:.3f});
    window.__timelines["hook"] = tl;
  </script>
</template>
'''
out = out.replace('data-composition-id="hook"', f'data-composition-id="{CID}"').replace('__timelines["hook"]', f'__timelines["{CID}"]').replace('"#hk', '"#' + PFX).replace('id="hk', 'id="' + PFX).replace("#hk", "#" + PFX).replace('class="hk-', 'class="' + PFX + '-').replace(".hk-", "." + PFX + "-")
open(OUT, "w").write(out)
print("Hook bis", ende, "s, Wörter:", [w["w"] for w in ws])
