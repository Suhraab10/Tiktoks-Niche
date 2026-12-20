# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'leyla': (0, 'Leyla'), 'ehre': (0, 'Ehre'), 'warm': (1, 'warm'), 'pic': (1, 'Piç'), 'baecker': (2, 'Bäcker'), 'handy': (2, 'Handy'), 'freundinnen': (2, 'Freundinnen'), 'schwimmbad': (2, 'Schwimmbad'), 'leute': (4, 'Leute'), 'ruf': (4, 'Ruf'), 'jungs': (5, 'Jungs'), 'tochter5': (5, 'Tochter'), 'verwandtschaft': (5, 'Verwandtschaft'), 'gleich': (5, 'Gleich'), 'weiter': (6, 'weiter'), 'entscheidungen': (7, 'Entscheidungen'), 'kontrolle7': (7, 'Kontrolle'), 'schutz': (8, 'Schutz'), 'unfaelle': (8, 'Unfälle'), 'schlaegereien': (8, 'Schlägereien'), 'sicherheit': (9, 'Sicherheit'), 'kontrolle9': (9, 'Kontrolle'), 'herkunft': (10, 'Herkunft'), 'ueberall': (10, 'überall'), 'einsperrt': (11, 'einsperrt'), 'strafbar': (11, 'strafbar'), 'freiheitsberaubung': (11, 'Freiheitsberaubung'), 'hilfetelefon': (12, 'Hilfetelefon'), 'kummer': (12, 'Kummer'), 'ruhig': (13, 'ruhig'), 'zugehoert': (13, 'zugehört'), 'baecker14': (14, 'Bäcker'), 'emre14': (14, 'Elias'), 'kommentare': (15, 'Kommentare'), 'mensch': (16, 'Mensch')}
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
