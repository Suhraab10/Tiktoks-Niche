# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
wend = lambda k, txt, nth=0: hit(k, txt, nth)["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "alex": st(1) - 0.12, "alex2": word(1, "Abend") - 0.1, "uhr": word(1, "Achtzehn") - 0.1,
  "dann": st(2) - 0.15, "blitz": word(2, "ein") - 0.06, "heller": word(2, "Heller") - 0.1,
  "kt": st(3) - 0.12, "hiro": word(3, "Über") - 0.1,
  "feuer": st(4) - 0.12, "breit": word(4, "Fast") - 0.1, "sonne": word(4, "Heißer") - 0.1,
  "weg": st(5) - 0.12, "turm": word(5, "Auch") - 0.1,
  "druck": st(6) - 0.12, "strassen": word(6, "Die") - 0.1, "tor": word(6, "Das") - 0.1,
  "hitze": st(7) - 0.12, "haut": word(7, "Die") - 0.1, "knall": word(7, "bevor") - 0.1,
  "spandau": st(8) - 0.12, "fenster": word(8, "Fenster") - 0.1, "splitter": word(8, "Splitter") - 0.1,
  "pilz": st(9) - 0.12, "leipzig": word(9, "Den") - 0.1,
  "weiter": st(10) - 0.12, "wind": word(10, "Je") - 0.1,
  "merk": st(11) - 0.12, "geh": word(11, "geh") - 0.1, "leg": word(11, "Leg") - 0.1, "spaeter": word(11, "Druckwelle") - 0.25,
  "abo": st(12) - 0.12,
}
T["ende"] = en(len(S) - 1) + 0.5
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
