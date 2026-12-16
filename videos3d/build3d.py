# Baut index.html (Bilder mit Kamerabewegung, Zeitkarten, Info-Labels, Untertitel) + assets/sfx.wav aus words.json.
# Aufruf im Ordner <video>/hf/:  python3 ../../build3d.py   (Bildplan in ../plan.json)
import json, subprocess, os, shutil
W = json.load(open("../assets/voice/words.json")); S = json.load(open("../skript.json"))
P = json.load(open("../plan.json"))
IMG = P["IMG"]; CARD = {int(k): v for k, v in P["CARD"].items()}; LABEL = {int(k): v for k, v in P["LABEL"].items()}; SFX = {int(k): v for k, v in P["SFX"].items()}
assert len(IMG) == len(S), (len(IMG), len(S))
shutil.copytree("../shots", "shots", dirs_exist_ok=True); shutil.copy("../assets/voice/voice.wav", "assets/voice.wav")
def has(im, ext): return os.path.exists(f"shots/{im}.{ext}")
missing = {im for l in IMG for im in l if im != "=" and not (has(im, "mp4") or has(im, "png"))}; assert not missing, missing
seg_start = {}
for w in W: seg_start.setdefault(w["seg"], w["s"])
END = round(W[-1]["e"] + 0.6, 2)
starts = [0.0] + [seg_start[i] - 0.05 for i in range(1, len(S))] + [END]
# "=" verlängert das vorige Bild (eine Einstellung über mehrere Halbsätze)
runs = []
for i, imgs in enumerate(IMG):
    a, b = starts[i], starts[i + 1]
    if imgs == ["="]: runs[-1][2] = b; continue
    d = (b - a) / len(imgs)
    for j, im in enumerate(imgs): runs.append([im, a + j * d, a + (j + 1) * d])
clips, anim = [], []
for k, (im, t0, t1) in enumerate(runs):
    d = t1 - t0; cid = f"c{k}"; zin = k % 2 == 0; dx = (-1) ** (k // 2) * 25
    if has(im, "mp4"):  # echte Blender-Kamerafahrt: läuft ab Clip-Beginn, kein Ken Burns
        clips.append(f'<video id="{cid}" class="clip shot" src="shots/{im}.mp4" muted playsinline data-start="{t0:.3f}" data-duration="{d:.3f}" data-track-index="0"></video>')
        continue
    clips.append(f'<img id="{cid}" class="clip shot" src="shots/{im}.png" data-start="{t0:.3f}" data-duration="{d:.3f}" data-track-index="0">')
    s0, s1 = (1.04, 1.13) if zin else (1.13, 1.04)
    anim.append(f'tl.fromTo("#{cid}", {{scale:{s0}, x:{-dx}}}, {{scale:{s1}, x:{dx}, duration:{d:.3f}, ease:"sine.inOut"}}, {t0:.3f});')
k = len(runs)
over = []
for i, txt in CARD.items():
    a = starts[i]; d = min(1.6, starts[i + 1] - a + 0.4)
    over.append(f'<div id="card{i}" class="clip card" data-start="{a:.3f}" data-duration="{d:.3f}" data-track-index="2">{txt}</div>')
    anim.append(f'tl.fromTo("#card{i}", {{opacity:0, y:20}}, {{opacity:1, y:0, duration:0.25}}, {a:.3f});')
for i, labs in LABEL.items():
    a = starts[i] + 0.1; d = starts[i + 1] - a
    for n, (txt, x, y) in enumerate(labs):
        lid = f"lab{i}_{n}"
        over.append(f'<div id="{lid}" class="clip lab" style="left:{x}%;top:{y}%" data-start="{a:.3f}" data-duration="{d:.3f}" data-track-index="3"><span>{txt}</span><i></i></div>')
        anim.append(f'tl.fromTo("#{lid}", {{opacity:0, scale:0.7}}, {{opacity:1, scale:1, duration:0.25, ease:"back.out(2)"}}, {a:.3f});')
# Untertitel: 1–3 Wörter, Satzzeichen beenden ein Häppchen
subs, cur = [], []
for w in W:
    cur.append(w)
    if len(cur) == 3 or w["w"][-1] in ".,?!:" or len(" ".join(x["w"] for x in cur)) > 16:
        subs.append(cur); cur = []
if cur: subs.append(cur)
for n, g in enumerate(subs):
    a = g[0]["s"]; b = subs[n + 1][0]["s"] if n + 1 < len(subs) else END
    txt = " ".join(x["w"] for x in g)
    over.append(f'<div id="u{n}" class="clip sub" data-start="{a:.3f}" data-duration="{max(0.1, b - a):.3f}" data-track-index="4">{txt}</div>')
html = f'''<!doctype html>
<html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="assets/gsap.min.js"></script>
<style>
@font-face {{ font-family: "MS"; src: url("assets/fonts/Montserrat-ExtraBold.woff2") format("woff2"); font-weight: 800; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#000; }}
#root {{ position:relative; width:100%; height:100%; overflow:hidden; }}
.shot {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; transform-origin:50% 45%; }}
.card {{ position:absolute; left:0; right:0; top:300px; text-align:center; font-family:"MS"; font-weight:800; font-size:96px; letter-spacing:4px; color:#fff;
  text-shadow:0 4px 18px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.6); }}
.lab {{ position:absolute; transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; }}
.lab span {{ font-family:"MS"; font-weight:800; font-size:52px; color:#fff; background:#2fbf4a; padding:10px 26px; border-radius:18px; box-shadow:0 6px 18px rgba(0,0,0,.45); white-space:nowrap; }}
.lab i {{ width:0; height:0; border-left:26px solid transparent; border-right:26px solid transparent; border-top:60px solid #2fbf4a; margin-top:-2px; filter:drop-shadow(0 6px 6px rgba(0,0,0,.35)); }}
.sub {{ position:absolute; left:60px; right:60px; top:1440px; text-align:center; font-family:"MS"; font-weight:800; font-size:72px; line-height:1.1; color:#fff;
  text-shadow:0 3px 10px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.7); }}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1080" data-height="1920">
{chr(10).join(clips)}
{chr(10).join(over)}
<audio id="voice" class="clip" src="assets/voice.wav" data-start="0" data-duration="{END}" data-track-index="6" data-volume="1"></audio>
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(anim)}
tl.to({{}}, {{ duration: {END} }}, 0);
window.__timelines["main"] = tl;
</script></body></html>'''
open("index.html", "w").write(html)
# SFX-Spur: wenige, kurze, leise Effekte (max. 0,8 s, ausgeblendet)
ins, flt = [], []
for n, (i, (f, vol)) in enumerate(SFX.items()):
    ins += ["-i", f"assets/sfx/{f}.mp3"]; t = int(starts[i] * 1000 + 100)
    flt.append(f"[{n}:a]atrim=0:0.8,afade=t=out:st=0.5:d=0.3,volume={vol},adelay={t}|{t},aformat=channel_layouts=stereo[s{n}]")
flt.append("".join(f"[s{n}]" for n in range(len(SFX))) + f"amix=inputs={len(SFX)}:normalize=0,apad,atrim=0:{END}[o]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(flt), "-map", "[o]", "assets/sfx.wav"], check=True)
print("clips", k, "subs", len(subs), "ende", END)
