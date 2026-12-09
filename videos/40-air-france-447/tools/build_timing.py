# Video 40 (Air France 447): keine Stimme – Szenenzeiten, Flugbahn, Texttafeln
# Fakten (BEA-Abschlussbericht 2012): AP aus 02:10:05, Stall-Warnung ab 02:10:51, Kapitän zurück 02:11:42,
# Aufprall 02:14:28 (4:23 min nach AP aus), 228 Menschen an Bord, Wrack April 2011 in ~3.900 m Tiefe.
import json
T = dict(s1=3.6, s2=7.6, s3=11.2, s4=15.0, s5=19.0, s6=23.0, s7=27.0, s8=31.0, s9=35.5, s10=39.5, s11=43.5, s12=47.3,
         s13=49.7, s14=54.0, s15=58.5, s15b=62.5, s16=66.5, ende=72.5)
T.update(apoff=15.2, stall=27.0, capt=36.3, pullup=45.6, impact=48.5, ff=44.5)
# Flugbahn [t, x, y]: Flug Richtung -x, Meer y = 0, Wolkendecke 900–1490, Reiseflughöhe 1750
PK = [[0, 0, 1750], [15.2, -1824, 1750], [19, -2240, 1790], [23, -2560, 1840], [25.5, -2720, 1855], [27, -2800, 1840],
      [29, -2890, 1770], [31, -2970, 1640], [35.5, -3150, 1290], [39.5, -3310, 930], [43.5, -3470, 520], [47, -3610, 150], [48.5, -3670, 0]]
CAP = [
  (T["s1"] + 0.3, T["s2"] - 0.1, "Air France 447. Rio – Paris. Nachts über dem Atlantik."),
  (T["s2"] + 0.2, T["s3"] - 0.1, "228 Menschen an Bord. Der Kapitän macht gerade Pause."),
  (T["s3"] + 0.3, T["s4"] - 0.1, "Im Gewitter vereisen die Geschwindigkeits-Sensoren."),
  (T["s4"] + 0.5, T["s5"] - 0.1, "Der Autopilot schaltet sich ab."),
  (T["s5"] + 0.3, T["s6"] - 0.1, "Der Co-Pilot zieht die Nase nach oben."),
  (T["s6"] + 0.3, T["s7"] - 0.1, "Die Maschine steigt – und wird immer langsamer."),
  (T["s7"] + 0.3, T["s8"] - 0.1, "„STALL! STALL!“ – Strömungsabriss."),
  (T["s8"] + 0.3, T["s9"] - 0.1, "Die Flügel tragen nicht mehr. Sie fallen."),
  (T["s9"] + 0.3, T["s10"] - 0.1, "Der Kapitän kommt zurück. Niemand erkennt, was los ist."),
  (T["s10"] + 0.3, T["s11"] - 0.1, "Die Nase zeigt nach oben – aber sie stürzen ab."),
  (T["s11"] + 0.3, T["s12"] - 0.1, "Bis zuletzt zieht er am Steuerknüppel."),
  (T["s13"] + 0.4, T["s14"] - 0.1, "02:14 Uhr. Keiner der 228 Menschen überlebt."),
  (T["s14"] + 0.3, T["s15"] - 0.1, "Erst zwei Jahre später findet man das Wrack – in 3.900 m Tiefe."),
  (T["s15"] + 0.3, T["s15b"] - 0.1, "Ursache: vereiste Sensoren und ein Strömungsabriss, den keiner erkannte."),
  (T["s15b"] + 0.3, T["s16"] - 0.1, "Seitdem trainieren Piloten genau diesen Fall."),
]
T = {k: round(x, 2) for k, x in T.items()}
json.dump({"T": T, "CAP": CAP, "PK": PK, "seg": [[["ende", T["s16"], T["s16"] + 3.3]]]}, open("tools/_timing.json", "w"), ensure_ascii=False, indent=1)
open("assets/timing.js", "w").write(f"export const T = {json.dumps(T)};\nexport const PK = {json.dumps(PK)};\nexport const TALK = [];\nexport const MOUTH = [];\n")
print(T)
