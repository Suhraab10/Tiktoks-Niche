# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "aber": word(0, "Aber") - 0.05, "acht": st(1) - 0.1, "konto": word(1, "Eine") - 0.05, "lambo": st(2) - 0.1, "autohaus": word(2, "Autohaus") - 0.05,
  "fuenfzig": st(3) - 0.1, "kaum": word(3, "Kaum") - 0.05, "hyper": st(4) - 0.1, "alle": word(4, "Alle") - 0.05, "jets": st(5) - 0.1, "flotte": word(5, "Eine") - 0.05,
  "yacht": st(6) - 0.1, "heli": word(6, "Mit") - 0.05, "insel": st(7) - 0.1, "abo": st(8) - 0.1, "warb": st(9) - 0.1, "basket": word(9, "Also") - 0.05,
  "warriors": st(10) - 0.1, "lakers": word(10, "Die", 1) - 0.05, "celtics": word(10, "Die", 2) - 0.05, "bulls": word(10, "Die", 3) - 0.05, "gekauft": word(10, "Gekauft") - 0.05,
  "real": st(11) - 0.1, "barca": word(11, "Barcelona") - 0.05, "ach": st(12) - 0.1, "fuenfzig2": word(12, "fünfzig") - 0.05,
  "nacht": st(13) - 0.1, "wie": word(13, "Wie") - 0.05, "lambos": st(14) - 0.1, "firma": st(15) - 0.1, "apple": word(15, "Apple") - 0.05, "moment": st(16) - 0.1,
  "schulden": st(17) - 0.1, "fast": word(17, "Ich", 1) - 0.05, "anruf": st(18) - 0.1, "frage": st(19) - 0.1, "cut": en(19) + 0.4,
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
