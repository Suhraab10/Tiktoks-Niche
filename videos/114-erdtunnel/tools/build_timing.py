# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'neuseeland': (0, 'Neuseeland'), 'buddeln': (0, 'buddeln'), 'quer1': (1, 'quer'), 'seite': (1, 'Seite'), 'strecke': (3, 'Strecke'), 'km12700': (3, 'Kilometer'), 'tiefste': (4, 'tiefste'), 'zwoelf': (4, 'zwölf'), 'russland': (5, 'Russland'), 'zwanzig': (5, 'zwanzig'), 'tausendstel': (5, 'Tausendstel'), 'wahnsinn': (6, 'Wahnsinn'), 'kruste': (7, 'Erdkruste'), 'mantel': (8, 'Erdmantel'), 'metall': (9, 'Metall'), 'innen': (10, 'innere'), 'sonne': (10, 'Sonne'), 'druck': (11, 'Druck'), 'millionen': (11, 'Millionen'), 'zerquetscht': (12, 'zerquetscht'), 'springst': (13, 'springst'), 'schneller': (14, 'schneller'), 'minuten': (15, 'Minuten'), 'luft': (16, 'Luft'), 'schaukeln': (16, 'schaukeln'), 'deutschland': (17, 'Deutschland'), 'pazifik': (17, 'Pazifik'), 'aufgegeben': (18, 'aufgegeben'), 'meter': (18, 'Meter'), 'wasserleitung': (18, 'Wasserleitung')}
T.update({k: word(a, b) - 0.05 for k, (a, b) in M.items()})
T["ende"] = en(len(S) - 1) + 3.0
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2), "k": k} for k in range(len(S))]
pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", "assets/voice/voice.wav", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"]), dtype=np.int16).astype(np.float32) / 32768
hop = 800; n = int(T["ende"] * 30) + 2; env = []
for i in range(n):
    a = pcm[i * hop:(i + 1) * hop]; env.append(float(np.sqrt(np.mean(a * a))) if len(a) else 0.0)
env = np.array(env); env = np.clip(env / (np.percentile(env[env > 0.005], 90) + 1e-6), 0, 1.2)
MOUTH = [round(float(x), 2) for x in env]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\nexport const MOUTH = " + json.dumps(MOUTH) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
