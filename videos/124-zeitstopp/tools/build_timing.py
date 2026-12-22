# Video 124: Zeitmarken (T: s0…s19 = Satzanfänge + Wort-Marken), Sprechfenster (TALK), Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": max(0, st(k) - 0.08) for k in range(len(S))}
M = {'aufg': (0, 'Aufgabe'), 'nichts': (0, 'nichts'), 'pic': (1, 'Piç'), 'uhr': (1, 'Uhr'), 'starrt': (1, 'starrt'), 'seite': (1, 'Seite'), 'krise': (2, 'Krise'), 'schnipp': (4, 'schnippst'), 'stille': (4, 'Stille'), 'friert': (4, 'friert'), 'kreide': (5, 'Kreide'), 'niesen': (5, 'Niesen'), 'gleich': (5, 'gleich'), 'handy': (6, 'Handy'), 'foto': (6, 'Foto'), 'loesung': (6, 'Lösung'), 'zwei7': (7, 'zwei'), 'vier': (7, 'Vier'), 'maschine': (7, 'Maschine'), 'fertig': (8, 'Fertig'), 'sekunde': (8, 'Sekunde'), 'marie': (9, 'Marie'), 'lachen': (9, 'Lachen'), 'jungs': (10, 'Jungs'), 'schwarm': (10, 'Schwarm'), 'naeher': (11, 'Näher'), 'stoppst': (11, 'stoppst'), 'nein': (12, 'Nein'), 'zettel': (13, 'Zettel'), 'pause13': (13, 'Pause'), 'verkauf': (14, 'Pausenverkauf'), 'verk': (14, 'Verkäuferin'), 'donuts': (15, 'Donuts'), 'schoko': (15, 'Schoko'), 'streusel': (15, 'Streusel'), 'vanille': (15, 'Vanille'), 'reingeht': (15, 'reingeht'), 'geld': (18, 'Geld'), 'dieb': (18, 'Dieb'), 'platz': (19, 'Platz'), 'schnipp2': (19, 'Schnipp'), 'laeuft': (19, 'läuft'), 'niest': (20, 'niest'), 'findet': (20, 'findet'), 'dreht': (20, 'dreht'), 'laechelt': (20, 'lächelt'), 'kommentare': (24, 'Kommentare'), 'woche': (25, 'Woche'), 'schnippst2': (25, 'schnippst'), 'nichtalles': (5, 'eingefroren'), 'knacken': (16, 'Knacken'), 'bewegt': (16, 'bewegt'), 'drehst': (17, 'drehst'), 'nichts17': (17, 'Nichts'), 'perfekt': (21, 'perfekt'), 'fluestert': (21, 'flüstert'), 'nette': (22, 'Nette'), 'gesehen': (22, 'gesehen'), 'nie': (23, 'nie'), 'erauch': (25, 'auch')}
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
