# Video 59: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=59)
sys.path.insert(0, "../../tools"); from quiet_mix import quiet; quiet(m)  # Creator: SFX leiser, kürzer, seltener
m.street_bed([(0, .6), (T["s1"], .6), (T["dunkel"], .6), (T["dunkel"] + .1, 0), (T["uk"], 0), (T["uk"] + .2, .6), (E, .5)])
m.nb(T["t1"] + .2, 2000, 7000, 1.5, .3, .6, .08)
for k in ("t1", "kw", "s1", "s2", "s5", "liter", "neu", "uk"): m.whoosh(T[k], 0, .6, .3)
m.nb(T["last"], 60, 300, 2.5, .5, 1.0, .35)
for i in range(4): m.sfx("impactmetal-light-001", T["abschalt"] + .2 + i * .35, .3, 3000, .15)
m.nb(T["s5"] + .3, 40, 200, 2.0, .3, 1.5, .4)
m.sfx("impactsoft-medium-000", T["dunkel"] + .05, .6, 800, .45)
m.sfx("creak1", T["kalt"] + .3, 1.0, 1500, .3)
m.sfx("impactsoft-medium-000", T["akw"] + .1, .4, 1500, .25)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
