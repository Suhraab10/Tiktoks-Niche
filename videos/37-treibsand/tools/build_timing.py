# Video 37: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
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
M = {"nordsee": ("s1","Nordsee"), "watt": ("s1","Watt"), "schritt": ("s2","Schritt"), "pudding": ("s2","Pudding"), "zack": ("s3","Zack"), "knien": ("s3","Knien"), "unten": ("s3","unten"), "bein4": ("s4","Bein"), "beton": ("s4","Beton"),
 "fluessig": ("s5","flüssig"), "sackt": ("s5","sackt"), "auto": ("s6","Autos"), "gute": ("s7","gute"), "dicht": ("s7","dicht"), "huefte": ("s7","Hüfte"), "schlecht": ("s8","schlechte"), "glitzert": ("s8","glitzert"), "flut": ("s8","Flut"),
 "wackelst": ("s9","wackelst"), "wasser9": ("s9","Wasser"), "lehnst": ("s10","lehnst"), "treiben": ("s10","treiben"), "erste": ("s11","erste"), "zweite": ("s11","zweite"), "robbst": ("s12","robbst"), "genau": ("s12","genau"), "wasser12": ("s12","Wasser"),
 "fuehrer": ("s13","Führer"), "ruhe": ("s13","Ruhe"), "schuh": ("x3","Schuh")}
T.update({k: w(a, b) for k, (a, b) in M.items()})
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
