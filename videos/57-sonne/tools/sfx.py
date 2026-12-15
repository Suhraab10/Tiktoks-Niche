# Video 57: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=57)
m.street_bed([(0, .6), (T["t1"], .6), (T["t1"] + .2, 0), (T["party"], 0), (T["party"] + .2, .8), (T["t3"], .8), (T["t3"] + .2, 0), (T["t7"], 0), (T["t7"] + .2, .5), (T["nacht"], .5), (T["nacht"] + .2, 0), (T["ende1"], 0), (T["ende1"] + .3, .7), (E, .5)])
m.air_bed([(0, 0), (T["t1"], 0), (T["t1"] + .2, 1), (T["party"], 1), (T["party"] + .2, 0), (T["m1"], 0), (T["m1"] + .2, 1), (T["m3"], 1), (T["m3"] + .2, 0), (T["ozean"], 0), (T["ozean"] + .2, 1), (T["ende1"], 1), (T["ende1"] + .2, 0), (E, 0)])
m.wind_bed([(0, 0), (T["nacht"], 0), (T["nacht"] + .3, .7), (T["m1"], .5), (T["sturm"], 1), (T["m3"], 1), (T["m3"] + .3, .3), (T["ozean"], .3), (T["ozean"] + .2, 0), (E, 0)])
for k in ("t1", "party", "t3", "t7", "t10", "nacht", "m1", "m3", "wueste", "ozean", "ende1"): m.whoosh(T[k], 0, .6, .3)
m.whoosh(T["osten"] + .1, .6, 1.4, .4)
for i in range(6): m.sfx("impactsoft-medium-000", T["party"] + .3 + i * .4, .3, 2500, .15)
m.sfx("impactmetal-light-001", T["t3"] + .4, .5, 5000, .15)
m.nb(T["hitze"], 2000, 6000, 2.0, .3, .8, .05)
m.nb(T["sturm"], 80, 600, 3.0, .5, 1.0, .35)
m.sfx("creak1", T["kalt"] + .3, 1.0, 1500, .35)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
