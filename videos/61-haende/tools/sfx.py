# Video 61: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=61)
sys.path.insert(0, "../../tools"); from quiet_mix import quiet; quiet(m)  # Creator: SFX leiser, kürzer, seltener
m.street_bed([(0, .7), (T["de"], .7), (T["de"] + .2, 0), (T["abo"], 0), (T["abo"] + .2, .7), (T["jahre"], .7), (T["jahre"] + .2, 0), (T["opa"], 0), (T["opa"] + .2, .6), (T["balt"], .6), (T["balt"] + .2, 0), (T["frage"], 0), (T["frage"] + .2, .6), (E, .5)])
m.air_bed([(0, 0), (T["de"], 0), (T["de"] + .2, .7), (T["abo"], .7), (T["abo"] + .2, 0), (E, 0)])
for k in ("t1", "de", "alle", "knaeuel", "drueck", "fuenftel", "jahre", "opa", "balt", "km675", "x18"): m.whoosh(T[k], 0, .6, .3)
m.sfx("impactsoft-medium-000", T["drueck"] + .6, .4, 2000, .25)
for i in range(8): m.sfx("impactsoft-medium-000", T["fuenftel"] + .3 + i * .2, .5, 3000, .08)
m.nb(T["jahre"] + .2, 3000, 8000, 3.0, .3, 1.0, .06)
m.sfx("creak1", T["opa"] + .3, 1.0, 1500, .3)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
