# Video 15: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {f"s{k}": st(k) - 0.08 for k in range(len(S))}
T.update({"koerper": word(2, "Und"), "fuenfzig": word(3, "Etwa"), "mg": word(3, "Schon"), "koern": word(3, "Das"), "dopa": word(4, "Und"), "denkt": word(5, "Dein"),
  "mehr": word(6, "Beim"), "noch": word(6, "Und"), "entzug": word(7, "Entzug"), "schmerz": word(7, "Schmerzen"), "zittern": word(7, "Zittern"), "schweiss": word(7, "Schweiß"), "panik": word(7, "Panik"),
  "normal": word(8, "Sondern"), "sucht": word(8, "Das"), "atmung": word(9, "Genau"), "langsam2": word(10, "Und"), "sauer": word(10, "Der", 1), "lippen": word(10, "Die"),
  "goonen": word(11, "Das"), "abschalt": word(11, "Das", 1), "stopp": word(12, "hört"), "notruf": word(13, "Sofort"), "naloxon": word(13, "Naloxon"), "nummer": word(14, "Die")})
T["ende"] = en(len(S) - 1) + 3.2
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
