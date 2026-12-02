# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg, i = [], 0
for s in S:
    n = len(s["text"].split()); seg.append(W[i:i + n]); i += n
def word(k, txt, nth=0):
    hits = [w for w in seg[k] if w["w"].strip(".,?!…:").lower().startswith(txt.lower())]
    return hits[nth]["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "wach": st(1) - 0.1, "vorhang": word(1, "und") - 0.05, "keine": st(2) - 0.15, "strasse": st(3) - 0.15, "handy": word(3, "Niemand") - 0.1,
  "lachen": st(4) - 0.2, "doch": st(5) - 0.2, "bramal": st(6) - 0.2, "chat": st(7) - 0.25, "enzo": st(8) - 0.2, "sucht": word(8, "Er") - 0.1,
  "enzoRuf": st(9) - 0.2, "morgen2": st(10) - 0.2, "friseur": word(10, "Die") - 0.1, "psl": st(11) - 0.2, "hoffnung": st(12) - 0.2,
  "zimmer": word(12, "Ein") - 0.1, "back": word(12, "sagt") - 0.1, "schwarz": en(13) + 0.25, "wieder": st(14) - 0.15,
}
T["outro"] = en(14) + 0.3; T["ende"] = T["outro"] + 4.5
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S)) if S[k]["who"] != "N"]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T); print(TALK)
