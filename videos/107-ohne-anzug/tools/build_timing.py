# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'luft0': (0, 'Luft'), 'luke': (0, 'Luke'), 'anzug0': (0, 'Raumanzug'), 'verrueckt': (1, 'verrückt'), 'explodierst': (1, 'explodierst'), 'nein': (3, 'Nein'), 'haut': (4, 'Haut'), 'zusammen': (4, 'zusammen'), 'angenehm': (5, 'angenehm'), 'spucke': (6, 'Spucke'), 'luft7': (7, 'Luft'), 'luftdruck': (7, 'Luftdruck'), 'halt': (8, 'Halt'), 'lunge': (8, 'Lunge'), 'wasser9': (9, 'Wasser'), 'koerper': (9, 'Körpertemperatur'), 'zunge': (10, 'Zunge'), 'kochtopf': (10, 'Kochtopf'), 'schwillt': (11, 'schwillt'), 'platzt': (11, 'platzt'), 'erfrieren': (12, 'erfrieren'), 'langsam': (12, 'langsam'), 'sekunden': (13, 'Sekunden'), 'ohnmaechtig': (13, 'ohnmächtig'), 'nasa': (14, 'NASA'), 'leck': (14, 'Leck'), 'blubbern': (15, 'blubbern'), 'luft16': (16, 'Luft'), 'ueberlebt': (16, 'überlebt'), 'schnell': (17, 'schnell'), 'chance': (17, 'Chance'), 'sekunden18': (18, 'Sekunden'), 'spucke18': (18, 'Spucke')}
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
