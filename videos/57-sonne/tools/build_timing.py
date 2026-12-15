# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "t1": st(1) - 0.1, "osten": word(1, "Zum") - 0.05, "party": st(2) - 0.1, "t3": st(3) - 0.1, "mel": word(3, "Dein") - 0.05,
  "t7": st(4) - 0.1, "hitze": word(4, "In") - 0.05, "t10": st(5) - 0.1, "verdorr": word(5, "Ohne") - 0.05,
  "abo": st(6) - 0.1, "warb": st(7) - 0.1, "nacht": st(7) - 0.1, "kalt": word(7, "Es") - 0.05,
  "m1": st(8) - 0.1, "sturm": word(8, "Zwischen") - 0.05, "m3": st(9) - 0.1, "schnee": word(9, "Das") - 0.05, "wueste": word(9, "Bei") - 0.05,
  "ozean": st(10) - 0.1, "kont": word(10, "Am") - 0.05, "ende1": st(11) - 0.1, "streifen": word(11, "den") - 0.05, "mensch": word(11, "Dort") - 0.05,
  "frage": st(12) - 0.1, "cut": en(12) + 0.4,
}
T["ende"] = T["cut"] + 3.6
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
