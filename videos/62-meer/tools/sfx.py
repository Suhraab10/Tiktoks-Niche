# Video 62: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=62)
sys.path.insert(0, "../../tools"); from quiet_mix import quiet; quiet(m)  # Creator: SFX leiser, kürzer, seltener
m.wind_bed([(0, .4), (E, .4)])
m.rain_bed([(0, 0), (T["t1"], 0), (T["t1"] + .3, .15), (T["frage"], .15), (T["frage"] + .3, 0), (E, 0)])
for k in ("t1", "vol", "ozean", "haar", "boden", "stelle", "alaska", "welle", "verteilt", "tuch", "pipi"): m.whoosh(T[k], 0, .6, .3)
for t0 in (1.2, T["boden"] + .5, T["verteilt"] + .4): m.nb(t0, 200, 3000, 1.2, .05, .8, .4)
m.nb(T["alaska"] + .4, 40, 400, 2.5, .2, 1.0, .45)
m.nb(T["welle"] + .2, 100, 2500, 3.0, .5, 1.5, .4)
m.sfx("impactsoft-medium-000", T["pipi"] + .6, .5, 2000, .2)
m.sfx("impactmetal-light-001", T["abo"] + .4, 1.6, 6000, .2)
m.write("assets/sfx.wav")
print("SFX ok", E)
