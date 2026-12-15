# Video 63: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=63)
sys.path.insert(0, "../../tools"); from quiet_mix import quiet; quiet(m)  # Creator: SFX leiser, kürzer, seltener
m.street_bed([(0, .6), (T["t1"], .6), (T["t1"] + .2, 0), (T["strasse"], 0), (T["strasse"] + .2, .5), (T["zug"], .5), (T["zug"] + .2, 0), (T["hund"], 0), (T["hund"] + .2, .3), (T["wach"], .3), (T["wach"] + .2, .8), (E, .6)])
m.air_bed([(0, 0), (T["t1"], 0), (T["t1"] + .2, .8), (T["strasse"], .8), (T["strasse"] + .2, 0), (E, 0)])
for k in ("t1", "strasse", "zug", "op", "hund", "zoo", "herd", "wach", "handy", "nick", "news"): m.whoosh(T[k], 0, .6, .3)
m.sfx("impactmetal-light-001", T["brems"] + .3, .4, 3000, .25)
m.nb(T["brems"] + .4, 2000, 6000, 1.5, .1, .5, .12)
for i in range(10): m.sfx("impactmetal-light-001", T["rauch"] + .2 + i * .35, 2.2, 8000, .06)
for i in range(6): m.sfx("impactmetal-light-001", T["wach"] + .2 + i * .25, 1.8, 8000, .08)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
