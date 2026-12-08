# Video 32: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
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
M = {"morgen": ("s1","Morgen"), "fruehst": ("s1","Frühstück"), "vibr": ("s1","vibriert"), "ueber": ("s2","Überweisung"), "fuenf": ("s2","Fünf"), "euro": ("s2","Euro"), "zweck": ("s2","Verwendungszweck"), "geschenk": ("s2","Geschenk"),
 "reich": ("s3","reich"), "zehn": ("s3","zehn"), "draussen": ("s4","draußen"), "nachbarin": ("s4","Nachbarin"), "strasse": ("s4","Straße"), "jeder": ("s4","Jeder"),
 "problem": ("s5","Problem"), "geld5": ("s5","Geld"), "brot5": ("s5","Brot"), "alle6": ("s6","Alle"), "preise": ("s6","Preise"), "bisschen": ("s6","bisschen"), "stunde": ("s6","Stunde"),
 "hyper": ("s7","Hyperinflation"), "fantasie": ("s7","Fantasie"), "deutsch": ("s7","Deutschland"), "berlin": ("s8","Berlin"), "nov": ("s8","November"), "brot8": ("s8","Brot"), "mrd": ("s8","zweihundert"),
 "loehne": ("s9","Löhne"), "zweimal": ("s9","zweimal"), "rennen": ("s9","rennen"), "schub": ("s10","Schubkarren"), "heizen": ("s10","heizen"), "holz": ("s10","Holz"),
 "heute": ("s11","Heute"), "kasse": ("s11","Kasse"), "konto": ("s11","Kontostand"), "eier": ("kass","Eier"), "nehmen": ("kass","Nehmen"),
 "getauscht": ("s12","getauscht"), "essen": ("s12","Essen"), "ziga": ("s12","Zigaretten"), "krieg": ("s13","Weltkrieg"), "waehr": ("s13","Währung"),
 "brot14": ("s14","Brot"), "stange": ("s14","Stange"), "fahrrad": ("s14","Fahrrad"), "reichste": ("s15","reichste"), "rentner": ("s15","Rentner"), "huehner": ("s15","Hühnern")}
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
