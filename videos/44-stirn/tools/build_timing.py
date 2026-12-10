# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "walk": 1.3, "wort": st(1) - 0.1, "papa": st(2) - 0.1, "liebe": st(3) - 0.1, "seit": st(4) - 0.1, "mama2": word(4, "Mama") - 0.05,
  "mayor": st(5) - 0.1, "senke": st(6) - 0.1, "gestieg": st(7) - 0.1, "satz": word(7, "Der") - 0.05, "mutze": word(7, "Er") - 0.05, "sommer": word(7, "Sogar") - 0.05,
  "uberleg": st(8) - 0.1, "fast": word(8, "Fast") - 0.05, "bus": st(9) - 0.1, "schw": word(9, "Als") - 0.05, "ruft": st(10) - 0.1,
  "zack": st(11) - 0.1, "riesig": word(11, "In") - 0.05, "kumpel": st(12) - 0.1, "rufen": word(12, "Dann") - 0.05, "dreien": st(13) - 0.1,
  "job": st(14) - 0.1, "chefin": word(14, "Die") - 0.05, "tur": word(14, "Und") - 0.05, "date": st(15) - 0.1, "taxi": word(15, "Sie") - 0.05,
  "dritte": st(16) - 0.1, "mutter": word(16, "Zu") - 0.05, "haube": st(17) - 0.1, "keiner": word(17, "Und") - 0.05,
  "ich": st(18) - 0.1, "leer": word(18, "Meine") - 0.05, "heute": st(19) - 0.1, "sage": word(19, "Und") - 0.05, "satz2": st(20) - 0.1,
  "jetzt": st(21) - 0.1, "lacht": word(21, "Und") - 0.05, "kuss": word(21, "Und", 1) - 0.05, "frage": st(22) - 0.1,
  "liebeE": en(3), "senkeE": en(6), "ruftE": en(10), "satz2E": en(20),
}
T["ende"] = en(len(S) - 1) + 4.5
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
