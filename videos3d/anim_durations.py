# Dauer jeder Einstellung aus words.json + plan.json → JSON {shot: [bewegung, sekunden, stärke]} für lib.render (env ANIM).
# Aufruf im Videoordner: python3 ../anim_durations.py
import json
W = json.load(open("assets/voice/words.json")); S = json.load(open("skript.json")); P = json.load(open("plan.json"))
seg = {}
for w in W: seg.setdefault(w["seg"], w["s"])
END = W[-1]["e"] + 0.6
st = [0.0] + [seg[i] - 0.05 for i in range(1, len(S))] + [END]
runs = []  # wie build3d: [shot, beginn, ende]; "=" verlängert die vorige Einstellung
for i, imgs in enumerate(P["IMG"]):
    a, b = st[i], st[i + 1]
    if imgs == ["="]: runs[-1][2] = b; continue
    d = (b - a) / len(imgs)
    for j, im in enumerate(imgs): runs.append([im, a + j * d, a + (j + 1) * d])
dur = {}
for im, a, b in runs: dur[im] = max(dur.get(im, 0), b - a)
out = {}
for im, d in dur.items():
    mv = P["MOVE"].get(im, ["push", 1.0]); out[im] = [mv[0], round(d + 0.3, 2), mv[1]]
print(json.dumps(out))
