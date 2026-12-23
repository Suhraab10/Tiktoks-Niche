# Video 134: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'bronze1': (1, 'Bronze'), 'eimer': (3, 'Eimer'), 'gold4': (4, 'Gold'), 'diamant5': (5, 'Diamant'), 'pool': (6, 'Pool'), 'unreal7': (7, 'Unreal'), 'rez': (8, 'RezonAy'), 'verbeugen': (8, 'verbeugen'), 'gewinner': (9, 'Gewinner'), 'wand': (10, 'Wand'), 'fenster': (10, 'Fenster'), 'shotgun': (10, 'Shotgun'), 'silber': (10, 'Silber'), 'sturm': (11, 'Sturm'), 'oben': (11, 'oben'), 'gold11': (11, 'Gold'), 'diamant13': (13, 'Diamant'), 'schneller': (15, 'schneller'), 'schuss': (16, 'Schuss'), 'sieg': (16, 'Sieg'), 'champion': (17, 'Champion'), 'unreal17': (17, 'Unreal'), 'villa': (18, 'Villa'), 'penthouse': (18, 'Penthouse'), 'klatscht': (18, 'klatscht'), 'handy': (19, 'Handy'), 'reset': (19, 'Rang'), 'grau': (20, 'grau'), 'huette20': (20, 'Hütte'), 'kommentare': (21, 'Kommentare')}
T.update({k: word(*v) - 0.05 for k, v in M.items()})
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
