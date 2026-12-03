# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
wend = lambda k, txt, nth=0: hit(k, txt, nth)["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "cafe": st(1) - 0.1, "zock": word(2, "Rumgebr") - 0.1, "wunsch": st(3) - 0.1, "count": en(3) + 0.2,
  "wo": st(4) - 0.1, "y1": en(4) + 0.15, "spinne": st(5) - 0.15, "muell": st(6) - 0.1, "knast": st(7) - 0.1,
  "y10": en(7) + 0.15, "baby": st(8) - 0.15, "kita": st(9) - 0.1, "nagel": word(9, "Nagelstudio") - 0.05,
  "y25": en(9) + 0.15, "alt": st(10) - 0.15, "lost": st(11) - 0.1, "y300": en(11) + 0.15, "robo": st(12) - 0.15,
  "laden": st(13) - 0.1, "off": word(13, "jetzt") - 0.05,
}
T["poof"] = T["count"] + 2.25
T["sorry"] = word(7, "Sorry"); T["cringe"] = word(9, "Cringe")
T["ende"] = en(len(S) - 1) + 2.4
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
