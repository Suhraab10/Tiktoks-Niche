# Video 22: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
import json, subprocess
import numpy as np
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
NM = json.load(open("tools/_segnames.json")); I = {n: k for k, n in enumerate(NM)}
T = {n: st(k) - 0.08 for k, n in enumerate(NM) if seg[k]}
w = lambda n, txt, nth=0: word(I[n], txt, nth)
T.update({"weiss": w("s1", "weiß"), "idee": w("s1", "Idee"), "alle": w("x1", "alle"), "duck": w("s2", "Duck"), "formen": w("s2", "Formen"), "werfen": w("s2", "Werfen"), "voll": w("s3", "Volltreffer"), "ab": w("s3", "Ab"), "gegen": w("s3", "Gegenangriff"), "mitten": w("s4", "Mitten"), "okay": w("s4", "Okay"), "jetzt": w("s4", "jetzt"), "krieg": w("s4", "Krieg"), "eil": w("n1", "Eilmeldung"), "haus": w("s6", "Haustür"), "also": w("s6", "Also"), "fenster": w("s6", "Fenster"), "latern": w("s7", "Laternen"), "dann": w("s8", "Dann"), "hub": w("s8", "Hubschrauber"), "renn": w("s9", "rennen"), "schnapp": w("s9", "schnappst"), "schl": w("s10", "schlägt"), "duckst": w("s10", "duckst"), "haust": w("s10", "haust"), "schnee": w("s10", "Schnee"), "du50": w("s11", "Du"), "groll": w("s12", "grollt"), "lawine": w("s12", "Lawine"), "spring": w("s12", "Spring"), "deckel": w("s12", "Deckel"), "surf": w("s12", "surf"), "schnell": w("s13", "Schneller"), "absprung": w("s13", "Absprung"), "jahr": w("s14", "Jahr"), "kugel": w("s14", "Kugel"), "schneit": w("s14", "schneit")})
T["ende"] = en(len(S) - 1) + 2.0
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2), "k": k} for k in range(len(S)) if seg[k]]
pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", "assets/voice/voice.wav", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"]), dtype=np.int16).astype(np.float32) / 32768
hop = 800; n = int(T["ende"] * 30) + 2; env = []
for i in range(n):
    a = pcm[i * hop:(i + 1) * hop]; env.append(float(np.sqrt(np.mean(a * a))) if len(a) else 0.0)
env = np.array(env); env = np.clip(env / (np.percentile(env[env > 0.005], 90) + 1e-6), 0, 1.2)
MOUTH = [round(float(x), 2) for x in env]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\nexport const MOUTH = " + json.dumps(MOUTH) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
