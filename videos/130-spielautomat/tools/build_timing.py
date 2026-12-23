# Video 130: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'komm2': (0, 'Komm', 1), 'drei0': (0, 'Drei'), 'stopp1': (1, 'Stopp', 0), 'stopp2': (1, 'Stopp', 1), 'stopp3': (1, 'Stopp', 2), 'kirsche': (2, 'Kirsche'), 'knapp': (2, 'knapp'), 'gleich': (4, 'Gleich'), 'dopamin': (5, 'Dopamin'), 'kein6': (6, 'kein'), 'vorfreude': (6, 'Vorfreude'), 'gewinnen7': (7, 'Gewinnen'), 'davor': (7, 'davor'), 'drehen': (7, 'drehen'), 'trick1': (8, 'Trick'), 'nie': (8, 'nie'), 'tauben': (9, 'Tauben'), 'manchmal': (9, 'manchmal'), 'pickten': (9, 'pickten'), 'trick2': (10, 'Trick'), 'beinahe': (10, 'Beinahe'), 'sieben1': (10, 'Sieben', 0), 'sieben2': (10, 'Sieben', 1), 'kirsche10': (10, 'Kirsche'), 'gewinn11': (11, 'Gewinn'), 'nochmal': (11, 'nochmal'), 'trick3': (12, 'Trick'), 'euro': (12, 'Euro'), 'fuenfzig': (12, 'fünfzig'), 'verloren': (13, 'verloren'), 'feiert': (13, 'feiert'), 'dauer': (14, 'Dauer'), 'gewinnt14': (14, 'gewinnt'), 'echt': (15, 'echt'), 'weg': (15, 'weg'), 'kommentare': (16, 'Kommentare')}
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
