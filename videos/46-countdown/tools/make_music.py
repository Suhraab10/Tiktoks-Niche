# Video 46: erzeugt die Filmmusik lokal (numpy, kostenlos) → assets/sfx/score.wav
# Abschnitte folgen den Zeitmarken: geheimnisvoll → verspielt → tiefer Ton → warm → Herzschlag → schwere Streicher
# → Spieluhr + Ticken → Höhepunkt → einsames Piano. In Sprechpausen lauter, unter der Stimme leiser.
import json, numpy as np, wave
SR = 44100
D = json.load(open("tools/_timing.json")); T = D["T"]; E = T["ende"]
W = json.load(open("assets/voice/words.json"))
N = int(E * SR) + SR; L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
f = lambda n: 440 * 2 ** ((n - 69) / 12)
def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR); j = min(N, i + len(sig)); s = sig[: j - i] * gain
    L[i:j] += s * (1 - pan) ** 0.5; R[i:j] += s * (1 + pan) ** 0.5
def tt(d): return np.arange(int(d * SR)) / SR
def piano(n, d=2.5, v=1.0):
    t = tt(d); s = sum((1 / k ** 1.3) * np.exp(-t * (1.1 + k * 0.55)) * np.sin(2 * np.pi * f(n) * k * np.sqrt(1 + 0.0004 * k * k) * t) for k in range(1, 9))
    return s * np.minimum(1, t / 0.005) * v * 0.35
def strings(n, d, v=1.0, att=0.7, rel=1.0):
    t = tt(d + rel); vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t); s = 0
    for det in (-0.003, 0.0, 0.0035):
        ph = 2 * np.pi * np.cumsum(f(n) * (1 + det) * vib) / SR
        s = s + sum(np.exp(-k * 0.32) / k * np.sin(k * ph) for k in range(1, 11))
    env = np.minimum(1, t / att) * np.where(t > d, np.exp(-(t - d) / (rel / 3)), 1)
    return s * env * v * 0.09
def mbox(n, v=1.0):
    t = tt(1.8); return (np.sin(2 * np.pi * f(n) * t) + 0.25 * np.sin(2 * np.pi * f(n) * 4.1 * t) * np.exp(-t * 6)) * np.exp(-t * 2.2) * v * 0.22
def pizz(n, v=1.0):
    t = tt(0.4); return sum(np.exp(-t * (9 + k * 3)) / k * np.sin(2 * np.pi * f(n) * k * t) for k in range(1, 6)) * v * 0.3
def bell(n, v=1.0):
    t = tt(3.0); return sum(a * np.exp(-t * dcy) * np.sin(2 * np.pi * f(n) * p * t) for p, a, dcy in [(1, 1, 1.2), (2.76, 0.4, 2.2), (5.4, 0.2, 3.5)]) * v * 0.13
def heart(v=1.0):
    t = tt(0.22); b = np.sin(2 * np.pi * (52 - 20 * t) * t) * np.exp(-t * 18) * v * 0.9; o = np.zeros(int(0.6 * SR)); o[: len(b)] += b; i = int(0.27 * SR); o[i : i + len(b)] += b * 0.6; return o
def tick(v=1.0):
    n = rng.standard_normal(int(0.012 * SR)); n = np.diff(n, prepend=0) * np.exp(-np.arange(len(n)) / (0.002 * SR)); return n * v * 0.18
def low(n, d, v=1.0):
    t = tt(d); return (np.sin(2 * np.pi * f(n) * t) + 0.5 * np.sin(2 * np.pi * f(n + 12) * t)) * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 1.0) * v * 0.35
CH = {"Am": [57, 60, 64], "F": [53, 57, 60], "C": [48, 55, 60, 64], "G": [55, 59, 62], "Dm": [50, 53, 57], "E": [52, 56, 59], "Em": [52, 55, 59]}
def chord_strings(name, t0, d, v=1.0, oct=0):
    for k, n in enumerate(CH[name]): add(strings(n + oct, d, v), t0, pan=(k - 1) * 0.3)
def arp(name, t0, d, step, v=1.0, up=12):
    ns = CH[name] + [CH[name][0] + 12]; t = t0; k = 0
    while t < t0 + d - 0.05: add(piano(ns[k % len(ns)] + up, 2.2, v), t, pan=0.2 * ((k % 3) - 1)); t += step; k += 1
