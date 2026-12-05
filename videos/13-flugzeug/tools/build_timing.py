# Video 13 v2: feste Zeitmarken (Bild läuft über Sounds, Gedanken nur an wenigen Stellen) → assets/timing.js
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
T = {"ext1": 1.4, "ecam": 2.6, "hands": 3.8, "warn": 5.2, "co1": 6.3, "ocean": 7.4, "alt": 9.9, "ext2": 11.0, "insel": 12.6, "co2": 14.6,
     "ext3": 15.8, "pullup": 17.4, "nase": 18.8, "crash": 21.6, "inside": 23.0, "black": 24.2, "wreck": 26.0, "ext4": 29.4, "wide": 32.6, "ende": 37.5}
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = [];\nexport const MOUTH = [];\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print("ok", T["ende"])
