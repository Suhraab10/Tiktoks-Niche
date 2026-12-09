# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "geboren": st(1) - 0.08, "verdien": word(1, "muss") - 0.05, "punkte": word(1, "zehntausend") - 0.12,
  "r1": st(2) - 0.1, "drin": word(2, "Dann") - 0.05, "r2": st(3) - 0.1, "keine": word(3, "Keine") + 0.1,
  "bruder": st(4) - 0.1, "dino": st(5) - 0.08, "j15": st(6) - 0.1, "onkel": st(7) - 0.1, "allein": st(8) - 0.08, "j20": st(9) - 0.1,
  "anders": st(10) - 0.12, "binden": st(11) - 0.08, "notruf": word(11, "Notruf") - 0.08, "selbst": word(11, "Selbstv") - 0.08,
  "voll": st(12) - 0.1, "frei": word(12, "Endlich") - 0.1, "statue": st(13) - 0.1, "zerst": word(13, "Ich") - 0.08,
  "braucht": st(14) - 0.1, "geld": st(15) - 0.1, "feminist": st(16) - 0.1, "trotzdem": st(17) - 0.1, "cut": en(17) - 0.02, "frage": st(18) - 0.1,
}
T["ende"] = en(len(S) - 1) + 2.6
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
