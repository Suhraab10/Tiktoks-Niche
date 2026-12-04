# Video 13 v2: feste Zeitmarken (Bild läuft über Sounds, Gedanken nur an wenigen Stellen) → assets/timing.js
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
T = {"t1": 2.5, "pass": 5.9, "hoch": 7.6, "ruhig": 9.0, "knall": 10.6, "zittert": 11.5, "brennt": 13.0, "hebel": 14.6, "ruhe": 16.5, "dann": 19.4, "faellt": 20.0,
     "hoehe": 22.6, "schub": 24.4, "unter": 26.9, "mayday": 30.4, "landen": 32.4, "tower": 33.6, "zeit": 33.6, "mikro": 34.8, "fest": 36.4, "schreien": 37.4,
     "naeher": 39.2, "m300": 40.8, "m100": 41.9, "m50": 42.8, "nase": 43.6, "aufprall": 46.8, "wasser": 47.8, "stille": 50.2, "um": 52.8, "alle": 54.0,
     "co": 56.6, "frage": 58.8, "ende": 64.5}
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = [];\nexport const MOUTH = [];\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print("ok", T["ende"])
