# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "t1": st(1) - 0.1, "hose": word(1, "Nur") - 0.05, "t2": st(2) - 0.1, "knie": word(2, "Er") - 0.05,
  "t3": st(3) - 0.1, "dach": word(3, "Sein") - 0.05, "filmen": word(3, "und") - 0.05,
  "t4": st(4) - 0.1, "stadion": word(4, "Er") - 0.05, "broetchen": word(4, "frühstückt") - 0.05,
  "abo": st(5) - 0.1, "warb": st(6) - 0.1, "t5": st(6) - 0.1, "haus": word(6, "Er") - 0.05,
  "t6": st(7) - 0.1, "kran": word(7, "Seine") - 0.05,
  "t7": st(8) - 0.1, "flug": word(8, "Flugzeuge") - 0.05,
  "t10": st(9) - 0.1, "wolken": word(9, "Wolken") - 0.05, "beben": word(9, "und") - 0.05,
  "t12": st(10) - 0.1, "see": word(10, "Er") - 0.05,
  "t14": st(11) - 0.1, "staedte": word(11, "Er") - 0.05, "armee": word(11, "und") - 0.05,
  "t17": st(12) - 0.1, "dland": word(12, "Er") - 0.05,
  "t20": st(13) - 0.1, "all": word(13, "Sein") - 0.05,
  "t22": st(14) - 0.1, "mond": word(14, "Er") - 0.05, "kissen": word(14, "benutzt") - 0.05,
  "t24": st(15) - 0.1, "ball": word(15, "hält") - 0.4,
  "morgen": st(16) - 0.1, "doppelt": word(16, "doppelt") - 0.05,
  "frage": st(17) - 0.1, "cut": en(17) + 0.4,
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
