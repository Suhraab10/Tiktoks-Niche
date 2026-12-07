# Video 29: Zeitmarken (T), Sprechfenster (TALK) und Mund-Hüllkurve (MOUTH, 30 fps) → assets/timing.js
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
T.update({"alex": w("s1", "Alexanderplatz"), "abend": w("s1", "Abend"), "fturm": w("s1", "Fernsehturm"), "vollm": w("s1", "Vollmond"), "pl": w("plopp", "Plopp"), "weg": w("plopp", "weg"), "einfach": w("plopp", "Einfach"), "naechte": w("dunkel", "Nächte"), "dk": w("dunkel", "dunkel"), "dafuer": w("dunkel", "Dafür"), "sterne": w("dunkel", "Sterne"), "ebbe": w("flut", "Ebbe"), "zieht": w("flut", "zieht"), "meer": w("flut", "Meer"), "gez": w("flut", "Gezeiten"), "sonne": w("klein", "Sonne"), "drittel": w("klein", "Drittel"), "nordsee": w("klein", "Nordsee"), "meter": w("klein", "Meter"), "drei": w("klein", "drei"), "tiere2": w("tiere", "Tiere"), "reef": w("tiere", "Great"), "eier": w("tiere", "Eier"), "nacht": w("tiere", "Nacht"), "vollm2": w("tiere", "Vollmond"), "verpassen": w("tiere", "verpassen"), "nie": w("finster", "Nie"), "denn": w("finster", "Denn"), "verdecken": w("finster", "verdecken"), "krass": w("achse", "Krasseste"), "erdachse": w("achse", "Erdachse"), "ohne": w("achse", "Ohne"), "mio": w("achse", "Millionen"), "kippen": w("achse", "kippen"), "eis": w("jahres", "Eis"), "hitze": w("jahres", "Hitze"), "frag": w("wer", "Frag"), "g1": w("wer", "Günther"), "balkon": w("d1", "Balkon"), "lampe": w("s10", "Lampe"), "g2": w("s10", "Günther"), "zeitung": w("s10", "Zeitung")})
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
