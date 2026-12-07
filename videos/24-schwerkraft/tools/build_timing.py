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
T.update({"ruck": w("s1", "Ruck"), "hebt": w("s2", "hebt"), "autos": w("s2", "Autos"), "mitten": w("s2", "mittendrin"), "greif": w("s3", "greifst"), "spaet": w("s3", "spät"), "schweb": w("s3", "schwebst"), "zehn": w("s4", "Zehn"), "zwanzig": w("s4", "Zwanzig"), "bus4": w("s4", "Bus"), "stoss": w("s5", "Stoß"), "auto": w("s5", "Auto"), "welt": w("s5", "Weltall"), "eil": w("n1", "Eilmeldung"), "spree": w("s6", "Spree"), "blasen": w("s6", "Wasserblasen"), "typ": w("s7", "Günther"), "handy": w("s7", "Handy"), "stoesst": w("s8", "stößt"), "ramm": w("s8", "rammst"), "wirbel": w("s9", "wirbelt"), "wieder": w("s9", "Wieder"), "piept": w("s10", "piept"), "zehn10": w("s10", "zehn"), "dreissig": w("s11", "dreißig"), "stuerzt": w("s11", "stürzt"), "turm": w("s12", "Fernsehturm"), "abst": w("s12", "Abstoßen"), "fest": w("s12", "festhalten"), "drei": w("s13", "Drei"), "zwei": w("s13", "Zwei"), "eins": w("s13", "Eins"), "kracht": w("s14", "kracht"), "spree2": w("s14", "Spree"), "haengst": w("s15", "Hängst"), "gerettet": w("s15", "Gerettet")})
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
