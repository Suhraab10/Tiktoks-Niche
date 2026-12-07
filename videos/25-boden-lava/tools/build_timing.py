# Video 22: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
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
T.update({"ruck": w("s1", "Zischen"), "hebt": w("s2", "glüht"), "lava": w("s2", "Lava"), "mitten": w("s2", "mittendrin"), "greif": w("s3", "springst"), "bank": w("s3", "Bank"), "qualm": w("s3", "qualmen"), "steigt": w("s4", "steigt"), "sinkt": w("s4", "sinkt"), "spring": w("s4", "Spring"), "stoss": w("s5", "Auto"), "auto": w("s5", "Auto", 1), "busdach": w("s5", "Busdach"), "eil": w("n1", "Eilmeldung"), "spree": w("s6", "Spree"), "blasen": w("s6", "Dampfwolken"), "typ": w("s7", "Günther"), "handy": w("s7", "Handy"), "nebenan": w("s7", "nebenan"), "stoesst": w("s8", "springst"), "ramm": w("s8", "rammst"), "wirbel": w("s9", "fliegt"), "brunnen": w("s9", "Brunnen"), "wieder": w("s9", "Wieder"), "piept": w("s10", "piept"), "zehn10": w("s10", "zehn"), "dreissig": w("s11", "sinkt"), "meter": w("s11", "Meter"), "turm": w("s12", "Weltzeituhr"), "abst": w("s12", "Springen"), "fest": w("s12", "festhalten"), "drei": w("s13", "Drei"), "zwei": w("s13", "Zwei"), "eins": w("s13", "Eins"), "kracht": w("s14", "Stein"), "guenther2": w("s14", "Günther"), "spree2": w("s14", "Dampft"), "haengst": w("s15", "Hängst"), "gerettet": w("s15", "Gerettet")})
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
