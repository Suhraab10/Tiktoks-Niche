# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
wend = lambda k, txt, nth=0: hit(k, txt, nth)["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "deck": 1.7, "bord": st(1) - 0.12, "glatt": st(2) - 0.25, "kalt": word(2, "Es") - 0.1, "warn": st(3) - 0.12, "eisberg": st(4) - 0.2, "voraus": word(4, "direkt") - 0.05,
  "zuspaet": st(5) - 0.1, "schramm": word(5, "schrammt") - 0.1, "reisst": word(5, "reißt") - 0.1, "kessel": st(6) - 0.12,
  "lachen": st(7) - 0.15, "sinkt": st(8) - 0.15, "boote": word(8, "Und") - 0.1, "sos": st(9) - 0.12, "rak": word(9, "Leucht") - 0.1, "fern": word(9, "Aber") - 0.1,
  "frauen": st(10) - 0.15, "paar": st(11) - 0.12,
  "platz": st(12) - 0.12, "schraeg": word(12, "Das") - 0.1, "band": word(12, "Und") - 0.1,
  "bricht": st(13) - 0.12, "spring": word(13, "Du") - 0.1, "wasser": st(14) - 0.2, "messer": word(14, "Es") - 0.1,
  "heck": st(15) - 0.12, "weg": word(15, "Dann") - 0.1, "hilfe": st(16) - 0.12, "umdreh": word(16, "Aber") - 0.1, "haende": st(17) - 0.12, "schreie": word(17, "Die") - 0.1,
  "carp": st(18) - 0.12, "spaet": word(18, "Für") - 0.1,
  "still": st(19) - 0.12, "tote": word(19, "Über") - 0.1, "einer": word(19, "Und") - 0.1, "frage": st(20) - 0.12,
}
T["ende"] = en(len(S) - 1) + 4.5
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
