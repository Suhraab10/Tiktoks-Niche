# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "gar": word(0, "Gar") - 0.05, "waehl": st(1) - 0.1, "emo": word(1, "Zu") - 0.05, "fuss": word(1, "Wegen") - 0.05,
  "bank": st(2) - 0.1, "unter": word(2, "Nur") - 0.05, "auto": st(3) - 0.1, "hinten": word(3, "Männer") - 0.05,
  "schule": st(4) - 0.1, "faecher": word(4, "Fächer") - 0.05, "laecheln": word(4, "hübsch") - 0.05,
  "papa": st(5) - 0.1, "sechs": word(5, "Um") - 0.05, "pant": word(5, "Die") - 0.05, "frisur": word(5, "Die", 1) - 0.05,
  "mama": st(6) - 0.1, "frage": st(7) - 0.1, "fE": en(7), "strahlt": st(8) - 0.1, "kuchen": word(8, "Drei") - 0.05,
  "ich": st(9) - 0.1, "buerger": word(9, "Ich") - 0.05, "lachen": st(10) - 0.1, "lehrerin": word(10, "Meine") - 0.05, "werE": en(11),
  "sammle": st(12) - 0.1, "zehn": word(12, "Zehntausend") - 0.05, "rathaus": st(13) - 0.1, "regen": word(13, "Im") - 0.05,
  "volk": st(14) - 0.1, "erste": word(14, "Männer") - 0.05, "jeder": st(15) - 0.1, "beteil": word(15, "Wahlbeteiligung") - 0.05,
  "hemd": st(16) - 0.1, "gebuegelt": word(16, "Gebügelt") - 0.05, "erg": st(17) - 0.1, "dafuer": word(17, "dafür") - 0.05,
  "abends": st(18) - 0.1, "papa2": st(19) - 0.1, "steuern": word(19, "Steuern") - 0.05, "mittag": word(19, "Ich") - 0.05, "pE": en(19),
  "einzig": st(20) - 0.1, "montag": word(20, "Und") - 0.05, "frage2": st(21) - 0.1,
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
