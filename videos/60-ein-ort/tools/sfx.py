# Video 60: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=60)
sys.path.insert(0, "../../tools"); from quiet_mix import quiet; quiet(m)  # Creator: SFX leiser, kürzer, seltener
m.street_bed([(0, .9), (T["t1"], .9), (T["t1"] + .2, 0), (T["qm"], 0), (T["qm"] + .2, 1), (T["saar"], 1), (T["saar"] + .2, 0), (T["abo"], 0), (T["abo"] + .2, .8), (E, .6)])
m.air_bed([(0, 0), (T["t1"], 0), (T["t1"] + .2, .7), (T["qm"], .7), (T["qm"] + .2, 0), (T["all"], 0), (T["all"] + .2, .7), (T["abo"], .7), (T["abo"] + .2, 0), (T["kipp"], 0), (T["kipp"] + .2, .6), (T["frage"], .6), (T["frage"] + .2, 0), (E, 0)])
for k in ("t1", "qm", "saar", "all", "waerme", "netz", "essen", "klo", "heim", "langsam", "kipp"): m.whoosh(T[k], 0, .6, .3)
m.nb(T["akw"], 200, 1200, 2.0, .4, 1.0, .2)
m.sfx("impactmetal-light-001", T["empf"] + .2, .5, 4000, .15)
for i in range(5): m.sfx("impactsoft-medium-000", T["essen"] + .4 + i * .3, .5, 2000, .12)
m.sfx("creak1", T["klo"] + .4, 1.0, 1500, .3)
m.sfx("impactsoft-medium-000", T["billion"] + .2, .4, 1500, .25)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
