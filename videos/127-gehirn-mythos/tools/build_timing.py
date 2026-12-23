# Video 127: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'zehn0': (0, 'zehn'), 'filmen': (1, 'Filmen'), 'tiktok': (1, 'TikTok'), 'kumpel': (1, 'Kumpel'), 'check': (3, 'Mythos-Check'), 'gleich': (3, 'gleich'), 'schlaefst': (3, 'schläfst'), 'scan': (4, 'Gehirnscan'), 'hand': (5, 'Hand'), 'hier5': (5, 'Hier'), 'musik': (6, 'Musik'), 'hier6': (6, 'hier'), 'satz': (7, 'Satz'), 'hier7': (7, 'hier'), 'alles': (8, 'alles'), 'schlaf': (9, 'Schlaf'), 'sortiert': (9, 'sortiert'), 'zweiter': (10, 'Zweiter'), 'zwei': (10, 'zwei'), 'zwanzig': (11, 'zwanzig'), 'energie': (11, 'Energie'), 'neunzig': (12, 'Neunzig'), 'bezahlen': (12, 'bezahlen'), 'dritter': (13, 'Dritter'), 'verletzt': (13, 'verletzt'), 'merkst': (13, 'merkst'), 'mythos14': (14, 'Mythos'), 'zitaten': (14, 'Zitaten'), 'ratgeber': (14, 'Ratgeber'), 'durch': (15, 'durchgefallen'), 'hundert': (16, 'hundert'), 'gleichzeitig': (16, 'gleichzeitig'), 'feuern': (17, 'feuern'), 'krampf': (17, 'Krampfanfall'), 'kommentare': (18, 'Kommentare'), 'sagt': (19, 'sagt')}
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
