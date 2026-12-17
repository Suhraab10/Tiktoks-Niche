# Video 70: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'mitkommt': (0, 'mitkommt'), 'lena0': (0, 'Lena'), 'sprach1': (1, 'Sprachnachricht'), 'sieben': (1, 'sieben'), 'warum': (2, 'Warum'), 'lange': (2, 'lange'), 'ja3': (3, 'Ja'), 'sechs': (3, 'sechs'), 'crush': (4, 'Crush'), 'aufmerk': (5, 'Aufmerksamkeit'), 'reden5': (5, 'reden'), 'hoff': (6, 'Hoff'), 'wahrheit': (6, 'Wahrheit'), 'muehe': (7, 'Mühe'), 'bruder': (7, 'Bruder'), 'drauflos': (8, 'drauflos'), 'sprechen9': (9, 'Sprechen'), 'schreiben': (9, 'Schreiben'), 'tippen': (10, 'Tippen'), 'korrigieren': (10, 'korrigieren'), 'ungefiltert': (11, 'ungefiltert'), 'bequem': (12, 'bequem'), 'arbeit': (12, 'Arbeit'), 'anhoeren': (13, 'anhören'), 'text13': (13, 'Text'), 'doppelt14': (14, 'doppelt'), 'trick': (15, 'Trick'), 'eich': (15, 'Eichhörnchen'), 'fertig': (15, 'fertig'), 'abend': (16, 'Abend'), 'neun': (16, 'neun'), 'nummer': (17, 'Nummer'), 'kumpel': (17, 'Kumpel'), 'zone': (18, 'Bruder-Zone'), 'offiziell': (18, 'offiziell')}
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
