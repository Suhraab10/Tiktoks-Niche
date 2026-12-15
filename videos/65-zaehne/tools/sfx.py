# Video 65: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=65)
sys.path.insert(0, "../../tools"); from quiet_mix import quiet; quiet(m)  # Creator: SFX leiser, kürzer, seltener
m.room_bed([(0, .5), (E, .5)])
for k in ("t1", "arten", "t3", "freunde", "w2", "blut", "m3", "karies", "j2", "aus", "gut"): m.whoosh(T[k], 0, .6, .3)
m.sfx("impactsoft-medium-000", .9, .6, 2000, .3)
for i in range(8): m.sfx("impactsoft-medium-000", T["party"] + .2 + i * .25, 1.4, 4000, .1)
m.nb(T["eier"] + .2, 100, 800, 1.0, .1, .6, .25)
m.sfx("impactmetal-light-001", T["stein"] + .3, .7, 4000, .25)
m.sfx("impactmetal-light-001", T["eis"] + .4, 1.4, 6000, .25)
m.sfx("impactsoft-medium-000", T["aus"] + .8, 1.6, 4000, .25)
m.nb(T["gut"] + .3, 3000, 9000, 2.0, .2, .5, .1)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
