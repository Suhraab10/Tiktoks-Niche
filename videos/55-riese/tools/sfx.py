# Video 55: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=55)
m.street_bed([(0, .7), (T["t7"], .7), (T["t7"] + .3, 0), (E, 0)])
m.wind_bed([(0, 0), (T["t7"], 0), (T["t7"] + .3, .6), (T["t20"], .6), (T["t20"] + .3, 0), (E, 0)])
m.air_bed([(0, 0), (T["t20"], 0), (T["t20"] + .3, 1), (E, 1)])
m.drone([(0, 0), (T["t20"], 0), (T["t20"] + .5, .5), (E, .5)])
for k in ("t2", "t3", "t4", "t5", "t6", "t7", "t10", "t12", "t14", "t17", "t20", "t22", "t24"):   # Wachstum: Whoosh + Knarzen
    m.whoosh(T[k], 0, .7, .3); m.sfx("creak1", T[k] + .05, .6, 2000, .25)
m.sfx("impactsoft-medium-000", T["knie"] + .5, .9, 1500, .4)
m.sfx("creak1", T["dach"], .8, 3000, .4); m.sfx("impactplate-light-002", T["filmen"] + .1, 1.6, 6000, .15)
for i in range(8): m.cloth(T["broetchen"] + .2 + i * .25, 0, .1)
m.whoosh(T["flug"], -.6, 1.4, .35); m.whoosh(T["flug"] + .6, .6, 1.4, .3)
for k in (T["beben"] + .1, T["beben"] + .8, T["beben"] + 1.5): m.sfx("impactsoft-medium-000", k, .45, 600, 1.0); m.nb(k, 30, 200, 1.0, .01, .6, .5)
for k in (T["staedte"] + .3, T["staedte"] + 1.0, T["staedte"] + 1.7): m.sfx("impactsoft-medium-000", k, .5, 700, .7)
m.nb(T["armee"], 60, 400, 2.0, .2, .3, .12)
m.sfx("creak1", T["kran"] + .3, .7, 2500, .3); m.sfx("impactmetal-light-001", T["kran"] + 1.6, .8, 4000, .15)
m.nb(T["see"] + .4, 150, 900, 1.4, .3, .4, .2)  # Schlürfen
m.whoosh(T["dland"], 0, 1.0, .25); m.whoosh(T["kissen"], 0, .8, .25)
m.whoosh(T["ball"] + .4, 0, .8, .25); m.whoosh(T["doppelt"], 0, 1.2, .3)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
