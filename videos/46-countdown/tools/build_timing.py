# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "alle": st(1) - 0.1, "bak": st(2) - 0.1, "krug": st(3) - 0.1, "blum": word(3, "Alle") - 0.05, "kE": en(3),
  "mika": st(4) - 0.1, "stein": st(5) - 0.1, "aber": st(6) - 0.1, "oben": word(6, "guckt") - 0.05, "weg": word(6, "Und") - 0.05,
  "morg": st(7) - 0.1, "jonas": st(8) - 0.1, "jE": en(8), "renne": st(9) - 0.1, "weint": word(9, "Mama") - 0.05,
  "drei": st(10) - 0.1, "fest": word(10, "Ich") - 0.05, "seitd": word(10, "Seitdem") - 0.05, "rest": st(11) - 0.1, "nein": st(12) - 0.1, "nE": en(12),
  "wach": st(13) - 0.1, "halb": word(13, "Aber") - 0.05, "spur": st(14) - 0.1, "sE": en(14), "auf": st(15) - 0.1, "null": word(15, "Über") - 0.05,
  "weiss": st(16) - 0.1, "aber2": word(16, "Aber") - 0.05, "keine": st(17) - 0.1, "kE2": en(17),
}
T["ende"] = en(len(S) - 1) + 6.6
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
