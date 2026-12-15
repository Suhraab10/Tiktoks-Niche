# Video 64: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=64)
sys.path.insert(0, "../../tools"); from quiet_mix import quiet; quiet(m)  # Creator: SFX leiser, kürzer, seltener
m.street_bed([(0, .6), (E, .6)])
for k in ("t1", "gewicht", "lkw", "stapel", "steuer", "zaehl", "bank", "reich", "x40", "de", "fuss"): m.whoosh(T[k], 0, .6, .3)
for i in range(14): m.sfx("impactmetal-light-001", .9 + i * .1, 2.0 + (i % 3) * .2, 9000, .08)
for i in range(8): m.sfx("impactmetal-light-001", T["mrd"] + .1 + i * .08, 1.6, 9000, .07)
m.sfx("impactsoft-medium-000", T["eiffel"] + .1, .5, 1500, .25)
m.nb(T["lkw"] + .2, 60, 400, 2.0, .3, 1.0, .25)
for i in range(12): m.sfx("impactmetal-light-001", T["zaehl"] + .4 + i * .25, 2.2, 9000, .05)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
