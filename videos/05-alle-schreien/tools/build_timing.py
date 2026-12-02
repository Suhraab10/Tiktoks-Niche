# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg, i = [], 0
for s in S:
    n = 0 if s.get("drop") else len(s["text"].split()); seg.append(W[i:i + n]); i += n
def word(k, txt, nth=0):
    hits = [w for w in seg[k] if w["w"].strip(".,?!…:").lower().startswith(txt.lower())]
    return hits[nth]["s"]
def wend(k, txt, nth=0):
    hits = [w for w in seg[k] if w["w"].strip(".,?!…:").lower().startswith(txt.lower())]
    return hits[nth]["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "drei": word(0, "Drei"), "zwei": word(0, "zwei"), "eins": word(0, "eins"), "schrei": wend(0, "eins") + 0.3,
  "einzeln": st(1) - 0.12, "motorrad": word(1, "So") - 0.1,
  "times": st(2) - 0.12, "herum": word(2, "Um") - 0.1,
  "tauben": st(3) - 0.12, "alarm": word(3, "Die") - 0.1, "watch": word(3, "Und") - 0.1,
  "welt": st(4) - 0.12, "globus": word(4, "Auf") - 0.1,
  "tokio": st(5) - 0.12, "berlin": word(5, "In", 1) - 0.1, "zahnarzt": word(5, "Beim") - 0.1, "pilot": word(5, "Sogar") - 0.1,
  "iss": st(6) - 0.12, "weltall": word(6, "Weltall") - 0.5, "innen": word(6, "Die", 1) - 0.1,
  "kreis": st(7) - 0.12, "km": word(7, "Kreis") - 0.45,
  "rech": st(8) - 0.12, "luft": word(8, "Mehr") - 0.1, "druck": word(8, "Ab") - 0.1,
  "langsam": st(9) - 0.12, "rand": word(9, "Der") - 0.1, "donner": word(9, "Er") - 0.1,
  "still": st(10) - 0.12, "pfeifen": word(10, "Alle") - 0.1, "aufhoeren": word(10, "Die", 0) - 0.1, "babys": word(10, "Die", 1) - 0.1,
  "kumpel": st(11) - 0.12, "was": st(12) - 0.08, "frage": st(13) - 0.15, "karte": word(13, "Schreib") - 0.1,
}
T["schrei2"] = T["schrei"] + 1.5
T["ende"] = en(13) + 2.6
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": "F", "s": round(st(12), 2), "e": round(en(12), 2)}, {"who": "D", "s": round(word(11, "Alter"), 2), "e": round(wend(11, "krass"), 2)}]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T); print(TALK)
