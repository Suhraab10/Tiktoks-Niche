# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
wend = lambda k, txt, nth=0: hit(k, txt, nth)["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "deck": 1.7, "glatt": st(1) - 0.25, "kalt": word(1, "Es") - 0.1, "eisberg": st(2) - 0.2, "voraus": word(2, "direkt") - 0.05,
  "zuspaet": st(3) - 0.1, "schramm": word(3, "schrammt") - 0.1, "reisst": word(3, "reißt") - 0.1,
  "lachen": st(4) - 0.15, "sinkt": st(5) - 0.15, "boote": word(5, "Und") - 0.1, "frauen": st(6) - 0.15,
  "platz": st(7) - 0.12, "schraeg": word(7, "Das") - 0.1, "band": word(7, "Und") - 0.1,
  "bricht": st(8) - 0.12, "spring": word(8, "Du") - 0.1, "wasser": st(9) - 0.2, "messer": word(9, "Es") - 0.1,
  "hilfe": st(10) - 0.12, "umdreh": word(10, "Aber") - 0.1, "haende": st(11) - 0.12, "schreie": word(11, "Die") - 0.1,
  "still": st(12) - 0.12, "tote": word(12, "Über") - 0.1, "einer": word(12, "Und") - 0.1, "frage": st(13) - 0.12,
}
T["ende"] = en(len(S) - 1) + 2.6
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
