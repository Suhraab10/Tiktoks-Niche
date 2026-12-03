# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
wend = lambda k, txt, nth=0: hit(k, txt, nth)["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "dive": 1.6, "tode": st(1) - 0.1, "lava": word(1, "Unter") - 0.1, "jump": st(2) - 0.1, "fall": word(2, "und") - 0.1, "respawn": word(2, "Wieder") + 0.1,
  "noob": st(3) - 0.1, "kopf": word(3, "Gelber") - 0.1, "rueber": st(4) - 0.1, "ohne": word(4, "Ohne") - 0.1, "ez": st(5) - 0.1,
  "dreht": st(6) - 0.1, "admin": word(6, "Admin") - 0.1, "folg": st(7) - 0.1,
}
T["ende"] = en(len(S) - 1) + 1.4
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
