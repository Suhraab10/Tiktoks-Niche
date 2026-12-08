# Video 30: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
NM = json.load(open("tools/_segnames.json")); I = {n: k for k, n in enumerate(NM)}
T = {n: st(k) - 0.08 for k, n in enumerate(NM) if seg[k]}
w = lambda n, txt, nth=0: word(I[n], txt, nth)
T.update({"berlin": w("s1", "Berlin"), "alex": w("s1", "Alexanderplatz"), "kurz": w("s1", "Kurz"), "voll": w("s1", "voll"), "handy": w("s1", "Handy"), "countdown": w("s1", "Countdown"), "drei": w("cd", "Drei"), "zwei": w("cd", "zwei"), "eins": w("cd", "eins"), "spr": w("cd", "Springt"), "acht": w("abheb", "Acht"), "abw": w("abheb", "ab"), "zusammen": w("abheb", "Zusammen"), "tonnen": w("abheb", "Tonnen"), "klingt": w("erde", "Klingt"), "erdew": w("erde", "Erde"), "bill": w("erde", "Billionen"), "wegg": w("atom", "weggedrückt"), "atomw": w("atom", "Atoms"), "kein": w("atom", "Kein"), "mittag": w("nacht", "Mittag"), "ny": w("nacht", "New"), "sydney": w("nacht", "Sydney"), "schlaf": w("nacht", "Schlafanzug"), "landung": w("land", "Landung"), "fuesse": w("land", "Füße"), "knall": w("land", "knallen"), "boden": w("land", "Boden"), "erdb": w("laut", "Erdbebenstationen"), "mini": w("laut", "Mini"), "lautw": w("laut", "laut"), "chaos": w("danach", "Chaos"), "hause": w("danach", "Hause"), "strassen": w("danach", "Straßen"), "busse": w("danach", "Busse"), "schreiben": w("netz", "schreiben"), "hast": w("netz", "Hast"), "netzw": w("netz", "Handynetz"), "bricht": w("netz", "bricht"), "spaet": w("wer", "spät"), "g1": w("wer", "Günther"), "digga": w("d1", "Digga"), "gespr": w("d1", "gesprungen"), "fazit": w("s10", "Fazit"), "merkt": w("s10", "merkt"), "berlin2": w("s10", "Berlin"), "stau": w("s10", "Stau")})
T["ende"] = en(len(S) - 1) + 3.0
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2), "k": k} for k in range(len(S)) if seg[k]]
pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", "assets/voice/voice.wav", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"]), dtype=np.int16).astype(np.float32) / 32768
hop = 800; n = int(T["ende"] * 30) + 2; env = []
for i in range(n):
    a = pcm[i * hop:(i + 1) * hop]; env.append(float(np.sqrt(np.mean(a * a))) if len(a) else 0.0)
env = np.array(env); env = np.clip(env / (np.percentile(env[env > 0.005], 90) + 1e-6), 0, 1.2)
MOUTH = [round(float(x), 2) for x in env]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\nexport const MOUTH = " + json.dumps(MOUTH) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
