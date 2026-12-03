# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
wend = lambda k, txt, nth=0: hit(k, txt, nth)["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "dive": en(0) - 0.05, "pov": st(1) - 0.35, "hoch": word(1, "nach") - 0.1,
  "bombe": st(2) - 0.1, "kt": word(2, "Achthundert") - 0.1, "hiro": word(2, "Fünfzigmal") - 0.1,
  "panik": en(2) + 0.1, "panik2": en(2) + 1.2, "blitz": en(2) + 2.25, "feuer": en(2) + 2.35,
  "druck": st(3) - 0.12, "strassen": word(3, "Die") - 0.1, "tor": word(3, "Das") - 0.1,
  "hitze": st(4) - 0.12, "haut": word(4, "Die") - 0.1, "knall": word(4, "bevor") - 0.1,
  "spandau": st(5) - 0.12, "fenster": word(5, "Fenster") - 0.1, "splitter": word(5, "Splitter") - 0.1,
  "pilz": st(6) - 0.12, "leipzig": word(6, "Den") - 0.1,
  "weiter": st(7) - 0.12, "wind": word(7, "Je") - 0.1,
  "merk": st(8) - 0.12, "geh": word(8, "geh") - 0.1, "leg": word(8, "Leg") - 0.1, "spaeter": word(8, "Druckwelle") - 0.25,
  "bunker": st(9) - 0.12, "aber": word(9, "Aber") - 0.1, "sec": st(10) - 0.12, "okay": word(10, "Okay") - 0.1, "rein": word(10, "Rein") + 0.25,
}
T["ende"] = en(len(S) - 1) + 2.2
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
