# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "n1": st(1) - 0.1, "wecker": word(1, "Wecker") - 0.05, "normal": word(1, "Alles") - 0.05,
  "n2": st(2) - 0.1, "donn": word(2, "Ich") - 0.05,
  "anrufe": st(3) - 0.1, "chef": word(3, "Mein") - 0.05, "mutter": word(3, "Meine") - 0.05, "polizei": word(3, "Polizei") - 0.05,
  "n3": st(4) - 0.1, "bart": st(5) - 0.1, "kuehl": word(5, "der") - 0.05, "gefeuert": word(5, "gefeuert") - 0.05,
  "abo": st(6) - 0.1, "warb": st(7) - 0.1, "n4": st(7) - 0.1, "geb": st(8) - 0.1, "weih": word(8, "Weihnachten") - 0.05, "silv": word(8, "Silvester") - 0.05,
  "wohnung": st(9) - 0.1, "familie": word(9, "An") - 0.05, "moebel": word(9, "Möbelstück") - 0.05,
  "n5": st(10) - 0.1, "glueck": st(11) - 0.1, "schwester": word(11, "Meine") - 0.05,
  "angst": st(12) - 0.1, "kaffee": word(12, "Ich", 1) - 0.05, "augen": word(12, "Aber") - 0.05,
  "n6": st(13) - 0.1, "auf6": st(14) - 0.1, "robo": word(14, "Roboter") - 0.05, "keiner": word(14, "Und") - 0.05,
  "n7": st(15) - 0.1, "museum": st(16) - 0.1, "glas": word(16, "Hinter") - 0.05, "schild": word(16, "Auf", 1) - 0.05,
  "eintritt": st(17) - 0.1, "muede": word(17, "Und") - 0.05, "frage": st(18) - 0.1, "cut": en(18) + 0.4,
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
