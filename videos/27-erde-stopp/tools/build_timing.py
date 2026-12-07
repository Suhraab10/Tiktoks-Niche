# Video 27: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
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
T.update({"tausend": w("s1", "tausend"), "merkst": w("s1", "merkst"), "ploetz": w("stopp", "plötzlich"), "osten": w("stopp", "Osten"), "glueck": w("stopp", "Glück"), "langsam": w("stopp", "langsam"), "minuten": w("tag1", "Minuten"), "merkt": w("tag1", "Merkt"), "mon": w("monat", "Monat"), "mitter": w("monat", "Mitternacht"), "eil": w("n1", "Eilmeldung"), "h72": w("n1", "zweiundsiebzig"), "krass": w("meer", "krass"), "dreh": w("meer", "Drehung"), "aeq": w("meer", "Äquator"), "polen": w("meer", "Polen"), "ostsee": w("flut", "Ostsee"), "jeden": w("flut", "Jeden"), "hoeher": w("flut", "höher"), "daecher": w("dach", "Dächer"), "boot": w("dach", "Boot"), "g1": w("dach", "Günther"), "gboot": w("d1", "Boot"), "pedale": w("crash", "Pedale"), "knallt": w("crash", "knallt"), "fturm": w("crash", "Fernsehturm"), "jstill": w("jahr", "still"), "ganzes": w("jahr", "ganzes"), "hell": w("jahr", "hell"), "dunkel": w("jahr", "dunkel"), "hurr": w("hurri", "Hurrikans"), "stuerme": w("hurri", "Stürme"), "kaeq": w("kont", "Äquator"), "kontinent": w("kont", "Kontinent"), "berlin": w("kont", "Berlin"), "nordmeer": w("kont", "Nordmeer"), "g2": w("s10", "Günther"), "turm2": w("s10", "Fernsehturm"), "tretboot": w("s10", "Tretboot")})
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
