# Video 33: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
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
M = {"wien": ("s1","Wien"), "pruef": ("s1","Aufnahmeprüfung"), "neben": ("s1","Neben"), "linz": ("s1","Linz"), "meister": ("a1","Meisterwerk"),
 "wirkl": ("s2","Wirklichkeit"), "durch": ("s2","durch"), "zweimal": ("s2","Zweimal"), "acht": ("s2","neunzehnhundertacht"), "urteil": ("s2","Urteil"), "ungen": ("s2","ungenügend"), "koepfe": ("s2","Köpfe"),
 "liste": ("s3","Liste"), "aufg": ("s3","Aufgenommen"), "genie": ("a2","Genie"), "atelier": ("s4","Atelier"), "jeden": ("s4","Jeden"), "haeuser": ("s4","Häuser"), "bruecken": ("s4","Brücken"),
 "politik": ("s5","Politik"), "pinsel": ("s5","Pinsel"), "kata": ("a3","Katastrophe"), "krieg": ("s6","Weltkrieg"), "mann6": ("s6","Mann"),
 "krisen": ("s7","Krisen"), "nieder": ("s7","Niederlage"), "hyper": ("s7","Hyperinflation"), "video": ("s7","Video"), "wut": ("s8","Wut"), "hallen": ("s8","Hallen"), "staff": ("s8","Staffelei"),
 "hist": ("s9","Historiker"), "redner": ("s9","Redner"), "zweiten": ("s10","Zweiten"), "holo": ("s10","Holocaust"), "millionen": ("s10","Millionen"), "sicher": ("s11","Sicher"), "hass": ("s11","Hass"),
 "maler": ("s12","Maler"), "bilder": ("s12","Bilder"), "euro": ("s12","zwanzig"), "floh": ("s12","Flohmarkt")}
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
