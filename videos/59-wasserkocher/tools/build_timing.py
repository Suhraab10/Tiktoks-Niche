# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "t1": st(1) - 0.1, "tw16": word(1, "Das") - 0.05, "kw": st(2) - 0.1, "nie": word(2, "Und") - 0.05, "s1": st(3) - 0.1, "last": word(3, "Jetzt") - 0.05,
  "s2": st(4) - 0.1, "abschalt": word(4, "Ab") - 0.05, "abo": st(5) - 0.1, "warb": st(6) - 0.1, "s5": st(6) - 0.1, "dunkel": st(7) - 0.1, "welt": word(7, "Auf") - 0.05,
  "chaos": st(8) - 0.1, "kalt": word(8, "und") - 0.05, "liter": st(9) - 0.1, "neu": st(10) - 0.1, "black": word(10, "Denn") - 0.05,
  "uk": st(11) - 0.1, "tee": word(11, "In") - 0.05, "y90": st(12) - 0.1, "akw": word(12, "So") - 0.05, "frage": st(13) - 0.1, "cut": en(13) + 0.4,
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
