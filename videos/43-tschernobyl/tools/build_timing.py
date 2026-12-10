# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "pl": word(0, "Sechsund") - 0.05, "wache": word(0, "kurz") - 0.05,
  "stadt": st(1) - 0.1, "akw": word(1, "Drei") - 0.05,
  "block": st(2) - 0.1, "kontroll": word(2, "Die") - 0.05, "schalt": word(2, "schalten") - 0.05,
  "uhr": st(3) - 0.1, "expl": st(4) - 0.08, "deckel": word(4, "Der") - 0.05,
  "staub": st(5) - 0.1, "wind": word(5, "Der") - 0.05, "alarm": st(6) - 0.1, "offz": st(7) - 0.1,
  "fahrt": st(8) - 0.1, "niemand": word(8, "Niemand") - 0.05, "blau": st(9) - 0.1,
  "dach": st(10) - 0.1, "heb": word(10, "Du") - 0.05, "graphit": word(10, "Es") - 0.05,
  "metall": st(11) - 0.1, "rot": word(11, "Deine") - 0.05, "losch": st(12) - 0.1,
  "kolleg": st(13) - 0.1, "trag": word(13, "Du") - 0.05, "morgen": st(14) - 0.1, "warnt": word(14, "Niemand") - 0.05,
  "busse": st(15) - 0.1, "fast": word(15, "Fast") - 0.05, "dreitage": word(15, "Nur") - 0.05, "nie": st(16) - 0.1,
  "kranken": st(17) - 0.1, "dunkel": word(17, "Deine") - 0.05, "familie": word(17, "Deine", 1) - 0.05,
  "stirb": st(18) - 0.1, "alt": word(18, "Du") - 0.05, "rad": st(19) - 0.1, "leer": word(19, "Die") - 0.05,
  "zone": st(20) - 0.1, "keine": word(20, "Aber") - 0.05, "frage": st(21) - 0.1,
  "ohne": word(8, "Ohne") - 0.05, "los2": word(7, "Los") - 0.05, "tausend": word(4, "tausend") - 0.05, "ab": word(2, "ab") - 0.05,
  "schlecht": word(11, "Dir") - 0.05, "wild": word(20, "Wildpferde") - 0.05, "gerat": word(3, "gerät") - 0.05,
}
T["ende"] = en(len(S) - 1) + 4.5
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
