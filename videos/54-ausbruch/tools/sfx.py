# Video 54: Soundeffekte (keine Musik) mit dem Ton-Baukasten des /stickman-Plugins → assets/sfx.wav
import json, sys, glob, numpy as np
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix, SR
T = json.load(open("tools/_timing.json"))["T"]; E = T["ende"]
m = Mix(E, seed=54)
F = T["dritt"] + .1
m.rain_bed([(0, 1), (F - .05, 1), (F, 0), (E, 0)]); m.street_bed([(0, .8), (F, .8), (F + .05, 0), (E, 0)])  # Regen/Straße hören beim Knopfdruck schlagartig auf
m.air_bed([(0, 0), (T["draussen"], 0), (T["draussen"] + .3, 1), (E, 1)])  # leeres Weiß: fast Stille
m.drone([(0, 0), (T["moment"], 0), (T["moment"] + .5, .5), (T["imp3"], .7), (T["imp3"] + .1, 0), (T["gefangen"], 0), (T["gefangen"] + .5, .4), (E, .4)])
for k in (T["m1"] - .2, T["drueck2"] + .25): m.sfx("impactmetal-light-001", k, 1.4, 5000, .35)   # Knopf-Klick
for k in (T["m1"], T["m2"]):
    for j in range(6): m.sfx("impactplate-light-002", k + .05 + j * .07, 1.6 + j * .1, 7000, .14, (j % 3 - 1) * .4, .2)  # Münz-Klimpern
for k in (T["weg1"], T["m1"], T["m2"]): m.whoosh(k + .05, .3, .5, .18); m.nb(k + .05, 3000, 8000, .5, .01, .3, .08)  # Passant löst sich auf
m.sfx("impactmetal-light-001", T["dritt"] + .1, .6, 2000, .25)   # alles bleibt stehen
for i in range(int((T["imp1"] - T["rennt"] - .2) / .19)): m.step(T["rennt"] + .2 + i * .19, 0, .16 + .2 * i / 20, "concrete")
for k in ("imp1", "imp2"): m.sfx("impactglass-heavy-001", T[k], .8, 4000, .8); m.sfx("impactsoft-medium-000", T[k], .7, 1200, .7)
m.sfx("impactglass-heavy-003", T["imp3"], .9, 7000, 1.0); m.sfx("impactglass-heavy-002", T["imp3"] + .12, 1.1, 7000, .7); m.nb(T["imp3"], 2500, 9000, 1.2, .005, .4, .25)
for i in range(3): m.step(T["kein"] + .2 + i * .38, 0, .15, "wood")
m.sfx("impactglass-light-001", T["waende"] + .3, .7, 2500, .3)                  # Hand an unsichtbarer Wand
m.whoosh(T["gefangen"], 0, 1.2, .25)
m.write("assets/sfx.wav")
print("SFX ok", E)