# A) geheimnisvoll: Arpeggio + Glocken
seq = ["Am", "F", "Am", "E"]; dA = T["bak"]
for i, c in enumerate(seq): arp(c, i * dA / 4, dA / 4, 0.24, 0.55, 12); add(bell(CH[c][2] + 24, 0.9), i * dA / 4 + 0.05)
chord_strings("Am", 0, dA, 0.5)
# B) verspielt (Bäcker)
t = T["bak"]; mel = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84]
for k, n in enumerate(mel): add(pizz(n, 0.9), t + k * 0.2); add(pizz(n - 24, 0.6), t + k * 0.2) if k % 2 == 0 else None
# C) tiefer Ton (Frau Krüger) + zarte Höhe
add(low(33, T["mika"] - T["krug"] + 0.5, 1.0), T["krug"]); chord_strings("Am", T["krug"] + 0.3, T["mika"] - T["krug"] - 0.3, 0.35, 12)
# D) warm (Mama & Mika)
dD = (T["morg"] - T["mika"]) / 4
for i, c in enumerate(["C", "G", "Am", "F"]): arp(c, T["mika"] + i * dD, dD, 0.36, 0.5, 12); chord_strings(c, T["mika"] + i * dD, dD, 0.45)
# E) Herzschlag + dunkle Streicher
t = T["morg"]; k = 0
while t < T["weint"]: add(heart(0.8 + 0.2 * min(1, k / 6)), t); t += 0.85 - min(0.25, k * 0.03); k += 1
chord_strings("Dm", T["morg"], T["jE"] - T["morg"], 0.45, -12); chord_strings("E", T["jE"], T["weint"] - T["jE"], 0.6, -12)
add(low(26, T["weint"] - T["morg"], 0.7), T["morg"])
# F) schwere Streicher, Rückblende mit Spieluhr
dF = (T["wach"] - T["weint"]) / 4
for i, c in enumerate(["Am", "F", "Dm", "E"]): chord_strings(c, T["weint"] + i * dF, dF, 0.75); chord_strings(c, T["weint"] + i * dF, dF, 0.45, -12)
for k, n in enumerate([76, 74, 72, 71, 72, 69]): add(mbox(n + 12, 0.7), T["drei"] + k * 0.34)
# G) Spieluhr-Wiegenlied + Ticken
t = T["wach"]
while t < T["sE"]: add(tick(1.0), t); t += 1.0 if t < T["spur"] else 0.6
lull = [64, 67, 72, 71, 69, 67, 64, 65, 67, 64, 62, 60]
for k, n in enumerate(lull): add(mbox(n + 12, 0.8), T["wach"] + 0.2 + k * (T["sE"] - T["wach"] - 0.4) / len(lull))
chord_strings("Am", T["wach"], T["sE"] - T["wach"], 0.3, 12)
# H) Höhepunkt: Zeit fließt rüber
dH = (T["auf"] - T["sE"]) / 4
for i, c in enumerate(["Am", "F", "C", "G"]):
    v = 0.6 + i * 0.25; chord_strings(c, T["sE"] + i * dH, dH, v); chord_strings(c, T["sE"] + i * dH, dH, v * 0.6, -12); chord_strings(c, T["sE"] + i * dH, dH, v * 0.5, 12); arp(c, T["sE"] + i * dH, dH, 0.18, 0.45 + i * 0.1, 24)
add(bell(81, 1.2), T["auf"] - 0.6)
# I) einsames Piano + Streicher, Ausklang
dI = (E - 0.5 - T["auf"]) / 6
for i, c in enumerate(["Am", "F", "C", "E", "Am", "Am"]):
    t0 = T["auf"] + 0.8 + i * dI; add(piano(CH[c][0] + 12, 3.5, 0.7), t0); add(piano(CH[c][2] + 24, 3.0, 0.45), t0 + dI * 0.5)
    if i >= 1: chord_strings(c, t0, dI, 0.35 + 0.1 * min(i, 3))
# Lautstärke: unter der Stimme leiser, in Pausen voller
sp = np.zeros(N)
for w in W: sp[int(w["s"] * SR): int((w["e"] + 0.25) * SR)] = 1
k = int(0.35 * SR); ker = np.ones(k) / k; sp = np.convolve(sp, ker, mode="same")
env = 1.0 - 0.55 * sp; fade = np.clip((E - np.arange(N) / SR) / 3.0, 0, 1); env *= fade
# Hall per FFT-Faltung
ir_t = np.arange(int(2.4 * SR)) / SR; ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.6); ir[0] = 0; ir /= np.sqrt((ir ** 2).sum())
def conv(x):
    n = 1 << int(np.ceil(np.log2(len(x) + len(ir)))); y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[: len(x)]; return y
Lo = (L + 0.35 * conv(L)) * env; Ro = (R + 0.35 * conv(R)) * env
pk = max(np.abs(Lo).max(), np.abs(Ro).max()); Lo /= pk * 1.12; Ro /= pk * 1.12
out = (np.stack([Lo, Ro], 1)[: int(E * SR)] * 32767).astype(np.int16)
with wave.open("assets/sfx/score.wav", "wb") as wv: wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes(out.tobytes())
print("score.wav", round(len(out) / SR, 2), "s")
