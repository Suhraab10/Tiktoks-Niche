# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
wend = lambda k, txt, nth=0: hit(k, txt, nth)["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "deck": 1.5, "kipp": 2.5, "splash": en(0) + 0.45, "look": st(1) - 0.1, "schiff": st(2) - 0.1, "schwimm": st(3) - 0.1, "null": word(3, "Aber") - 0.1,
  "regel": st(4) - 0.1, "minute": word(4, "eine") - 0.1, "eng": word(4, "Danach") - 0.1, "hilfe": st(5) - 0.1,
  "licht": st(6) - 0.1, "findet": word(6, "aber") - 0.1, "ring": st(7) - 0.1, "kraft": st(8) - 0.1, "welle": word(8, "und") - 0.1, "nein": word(8, "Nein") - 0.1,
  "leer": st(9) - 0.1, "sahur": st(10) - 0.1, "tung": word(10, "Tung") - 0.1, "stare": st(11) - 0.1, "gibt": word(11, "und", 0) - 0.1,
  "tung1": word(10, "Tung", 0), "tung2": word(10, "Tung", 1), "tung3": word(10, "Tung", 2), "haut": st(12) - 0.1, "meer": word(12, "und") - 0.1, "weg": st(13) - 0.1, "folg": word(13, "Folg") - 0.1,
}
T["ende"] = en(len(S) - 1) + 1.6
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
