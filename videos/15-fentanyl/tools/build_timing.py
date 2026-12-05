# Video 15: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
NM = json.load(open("tools/_segnames.json")); I = {n: k for k, n in enumerate(NM)}
T = {n: st(k) - 0.08 for k, n in enumerate(NM)}
T.update({"koerper": word(I["s2"], "Und"), "fuenfzig": word(I["s3"], "Etwa"), "mg": word(I["s3"], "Schon"), "koern": word(I["s3"], "Das"), "dopa": word(I["s4"], "Und"), "denkt": word(I["s5"], "Dein"),
  "mehr": word(I["s6"], "Beim"), "noch": word(I["s6"], "Und"), "entzug": word(I["s7"], "Entzug"), "schmerz": word(I["s7"], "Schmerzen"), "zittern": word(I["s7"], "Zittern"), "schweiss": word(I["s7"], "Schweiß"), "panik": word(I["s7"], "Panik"),
  "normal": word(I["s8"], "Sondern"), "sucht": word(I["s8"], "Das"), "atmung": word(I["s9"], "Genau"), "langsam2": word(I["s10"], "Und"), "sauer": word(I["s10"], "Der", 1), "lippen": word(I["s10"], "Die"),
  "goonen": word(I["s11"], "Das"), "abschalt": word(I["s11"], "Das", 1), "stopp": word(I["s12"], "hört"), "notruf": word(I["s13"], "Sofort"), "naloxon": word(I["s13"], "Naloxon"), "nummer": word(I["s14"], "Die"), "j3b": word(I["j3"], "Leider"), "j4b": word(I["j4"], "Wie")})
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
