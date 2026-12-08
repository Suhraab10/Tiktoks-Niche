# Video 38: keine Stimme – Szenenzeiten + Texttafeln von Hand
import json
T = dict(s1=3.4, s2=7.4, s3=10.6, s4=14.4, s5=18.0, s6=21.6, s7=25.0, s8=28.4, s9=31.8, s10=35.8, s11=40.0, s12=44.0, s13=48.6, s14=53.0, s15=57.6, s16=61.6, ende=68.0)
T["halt"] = T["s3"] + 1.4; T["frier"] = T["s4"] + 1.6; T["glocke"] = T["s13"] + 3.2; T["welle"] = T["s14"] + 0.2
T["z1"] = T["s15"]; T["z2"] = T["s15"] + 0.8; T["z3"] = T["s15"] + 1.6; T["stempel"] = T["s15"] + 2.6
CAP = [  # (start, ende, text)
  (T["s1"] + 0.3, T["s2"] - 0.1, "Heute ist niemand zur Arbeit gegangen."),
  (T["s2"] + 0.2, T["s3"] - 0.1, "Kein einziger Mensch."),
  (T["s3"] + 0.3, T["s4"] - 0.1, "Die Züge bleiben stehen."),
  (T["s4"] + 0.3, T["s5"] - 0.1, "Kräne erstarren mitten in der Luft."),
  (T["s5"] + 0.3, T["s6"] - 0.1, "Kein einziger Flug hebt ab."),
  (T["s6"] + 0.3, T["s7"] - 0.1, "Niemand holt den Müll ab."),
  (T["s7"] + 0.3, T["s8"] - 0.1, "Die Regale werden leer."),
  (T["s8"] + 0.3, T["s9"] - 0.1, "Die Geldautomaten auch."),
  (T["s9"] + 0.3, T["s10"] - 0.1, "Klingt unmöglich? Gab es schon mal."),
  (T["s10"] + 0.3, T["s11"] - 0.1, "April 2020. Die halbe Welt bleibt zu Hause."),
  (T["s11"] + 0.3, T["s12"] - 0.1, "Zwei Drittel aller Passagierjets stehen still."),
  (T["s12"] + 0.3, T["s13"] - 0.1, "Und in Indien sieht man plötzlich den Himalaya."),
  (T["s13"] + 0.3, T["s14"] - 0.1, "Mitternacht. Alle gehen zurück."),
  (T["s14"] + 0.4, T["s15"] - 0.1, "Jedes Licht geht wieder an."),
  (T["z1"], T["z1"] + 0.75, "Züge."), (T["z2"], T["z2"] + 0.75, "Kräne."), (T["z3"], T["stempel"] - 0.1, "Flugzeuge."),
  (T["stempel"], T["s16"] - 0.1, "Die ganze Welt stempelt wieder ein."),
]
T = {k: round(v, 2) for k, v in T.items()}
json.dump({"T": T, "CAP": CAP, "seg": [[["ende", T["s16"], T["s16"] + 3.3]]]}, open("tools/_timing.json", "w"), ensure_ascii=False, indent=1)
open("assets/timing.js", "w").write(f"export const T = {json.dumps(T)};\nexport const TALK = [];\nexport const MOUTH = [];\n")
print(T)
