# Video 28: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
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
T.update({"hawaii": w("s1", "Hawaii"), "unten": w("s1", "Unten"), "surf": w("s1", "Surferstadt"), "hinter": w("s1", "hinter"), "mauna": w("s1", "Mauna"), "zittert": w("beben", "zittert"), "erdb": w("beben", "Erdbeben"), "wacht": w("beben", "wacht"), "kokos": w("x1", "Kokosnuss"), "kopf": w("x1", "Kopf"), "reisst": w("bum", "reißt"), "lava1": w("bum", "Lava"), "fuenfzig": w("bum", "fünfzig"), "himmel": w("bum", "Himmel"), "eil": w("n1", "Eilmeldung"), "gesperrt": w("n1", "gesperrt"), "tausend": w("heiss", "tausend"), "aber": w("heiss", "Aber"), "langsam": w("heiss", "langsam"), "gehst": w("heiss", "gehst"), "frisst": w("zr", "frisst"), "direkt": w("zr", "Direkt"), "hauen": w("flucht", "hauen"), "nur": w("flucht", "Nur"), "g1": w("flucht", "Günther"), "wurst": w("grill", "Wurst"), "zack": w("grill", "zack"), "brennt": w("grill", "brennt"), "latschen": w("grill", "Badelatschen"), "mit": w("grill", "mit"), "meer1": w("meer", "Meer"), "zischt": w("meer", "zischt"), "wolke": w("meer", "Wolke"), "saeure": w("meer", "Säure"), "verr": w("land", "Verrückte"), "groesser": w("land", "größer"), "neues": w("land", "neues"), "wochen": w("vorbei", "Wochen"), "weg": w("vorbei", "weg"), "neuen": w("vorbei", "neuen"), "schwarz": w("vorbei", "schwarzem"), "supv": w("super", "Supervulkan"), "tausendm": w("super", "tausendmal"), "asche": w("super", "Asche"), "sommer": w("super", "Sommer"), "g2": w("s10", "Günther"), "grillt": w("s10", "Grillt"), "kohle": w("s10", "Kohle")})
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
