# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "h1": st(1) - 0.1, "dunk": word(1, "und") - 0.05, "mond": st(2) - 0.1, "sat": st(3) - 0.1, "gps": word(3, "Kein") - 0.05,
  "h2": st(4) - 0.1, "luft": word(4, "Und") - 0.05, "druck": word(4, "Denn") - 0.05,
  "h3": st(5) - 0.1, "koch": word(5, "Wasser") - 0.05, "maske": word(5, "und") - 0.05,
  "h4": st(6) - 0.1, "hebt": word(6, "hebst") - 0.05, "schieb": word(6, "Aber") - 0.05, "masse": word(6, "denn") - 0.05,
  "abo": st(7) - 0.1, "warb": st(8) - 0.1, "h5": st(8) - 0.1, "schweb": word(8, "Ein") + 0.3,
  "h7": st(9) - 0.1, "schwarz": word(9, "Der") - 0.05,
  "h9": st(10) - 0.1, "flieh": word(10, "Jetzt") - 0.05, "weg": word(10, "Autos") - 0.05,
  "h12": st(11) - 0.1, "kern": word(11, "Erdkern") - 0.05, "platzt": word(11, "Jetzt") - 0.05,
  "wolke": st(12) - 0.1, "frage": st(13) - 0.1, "cut": en(13) + 0.4,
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
