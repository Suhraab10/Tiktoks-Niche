# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'probier': (0, 'Probier'), 'klappt': (0, 'klappt'), 'zappelst': (1, 'zappelst'), 'lachst': (1, 'lachst'), 'selbst': (2, 'selbst'), 'nichts': (2, 'nichts'), 'haut': (3, 'Haut'), 'finger': (3, 'Finger'), 'anders': (3, 'anders'), 'kopf': (4, 'Kopf'), 'genial': (4, 'genial'), 'spoiler': (5, 'Spoiler'), 'voraus': (5, 'Voraus'), 'weiter': (6, 'Weiter'), 'kleinhirn': (7, 'Kleinhirn'), 'plant': (7, 'plant'), 'kopie': (8, 'Kopie'), 'bauch': (9, 'Bauch'), 'hier': (9, 'hier'), 'stark': (9, 'stark'), 'bescheid': (10, 'Bescheid'), 'leiser': (10, 'leiser'), 'ueberraschung': (11, 'Überraschung'), 'kein': (11, 'kein'), 'fremden': (12, 'fremden'), 'alarm': (12, 'Alarm'), 'roboter': (13, 'Roboter'), 'kaum': (14, 'kaum'), 'verz': (14, 'Verzögerung'), 'kitzelig': (14, 'kitzelig'), 'vorhersage': (15, 'Vorhersage'), 'gepasst': (15, 'gepasst'), 'ratten': (16, 'Ratten'), 'hoeren': (16, 'hören'), 'gefahr': (17, 'Gefahr'), 'eigenen': (17, 'eigenen'), 'ueberraschen': (18, 'überraschen')}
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
