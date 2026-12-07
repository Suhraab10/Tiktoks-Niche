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
T.update({"sechs": w("s1", "sechs"), "wecker": w("s1", "Wecker"), "klingelt": w("s1", "klingelt"), "aber": w("s1", "Aber"), "dunkel": w("s1", "stockdunkel"), "acht": w("s2", "Acht"), "zehn": w("s2", "Zehn"), "zwoelf": w("s2", "Zwölf"), "nacht": w("s2", "Nacht"), "eil": w("n1", "Eilmeldung"), "sturm": w("s3", "stürmen"), "kerzen": w("s3", "Kerzen"), "weg": w("s3", "weg"), "tag3": w("s4", "Tag"), "f15": w("s4", "fünfzehn"), "pflanz": w("s4", "Pflanzen"), "sterben": w("s4", "sterben"), "mond": w("mond", "Mond"), "anstr": w("mond", "anstrahlt"), "unter": w("fisch", "unter"), "decke": w("fisch", "Decke"), "fische": w("fisch", "Fische"), "heizt": w("s9", "heizt"), "jahr": w("jahr", "Jahr"), "j73": w("jahr", "dreiundsiebzig"), "luft": w("jahr", "Luft"), "schnee": w("jahr", "Schnee"), "gen": w("s5", "Generator"), "schnapp": w("s5", "schnappt"), "g1": w("s5", "Günther"), "kabel": w("s6", "Kabel"), "rutsch": w("s6", "rutscht"), "eis": w("s6", "Eis"), "sberg": w("s6", "Schneeberg"), "w2": w("s7", "Zwei"), "v40": w("s7", "fünfundzwanzig"), "spree": w("s7", "Spree"), "m2": w("s8", "Zwei"), "s70": w("s8", "fünfundvierzig"), "atem": w("s8", "Atem"), "gefr": w("s8", "gefriert"), "ubahn": w("s9", "U-Bahn"), "tief": w("s9", "Tief"), "g2": w("s10", "Günther"), "steckt": w("s10", "Steckt"), "eisb": w("s10", "Eisblock")})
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
