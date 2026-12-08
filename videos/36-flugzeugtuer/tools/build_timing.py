# Video 36: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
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
M = {"mallorca": ("s1","Mallorca"), "notaus": ("s1","Notausgang"), "tuer1": ("s1","Tür"), "schlaeft": ("s2","schläft"), "denkst": ("s2","denkst"), "ziehe": ("s2","ziehe"), "hebel": ("s3","Hebel"), "ziehst": ("s3","ziehst"), "nichts": ("s3","Nichts"),
 "kabine4": ("s4","Kabine"), "tonnen": ("s4","Tonnen"), "autos": ("s4","Autos"), "trotzdem": ("s5","trotzdem"), "knall": ("s6","Knall"), "luft6": ("s6","Luft"), "fliegt": ("s6","fliegt"), "nebel": ("s7","Nebel"), "minus": ("s7","minus"),
 "plopp": ("s8","Plopp"), "masken": ("s8","Sauerstoffmasken"), "sek": ("s9","dreißig"), "deine": ("s9","Maske"), "helfen": ("s9","hilfst"), "nase": ("s10","Nase"), "dreitausend": ("s10","dreitausend"), "atmen": ("s10","atmen"),
 "ruckelt": ("s11","ruckelt"), "schreien": ("s11","schreien"), "herz": ("s11","Herz"), "ruhe": ("s12","Ruhe"), "leben": ("s12","leben"), "jahr": ("s13","Zweitausendvierundzwanzig"), "wand": ("s13","Wand"), "handys": ("s13","Handys"), "ueberlebt": ("s13","überlebt"),
 "real": ("s14","Realität"), "gurt": ("s14","Gurt")}
T.update({k: w(a, b) for k, (a, b) in M.items()})
T["ende"] = en(len(S) - 1) + 3.0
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
