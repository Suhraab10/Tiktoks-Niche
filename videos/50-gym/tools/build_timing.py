# Erzeugt assets/timing.js (Szenen-Zeitmarken, Sprech-Fenster, Lautstärke-Hüllkurve für Lippensync) aus skript.json, words.json, voice.wav
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "ausser": word(0, "Außer") - 0.05, "baeck": st(1) - 0.1, "nach": word(1, "Mein") - 0.05, "hat": word(1, "Hat") - 0.05,
  "rund": st(2) - 0.1, "ich": word(2, "Und") - 0.05, "fuenf": word(2, "Fünf") - 0.05, "halle": st(3) - 0.1, "keine": word(3, "Und") - 0.05,
  "huss": st(4) - 0.05, "hussE": en(4), "komisch": st(5) - 0.1, "wachs": word(5, "Mit") - 0.05, "sek": word(5, "In", 1) - 0.05,
  "bank": st(6) - 0.1, "knie": word(6, "Nach", 1) - 0.05, "abo": st(7) - 0.1, "warb": st(8) - 0.1, "mund": word(8, "Mit") - 0.05, "keiner": word(8, "Aber") - 0.05,
  "croi": st(9) - 0.1, "kopf": word(9, "Mein") - 0.05,
  "hart": st(10) - 0.1, "brust": word(10, "Brust") - 0.05, "ruecken": word(10, "Rücken") - 0.05, "schult": word(10, "Schultern") - 0.05, "bus": word(10, "Ich", 1) - 0.05,
  "pump": st(11) - 0.1, "letzt": st(12) - 0.1, "ab": word(12, "Und") - 0.05, "schweb": st(13) - 0.1, "unter": word(13, "Unter") - 0.05,
  "ehrlich": st(14) - 0.1, "frage": st(15) - 0.1, "cut": en(15) + 0.4,
}
T["ende"] = T["cut"] + 4.2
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
