# Video 125: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'gebaut0': (0, 'gebaut'), 'grill': (1, 'Grill'), 'satz': (1, 'Satz'), 'gehoert': (2, 'gehört'), 'faktencheck': (4, 'Faktencheck'), 'drei': (4, 'Drei'), 'gleich': (4, 'gleich'), 'myth1': (5, 'Mythos'), 'sechs': (5, 'sechs'), 'j1938': (5, '1938'), 'punkt': (6, 'Punkt'), 'warte': (6, 'Warte'), 'welt': (7, 'Weltwirtschaft'), 'programme': (7, 'Arbeitsprogramme'), 'frauen': (8, 'Frauen'), 'juden': (8, 'Juden'), 'wehr': (8, 'Wehrpflicht'), 'pump': (9, 'Pump'), 'aufr': (9, 'Aufrüstung'), 'myth2': (10, 'Mythos'), 'auto': (10, 'Auto'), 'marke': (10, 'Marke'), 'kein': (11, 'Kein'), 'fabrik': (11, 'Fabrik'), 'weg': (11, 'weg'), 'myth3': (12, 'Mythos'), 'avus': (12, 'AVUS'), 'nurauto': (12, 'Straße'), 'verein': (13, 'Verein'), 'hamburg': (13, 'Hamburg'), 'basel': (13, 'Basel'), 'partei': (14, 'Partei'), 'dagegen': (14, 'dagegen'), 'j1932': (15, '1932'), 'eroeffnet': (15, 'eröffnet'), 'koeln': (15, 'Köln'), 'konrad': (16, 'Konrad'), 'macht': (16, 'Macht'), 'dreist': (17, 'dreist'), 'landstr': (17, 'Landstraße'), 'angeblich': (18, 'angeblich'), 'plaene': (18, 'Pläne'), 'schnell': (19, 'schnell'), 'lohn': (19, 'Lohn'), 'zwang': (19, 'Zwangsarbeitern'), 'erfunden': (20, 'Erfunden'), 'propaganda': (20, 'Propaganda'), 'sechzig': (21, 'sechzig'), 'juden21': (21, 'Juden'), 'kommentare': (22, 'Kommentare'), 'grillen': (23, 'Grillen'), 'wieder': (23, 'wieder')}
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
