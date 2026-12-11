# Erzeugt assets/timing.js (Shot-Zeitmarken + Sprech-Fenster) aus skript.json und words.json
import json
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
seg = [[w for w in W if w["seg"] == k] for k in range(len(S))]
def hit(k, txt, nth=0): return [w for w in seg[k] if w["w"].strip(".,?!…:—").lower().startswith(txt.lower())][nth]
word = lambda k, txt, nth=0: hit(k, txt, nth)["s"]
st = lambda k: seg[k][0]["s"]; en = lambda k: seg[k][-1]["e"]
T = {
  "stirn": word(0, "Stirn") - 0.1, "selbst": word(0, "Ist", 1) - 0.05, "k1": st(1) - 0.1, "wallah1": word(1, "Wallah") - 0.05, "tatt": st(2) - 0.1, "glatze": word(2, "Glatze") - 0.05, "legende": word(2, "Eine") - 0.05,
  "live": st(3) - 0.1, "chat": st(4) - 0.1, "null": word(4, "Der") - 0.05, "views": st(5) - 0.1, "schaut": word(5, "Auch") - 0.05, "tnull": st(6) - 0.1, "ring": word(6, "Im") - 0.05,
  "deal": st(7) - 0.1, "train": st(8) - 0.1, "sheesh": st(9) - 0.1, "ttrain": st(10) - 0.1, "bag": word(10, "Er") - 0.05, "konysg": word(10, "Konys") - 0.05,
  "sams": st(11) - 0.1, "halle": word(11, "Die") - 0.05, "frei": st(12) - 0.1, "freiE": en(12), "tack": st(13) - 0.1, "tack1": word(13, "Tack") - 0.05,
  "chill": st(14) - 0.1, "runde": st(15) - 0.1, "girl": word(15, "Das") - 0.05, "amena": st(16) - 0.1, "guckt": st(17) - 0.1, "bamm": word(17, "Bamm") - 0.05, "erw": word(17, "Voll") - 0.05,
  "move": st(18) - 0.1, "gw": st(19) - 0.1, "gwE": en(19), "hocke": st(20) - 0.1, "filmt": word(20, "Er") - 0.05, "haken": st(21) - 0.1, "schwing": word(21, "schwingt") - 0.05, "duck": word(21, "Kony") - 0.05, "konter": word(21, "Und") - 0.05,
  "schlag": st(22) - 0.1, "gleich": word(22, "Gleichzeitig") - 0.05, "boden": word(22, "Beide") - 0.05, "zahl": st(23) - 0.1, "acht": word(23, "Acht") - 0.05, "neun": word(23, "Neun") - 0.05,
  "frage": st(24) - 0.1, "teil": word(24, "Teil") - 0.05,
}
T["ende"] = en(len(S) - 1) + 4.5
T = {k: round(v, 2) for k, v in T.items()}
TALK = [{"who": S[k]["who"], "s": round(st(k), 2), "e": round(en(k), 2)} for k in range(len(S))]
open("assets/timing.js", "w").write("// automatisch erzeugt von tools/build_timing.py\nexport const T = " + json.dumps(T) + ";\nexport const TALK = " + json.dumps(TALK) + ";\n")
json.dump({"T": T, "seg": [[(w["w"], w["s"], w["e"], w["j"]) for w in s] for s in seg]}, open("tools/_timing.json", "w"), ensure_ascii=False)
print(T)
