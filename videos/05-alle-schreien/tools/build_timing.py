# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def word(k, txt, nth=0):
    hits = [w for w in seg[k] if w["w"].strip(".,?!…:").lower().startswith(txt.lower())]
    return hits[nth]["s"]
def wend(k, txt, nth=0):
    hits = [w for w in seg[k] if w["w"].strip(".,?!…:").lower().startswith(txt.lower())]
    return hits[nth]["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "drei": word(0, "Drei"), "zwei": word(0, "zwei"), "eins": word(0, "eins"), "schrei": wend(0, "eins") + 0.3,
  "welt": st(4) - 0.12, "globus": word(4, "schreien") - 0.1,
  "zahnarzt": st(5) - 0.12, "pilot": word(5, "Sogar") - 0.1,
  "tauben": st(3) - 0.12, "alarm": word(3, "Die") - 0.1, "watch": word(3, "Und") - 0.1,
  "iss": st(6) - 0.12, "weltall": word(6, "Weltall") - 0.5, "innen": word(6, "Die", 1) - 0.1,
  "kreis": st(7) - 0.12, "km": word(7, "einem") - 0.1,
  "rech": st(8) - 0.12, "druck": word(8, "Ab") - 0.1,
  "langsam": st(9) - 0.12, "donner": word(9, "Er") - 0.1,
  "still": st(10) - 0.12, "pfeifen": word(10, "Alle") - 0.1, "aufhoeren": word(10, "Die", 0) - 0.1, "babys": word(10, "Die", 1) - 0.1,
  "kumpel": st(11) - 0.12, "was": st(12) - 0.08, "frage": st(13) - 0.15, "karte": word(13, "Schreib") - 0.1,
}
# rausgeschnittene Shots: Länge 0
for k in ("einzeln", "motorrad", "times", "herum", "herumE"): T[k] = T["welt"]
for k in ("tokio", "berlin"): T[k] = T["zahnarzt"]
T["pilotE"] = T["tauben"]; T["watchE"] = T["iss"]
T["luft"] = (T["rech"] + T["druck"]) / 2
T["rand"] = T["langsam"] + (T["donner"] - T["langsam"]) * 0.45
T["schrei2"] = T["schrei"] + 1.5
T["ende"] = en(13) + 2.6
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": "F", "s": round(st(12), 2), "e": round(en(12), 2)}, {"who": "D", "s": round(word(11, "Alter"), 2), "e": round(wend(11, "krass"), 2)}]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T); print(TALK)
