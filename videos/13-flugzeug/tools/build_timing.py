# Video 13: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "t1": st(1) - 0.1, "pass": word(1, "Hundertachtzig"), "hoch": word(1, "Zehntausend"), "ruhig": word(1, "Alles"), "kaffee": st(2) - 0.1,
  "knall": word(3, "ein"), "zittert": word(3, "Das"), "brennt": st(4) - 0.08, "hebel": st(5) - 0.1, "ruhe": word(5, "Kurz"), "dann": word(5, "Und"), "faellt": word(5, "fällt"),
  "hoehe": st(6) - 0.08, "schub": st(7) - 0.1, "unter": word(7, "Unter"), "fluss": word(7, "und", 0), "mayday": st(8) - 0.1, "landen": word(8, "Wir"),
  "tower": st(9) - 0.1, "zeit": st(10) - 0.1, "mikro": word(10, "Mikrofon"), "kapitaen": st(11) - 0.1, "fest": word(11, "Festhalten"),
  "schreien": st(12) - 0.1, "naeher": word(12, "Der"), "m300": word(12, "Dreihundert"), "m100": word(12, "Hundert", 0), "m50": word(12, "Fünfzig"),
  "nase": st(13) - 0.1, "aufprall": st(14) - 0.05, "wasser": word(14, "Wasser"), "stille": word(14, "Stille"), "um": st(15) - 0.1, "alle": word(15, "Alle"),
  "co": st(16) - 0.1, "frage": st(17) - 0.1, "nerven": word(17, "Hättest"),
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
