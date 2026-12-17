# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'licht1': (1, 'Licht'), 'ueberall': (1, 'überall'), 'kreisen': (2, 'kreisen'), 'knallen': (2, 'knallen'), 'lieben': (3, 'lieben'), 'stimmt': (3, 'stimmt'), 'mond4': (4, 'Mond'), 'kompass': (4, 'Kompass'), 'stelle': (5, 'Stelle'), 'perfekt': (5, 'Perfekt'), 'verrueckt6': (6, 'verrückter'), 'lampe7': (7, 'Lampe'), 'kreis': (7, 'Kreis'), 'logisch': (8, 'logisch'), 'zeitlupe': (9, 'Zeitlupe'), 'seltsam': (9, 'Seltsames'), 'ruecken': (10, 'Rücken'), 'hell': (11, 'hell'), 'oben': (11, 'oben'), 'himmel11': (11, 'Himmel'), 'gerade': (12, 'gerade'), 'falsch': (13, 'falscher'), 'kippt': (13, 'kippt'), 'kopf': (14, 'Kopf'), 'stuerzt': (14, 'stürzt'), 'sterben': (15, 'sterben'), 'gefressen': (15, 'gefressen'), 'aus': (17, 'aus'), 'warmes': (17, 'Warmes'), 'dumm': (18, 'dumm'), 'oben18': (18, 'oben')}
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
