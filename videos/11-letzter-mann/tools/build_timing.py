# Video 11: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "bed": st(1) - 0.15, "komisch": word(1, "irgendwas"), "leer": st(2) - 0.12, "digger": word(2, "Digger"),
  "hallo": st(3) - 0.1, "wo": word(3, "Wo"), "news": st(4) - 0.2, "ich": st(5) - 0.1, "face": st(6) - 0.1, "handy": word(6, "Handy"),
  "tuff": st(7) - 0.1, "da": st(8) - 0.12, "chase": en(8) + 0.05, "selfies": word(9, "Selfies"), "heli": word(9, "Hubschrauber"),
  "geb": st(10) - 0.1, "tuer": word(10, "Tür"), "ab": word(10, "Abschließen"), "plan": st(11) - 0.1, "keiner": word(11, "Mich"),
  "hey": st(12) - 0.1, "nein": st(13) - 0.08, "vers": st(14) - 0.25, "zwei": word(14, "zwei"), "bro": st(15) - 0.1, "chill": st(16) - 0.1, "bart": st(17) - 0.1, "locker": word(17, "warum"),
  "reveal": st(18) - 0.08, "hab": word(18, "Hab"), "verk": st(19) - 0.08, "cage": word(19, "Und"), "frage": st(20) - 0.1,
}
T["ende"] = en(len(S) - 1) + 2.8
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
# Mund-Hüllkurve aus der Stimme (nur für den Helden genutzt)
pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", "assets/voice/voice.wav", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"]), dtype=np.int16).astype(np.float32) / 32768
hop = 800; n = int(T["ende"] * 30) + 2; env = []
for i in range(n):
    a = pcm[i * hop:(i + 1) * hop]; env.append(float(np.sqrt(np.mean(a * a))) if len(a) else 0.0)
env = np.array(env); env = np.clip(env / (np.percentile(env[env > 0.005], 90) + 1e-6), 0, 1.2)
MOUTH = [round(float(x), 2) for x in env]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\nexport const MOUTH = " + json.dumps(MOUTH) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
