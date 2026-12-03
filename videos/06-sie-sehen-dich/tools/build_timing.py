# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
wend = lambda k, txt, nth=0: hit(k, txt, nth)["e"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "glitch": en(0) - 0.05,                       # Stimme bricht ab
  "static": en(0) + 0.45, "dunkel": en(0) + 1.0, # Rauschen → Stromausfall + Gewitter
  "drehen": en(0) + 2.0,                        # Köpfe drehen sich zur Kamera
  "psst": st(1) - 0.35,
  "krause": st(2) - 0.15, "krause2": word(2, "Aber") - 0.1,
  "baecker": st(3) - 0.15, "bett": word(3, "Im") - 0.1,
  "oma": st(4) - 0.15, "schule": word(4, "In") - 0.1,
  "post": st(5) - 0.15, "zweimal": word(5, "Zweimal") - 0.1,
  "guckst": st(6) - 0.3,
  "papa": st(7) - 0.15, "vier": word(7, "Vier") - 0.1, "neun": word(7, "Neun") - 0.1,
  "unddu": st(8) - 0.15, "dreissig": word(8, "schon") - 0.1,
  "zimmer": st(9) - 0.15, "decke": word(9, "Deine") - 0.1, "daumen": word(9, "Und") - 0.1,
  "guckst2": st(10) - 0.3,
  "licht": st(11) - 0.15, "aus": word(11, "gehen") - 0.1, "immer": word(11, "Für") - 0.1,
  "folgst": st(12) - 0.25, "los": st(13) - 0.15,
  "normal": en(13) + 0.35, "loop": st(14) - 0.12,
}
T["ende"] = en(14) + 0.12
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(1, 14)]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
