# Video 39: keine Stimme – Szenenzeiten, Flugbahn, Texttafeln
import json
T = dict(s1=3.4, s2=7.4, s3=10.6, s4=13.6, s5=17.0, s6=21.0, s7=25.0, s8=28.5, s9=32.5, s10=35.5, s11=39.5, s12=43.0, s13=47.0, s14=51.0, s15=55.0, s16=59.0, ende=65.5)
T.update(hit=12.8, bruecke=34.2, touch=36.0)
# Flugbahn [t, x, y] (Fluss bei z = -80, Flug Richtung -x)
v = 46.7; X = lambda t: 1018 - v * (t - 13.6)
PK = [[0, 1480, 0], [3.4, 1476, 0], [5.0, 1420, 0], [6.4, 1322, 0], [7.4, 1272, 5], [9.0, 1200, 22], [10.6, 1140, 40], [12.8, 1052, 64], [13.6, 1018, 70],
      [15, X(15), 76], [17, X(17), 78], [21, X(21), 70], [25, X(25), 58], [28.5, X(28.5), 46], [32.5, X(32.5), 31], [34.2, X(34.2), 26], [35.2, X(35.2), 9], [36.0, X(36.0), 0],
      [36.7, -58, 0], [37.6, -98, 0], [38.6, -132, 0], [39.6, -150, 0], [43, -160, 0], [66, -178, 0]]
CAP = [
  (T["s1"] + 0.3, T["s2"] - 0.1, "Flug 3801. 186 Menschen an Bord."),
  (T["s2"] + 0.2, T["s3"] - 0.1, "Steigflug über der Stadt."),
  (T["s3"] + 0.3, T["s4"] - 0.1, "Dann: ein Vogelschwarm."),
  (T["s4"] + 0.3, T["s5"] - 0.1, "Beide Triebwerke fallen aus."),
  (T["s5"] + 0.3, T["s6"] - 0.1, "Ohne Schub wird der Jet zum Segelflieger."),
  (T["s6"] + 0.3, T["s7"] - 0.1, "Zurück zum Flughafen? Zu weit."),
  (T["s7"] + 0.3, T["s8"] - 0.1, "Es bleibt nur eine Möglichkeit: der Fluss."),
  (T["s8"] + 0.3, T["s9"] - 0.1, "In der Kabine: „Kopf runter! Festhalten!“"),
  (T["s9"] + 0.3, T["s10"] - 0.1, "Ganz knapp über die Brücke …"),
  (T["s10"] + 0.5, T["s11"] - 0.1, "Aufprall. Mit 233 km/h aufs Wasser."),
  (T["s11"] + 0.3, T["s12"] - 0.1, "Der Rumpf bleibt ganz."),
  (T["s12"] + 0.3, T["s13"] - 0.1, "Türen auf. Notrutschen raus."),
  (T["s13"] + 0.3, T["s14"] - 0.1, "Jedes Flugzeug muss in 90 Sekunden leer sein können."),
  (T["s14"] + 0.3, T["s15"] - 0.1, "Boote sind in Minuten da."),
  (T["s15"] + 0.3, T["s16"] - 0.1, "Bei echten Flugunfällen überleben die meisten."),
]
T = {k: round(x, 2) for k, x in T.items()}
PK = [[round(a, 3) for a in p] for p in PK]
json.dump({"T": T, "CAP": CAP, "PK": PK, "seg": [[["ende", T["s16"], T["s16"] + 3.3]]]}, open("tools/_timing.json", "w"), ensure_ascii=False, indent=1)
open("assets/timing.js", "w").write(f"export const T = {json.dumps(T)};\nexport const PK = {json.dumps(PK)};\nexport const TALK = [];\nexport const MOUTH = [];\n")
print(T)
