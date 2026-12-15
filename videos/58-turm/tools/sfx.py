# Video 58: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=58)
sys.path.insert(0, "../../tools"); from quiet_mix import quiet; quiet(m)  # Creator: SFX leiser, kürzer, seltener
m.street_bed([(0, .7), (T["burj"], .7), (T["burj"] + .2, 0), (T["unten"], 0), (T["unten"] + .2, .7), (E, .5)])
m.wind_bed([(0, 0), (T["burj"], 0), (T["burj"] + .2, .6), (T["ever"], .6), (T["ever"] + .2, 1), (T["space"], 1), (T["space"] + .2, 0), (E, 0)])
m.air_bed([(0, 0), (T["space"], 0), (T["space"] + .3, .6), (T["unten"], .6), (T["unten"] + .2, 0), (E, 0)])
for k in ("t1", "haus", "burj", "ever", "flug", "space", "iss", "geo", "mond", "alle", "unten"): m.whoosh(T[k], 0, .6, .3)
for i in range(4): m.sfx("impactsoft-medium-000", T["t1"] + .3 + i * .35, .3, 2500, .15)
m.sfx("impactmetal-light-001", T["rekord"] + .2, .5, 5000, .15)
m.nb(T["flug"], 200, 2500, 2.6, .4, 1.0, .25)
m.whoosh(T["weg"] + .2, .6, 1.4, .4)
m.sfx("impactmetal-light-001", T["mond"] + .5, .6, 3000, .2)
m.sfx("creak1", T["unten"] + .2, 1.2, 1500, .35)
m.sfx("impactsoft-medium-000", T["unten"] + .1, .4, 1200, .3)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
