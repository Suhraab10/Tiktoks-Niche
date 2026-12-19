# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'ecken': (0, 'Ecken'), 'gr': (0, 'Geheimratsecken'), 'mama': (1, 'Mama'), 'glatze1': (1, 'Glatze'), 'opa2': (2, 'Opa'), 'bisschen': (3, 'bisschen'), 'gen': (4, 'Gen'), 'x4': (4, 'X-Chromosom'), 'jungs': (5, 'Jungs'), 'mama5': (5, 'Mama'), 'opa5': (5, 'Opa'), 'halbe': (6, 'halbe'), 'zweihundert': (7, 'zweihundert'), 'meisten': (8, 'meisten'), 'papa9': (9, 'Papa'), 'glatze10': (10, 'Glatze'), 'risiko': (10, 'Risiko'), 'papa11': (11, 'Papa'), 'opas': (11, 'Opas'), 'onkel': (11, 'Onkel'), 'hormon': (12, 'Hormon'), 'dht': (12, 'DHT'), 'testosteron': (13, 'Testosteron'), 'schrumpfen': (13, 'schrumpfen'), 'duenner': (14, 'dünner'), 'kuerzer': (14, 'kürzer'), 'wachsen': (14, 'wachsen'), 'hinterkopf': (15, 'Hinterkopf'), 'haarkranz': (15, 'Haarkranz'), 'schlaefen': (16, 'Schläfen'), 'ecken16': (16, 'Ecken'), 'panik': (17, 'Panik'), 'normal': (17, 'normal'), 'hautarzt': (17, 'Hautarzt'), 'opa18': (18, 'Opa'), 'papa18': (18, 'Papa'), 'peruecke': (18, 'Perücke')}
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
