# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "glocke": st(1) - 0.1, "zu": word(1, "Und") - 0.05, "keiner": st(2) - 0.1, "aber": word(2, "Aber") - 0.05, "jemand": word(2, "jemanden") - 0.05, "danach": word(2, "danach") - 0.05,
  "ich": st(3) - 0.1, "gn": st(4) - 0.1, "gnE": en(4), "rutsch": st(5) - 0.1, "ganz": word(5, "Ganz") - 0.05, "rE": en(5), "bild": st(6) - 0.1, "hebe": word(6, "Ich") - 0.05, "bE": en(6),
  "steht": st(7) - 0.1, "lae": word(7, "lächelt") - 0.05, "sE7": en(7), "morgen": st(8) - 0.1, "links": st(9) - 0.1, "spange": word(9, "Und") - 0.05,
  "mama": st(10) - 0.1, "immer": st(11) - 0.1, "iE": en(11), "merkt": st(12) - 0.1, "aber12": word(12, "Aber") - 0.05, "mE": en(12),
  "nacht2": st(13) - 0.1, "barfuss": word(13, "Barfuß") - 0.05, "drei": word(13, "Um") - 0.05, "fl": st(14) - 0.1, "bald": st(15) - 0.1, "baldE": en(15),
  "wissen": st(16) - 0.1, "reisse": word(16, "Ich", 1) - 0.05, "rE16": en(16), "da": st(17) - 0.1, "echte": word(17, "Die") - 0.05,
  "haemmert": st(18) - 0.1, "schreit": word(18, "Sie", 1) - 0.05, "nichts": word(18, "Aber") - 0.05, "hE": en(18),
  "knarrt": st(19) - 0.1, "kE": en(19), "jetzt": st(20) - 0.1, "jE": en(20),
}
T["ende"] = en(len(S) - 1) + 7.0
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
