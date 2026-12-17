# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'plant': (0, 'Wochenende'), 'sieben': (0, 'sieben'), 'abgest': (0, 'abgestimmt'), 'einer': (1, 'einer'), 'lukas1': (1, 'Lukas'), 'warum': (2, 'Warum'), 'nie': (2, 'nie'), 'privat': (3, 'privat'), 'sofort3': (3, 'sofort'), 'drei3': (3, 'drei'), 'rufst': (4, 'rufst'), 'klingeln': (4, 'Klingeln'), 'gruppe5': (5, 'Gruppe'), 'weg5': (5, 'verschluckt'), 'trick6': (6, 'Trick'), 'eins': (7, 'eins'), 'batman': (7, 'Batman'), 'stadt': (7, 'Stadt'), 'zwei': (8, 'zwei'), 'zeit': (8, 'Zeitreisender'), 'jahr': (8, 'Jahr'), 'drei9': (9, 'drei'), 'oma': (9, 'Oma'), 'findet': (9, 'findet'), 'echt': (10, 'echte'), 'lustig': (10, 'lustiger'), 'jeder': (11, 'jeder'), 'anderer': (11, 'anderer'), 'effekt': (12, 'Zuschauer'), 'weniger': (12, 'weniger'), 'privat13': (13, 'Privat'), 'klar': (13, 'sonnenklar'), 'zweih': (14, 'zweihundert'), 'stumm': (15, 'stumm'), 'unten': (15, 'unten'), 'sticker': (16, 'Sticker'), 'sprach': (16, 'Sprach'), 'trick': (17, 'Trick'), 'namen': (17, 'Namen'), 'samstag': (17, 'Samstag'), 'sofort17': (17, 'sofort'), 'wochen': (18, 'Wochen'), 'dabei': (18, 'dabei'), 'bloed': (18, 'blöd'), 'letzte': (18, 'letzte')}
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
