# Soundeffekte für Video 53 (keine Musik, keine Stimme) mit dem Ton-Baukasten des /stickman-Plugins.
# Ereignis-Zeiten kommen aus den say()-Aufrufen in assets/sm/film.js. Ausgabe: assets/audio.wav
import re, sys, glob, numpy as np
sys.path.insert(0, glob.glob("/root/.claude/plugins/synced/*/stickman/skills/stickman/scripts")[0])
from audio_kit import Mix, SR
src = open("assets/sm/film.js").read()
EV = [(float(t), k) for t, k in re.findall(r"say\(([\d.]+), '(\w+)'", src)]
for lst, k in re.findall(r"for \(const k of \[([\d., ]+)\]\) say\(k, '(\w+)'", src): EV += [(float(t), k) for t in lst.split(",")]
for lst, k in re.findall(r"\[([\d., ]+)\]\.forEach\(\(k, i\) => say\(k, '(\w+)'", src): EV += [(float(t), k) for t in lst.split(",")]
m = Mix(30, seed=53)
_curve = m.curve
m.curve = lambda k: np.ones(m.N) if k[:2] == [(0, 0), (.5, 1)] else _curve(k)  # shortcut: kein Fade in write() – Schleife ohne Lücke
m.drone([(0, .5), (20.5, .5), (22, .22), (27.5, .22), (29.2, .5), (30, .5)])  # Raum-Brummen, Anfang = Ende
def tone(t, f0, f1, d, g, harm=(1,), pan=0):
    n = int(d * SR); tt = np.arange(n) / SR; f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(ph * h) / h for h in harm) * np.exp(-tt * 3 / d) * np.minimum(1, tt / .01); m.put(t, s, g, pan, .2)
pops = 0
for t, k in sorted(EV):
    if k == "knock": m.sfx("impactglass-medium-001", t, .62, 2200, .55, 0, .35)
    elif k == "plop": tone(t, 520, 260, .14, .35)
    elif k == "creak": m.sfx("creak1", t, .8, 3000, .35, -.2)
    elif k == "boing": n = int(.6 * SR); tt = np.arange(n) / SR; m.put(t, np.sin(2 * np.pi * (180 * tt + 25 * np.sin(2 * np.pi * 9 * tt) / (2 * np.pi * 9))) * np.exp(-tt * 5), .4, -.1)
    elif k == "thud": m.sfx("impactsoft-medium-000", t, .6, 1500, .7, -.1)
    elif k == "click": m.sfx("impactplate-light-002", t, 1.5, 6000, .22, .4, .15)
    elif k == "meow": tone(t, 520, 760, .25, .18, (1, 2, 3), -.3); tone(t + .25, 760, 430, .3, .18, (1, 2, 3), -.3)
    elif k == "slide": m.whoosh(t, .3, .6, .3)
    elif k == "rewind": tone(t, 300, 1800, 1.6, .12, (1, 2), 0); m.nb(t, 2000, 7000, 1.6, .1, .2, .06)
    elif k == "stop": m.sfx("impactmetal-light-001", t, .8, 3000, .3)
    elif k == "swipe": m.whoosh(t, -.4, .28, .22)
    elif k == "pop": tone(t, 700 + pops * 120, 350 + pops * 60, .1, .25); pops += 1
    elif k == "cloth": m.cloth(t, 0, .12)
    elif k == "breath": m.sigh(t, .18)
    elif k == "step": m.step(t, 0, .25)
print(len(EV), "Ereignisse")
m.write("assets/audio.wav")
