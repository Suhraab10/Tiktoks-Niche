# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "wie": word(0, "wie") - 0.05, "baecker": st(1) - 0.1, "lehrerin": word(1, "Meine") - 0.05, "nachbar": word(1, "Unser") - 0.05,
  "mir": st(2) - 0.1, "null": word(2, "Null") - 0.05, "beneid": st(3) - 0.1, "jeder": word(3, "Jeder") - 0.05,
  "morgen": st(4) - 0.1, "mE": en(4), "eins": st(5) - 0.05, "wer": word(5, "Wer") - 0.05, "abo": st(6) - 0.1, "aboE": en(6), "warb": st(7) - 0.1, "bfreund": word(7, "Mein") - 0.05, "nachb2": word(7, "Der", 1) - 0.05,
  "schwoer": st(8) - 0.1, "tag": st(9) - 0.1, "zwei": word(9, "zwei") - 0.05, "fuenf": word(9, "fünf") - 0.05, "zwanzig": word(9, "zwanzig") - 0.05,
  "jemehr": st(10) - 0.1, "traue": word(10, "Ich") - 0.05,
  "spiegel": st(11) - 0.1, "springt": st(12) - 0.1, "genau": word(12, "Genau") - 0.05,
  "mensch": st(13) - 0.1, "binich": word(13, "Bin") - 0.05, "versteh": st(14) - 0.1, "dich": st(15) - 0.1, "sondern": word(15, "Sondern") - 0.05,
  "erst": st(16) - 0.1, "dann": word(16, "Dann") - 0.05, "nach47": st(17) - 0.1, "jeden": word(17, "Der", 1) - 0.05, "frage": st(18) - 0.1,
}
T["ende"] = en(len(S) - 1) + 5.5
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
# Lautstärke-Hüllkurve (30 fps) für den Mund
a = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", "assets/voice/voice.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"]), np.int16).astype(np.float32) / 32768
hop = 16000 // 30; n = len(a) // hop; rms = np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(1))
env = np.clip(rms / (np.percentile(rms[rms > 0.01], 95) + 1e-6), 0, 1)
env = np.convolve(env, [0.25, 0.5, 0.25], "same")
assert len(env) > 30 and env.max() > 0.5, "Hüllkurve leer?"
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\nexport const ENVV = " + json.dumps([round(float(x), 2) for x in env]) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
