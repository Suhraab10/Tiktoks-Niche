# Video 123: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'pic': (0, 'Piç'), 'name': (0, 'Konygebony'), 'stirn0': (0, 'Stirn'), 'amina': (1, 'Amena'), 'drinnen': (1, 'drinnen'), 'still': (2, 'still'), 'zoom': (4, 'zoomen'), 'nah': (4, 'Ganz'), 'k3000': (4, '3000'), 'oberste': (5, 'oberste'), 'wochen': (5, 'Wochen'), 'leder': (6, 'Lederhaut'), 'mm': (6, 'Millimeter'), 'gleich': (6, 'gleich'), 'wunde': (7, 'Wunde'), 'fress': (7, 'Fresszellen'), 'gross': (8, 'groß'), 'schlucken': (8, 'schlucken'), 'stecken': (8, 'stecken'), 'aufgegeben': (9, 'aufgegeben'), 'lost': (9, 'lost'), 'lymph': (10, 'Lymphknoten'), 'faerben': (10, 'färben'), 'pigmente': (11, 'Farbpigmente'), 'rot': (11, 'Rote'), 'allergie': (11, 'Allergien'), 'eu': (12, 'EU'), 'verboten': (12, 'verboten'), 'entz': (13, 'Entzündungen'), 'laser': (13, 'Weglasern'), 'sitzungen': (13, 'Sitzungen'), 'stirn14': (14, 'Stirn'), 'sucuk': (15, 'selbst'), 'namen15': (15, 'liegst'), 'bro': (16, 'Bro'), 'kommentare': (17, 'Kommentare'), 'stuhl': (18, 'Stuhl'), 'weglasern2': (18, 'Weglasern')}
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
