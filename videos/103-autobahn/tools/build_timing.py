# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'autobahn0': (0, 'Autobahn'), 'mythos2': (2, 'Mythos'), 'nein': (3, 'Nein'), 'kreuzungen': (4, 'Kreuzungen'), 'italien': (5, 'Italien'), 'peinlichste': (6, 'Peinlichste'), 'gleich': (6, 'Gleich'), 'ingenieure': (7, 'Ingenieure'), 'hamburg': (7, 'Hamburg'), 'frankfurt': (7, 'Frankfurt'), 'basel': (7, 'Basel'), 'dagegen': (8, 'dagegen'), 'reiche': (9, 'reiche'), 'adenauer': (10, 'Adenauer'), 'bonn': (10, 'Bonn'), 'jahr': (11, 'Jahr'), 'landstrasse': (12, 'Landstraße'), 'erste': (13, 'erste'), 'ihre': (13, 'ihre'), 'plaene': (14, 'Pläne'), 'idee': (14, 'Idee'), 'millionen': (15, 'Millionen'), 'uebertrieben': (15, 'übertrieben'), 'hunderttausend': (15, 'hunderttausend'), 'geld': (15, 'Geld'), 'geklaut': (16, 'geklaut'), 'fuehrerschein': (18, 'Führerschein')}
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
