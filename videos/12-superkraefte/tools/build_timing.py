# Video 12: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "nuetz": word(0, "Nicht"), "g1": st(1) - 0.1, "spiegel": word(1, "Spiegel"), "niemand": word(1, "und"),
  "g2": st(2) - 0.08, "legend": word(2, "Das"), "g3": st(3) - 0.1, "erschreckt": word(3, "erschreckt"), "schleicht": word(3, "schleicht"),
  "g4": st(4) - 0.1, "aber": word(4, "Aber"), "klam": word(4, "Seine"), "p5": st(5) - 0.08, "g6": st(6) - 0.1, "alle": word(6, "Alle"), "peinlich": word(6, "Peinlich"),
  "m7": st(7) - 0.12, "gedanken": word(7, "Max", 1), "und7": word(7, "Und"), "crush": word(7, "bei", 1), "m8": st(8) - 0.1, "spind": word(8, "ganz"),
  "c9": st(9) - 0.08, "m10": st(10) - 0.08, "besser": word(10, "Und"), "k11": st(11) - 0.1, "k12": st(12) - 0.08, "m13": st(13) - 0.08,
  "l14": st(14) - 0.12, "super": word(14, "Lisa", 1), "haus": word(14, "Hausaufgaben"), "rennen": word(14, "Jedes"), "spaet": word(14, "Nie"),
  "l15": st(15) - 0.1, "schiesst": word(15, "Sie"), "einkauf": word(15, "Und"), "l16": st(16) - 0.08, "mist": word(16, "Mist"),
  "a17": st(17) - 0.12, "g18": st(18) - 0.08, "m19": st(19) - 0.08, "l20": st(20) - 0.08, "q21": st(21) - 0.12, "ueberlegt": word(21, "Und"), "albtraum": word(21, "Albtraum"),
}
T["ende"] = en(len(S) - 1) + 2.4
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2), "k": k} for k in range(len(S))]
pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", "assets/voice/voice.wav", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"]), dtype=np.int16).astype(np.float32) / 32768
hop = 800; n = int(T["ende"] * 30) + 2; env = []
for i in range(n):
    a = pcm[i * hop:(i + 1) * hop]; env.append(float(np.sqrt(np.mean(a * a))) if len(a) else 0.0)
env = np.array(env); env = np.clip(env / (np.percentile(env[env > 0.005], 90) + 1e-6), 0, 1.2)
MOUTH = [round(float(x), 2) for x in env]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\nexport const MOUTH = " + json.dumps(MOUTH) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
