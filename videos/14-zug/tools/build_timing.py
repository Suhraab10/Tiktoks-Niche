# Video 14: feste Zeitmarken → assets/timing.js + tools/_timing.json (Wörter für Untertitel)
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
T = {"tz2": 1.4, "tz3": 2.4, "freeze": 3.25, "stone": 4.1, "s2": 6.6, "s3": 8.0, "sHit": 8.6, "ps5": 11.0, "p2": 13.4, "p3": 14.6, "pHit": 15.4,
     "car": 18.0, "c2": 20.8, "cHit": 21.8, "c3": 24.0, "jet": 26.3, "j2": 28.6, "j3": 30.6, "j4": 32.6, "jHit": 33.9, "j5": 37.0, "endc": 40.0, "ende": 44.5}
TALK = [{"who": "H", "s": seg[k][0]["s"], "e": seg[k][-1]["e"], "k": k} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\nexport const MOUTH = [];\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print("ok", T["ende"])
