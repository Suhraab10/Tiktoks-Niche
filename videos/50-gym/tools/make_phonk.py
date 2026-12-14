# Phonk-Beat (selbst synthetisiert): 808-Kick/Bass, Cowbell-Melodie, Hi-Hats, leichte Sättigung → assets/sfx/phonk.wav
import numpy as np, wave
SR, BPM, L = 44100, 140, 3.6
n = int(SR * L); out = np.zeros(n); b = 60 / BPM; s16 = b / 4
def add(sig, t):
    i = int(t * SR); j = min(n, i + len(sig)); out[i:j] += sig[: j - i]
def kick(f0=55, d=0.55):
    t = np.arange(int(SR * d)) / SR; f = f0 + 120 * np.exp(-t * 35); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(2.5 * np.sin(ph) * np.exp(-t * 4.5))
def cowbell(f, d=0.16):
    t = np.arange(int(SR * d)) / SR; x = np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.48 * t))
    return 0.22 * x * np.exp(-t * 18)
def hat(d=0.05, k=0.12):
    t = np.arange(int(SR * d)) / SR; r = np.random.default_rng(int(d * 1e4)).standard_normal(len(t))
    return k * np.diff(np.concatenate([[0], r])) * np.exp(-t * 70)
mel = [880, 0, 880, 784, 0, 659, 0, 880, 988, 0, 880, 0, 784, 659, 0, 587]
for step in range(int(L / s16)):
    t = step * s16
    if step % 8 in (0, 3) or step % 16 == 10: add(kick(), t)
    if mel[step % 16]: add(cowbell(mel[step % 16]), t)
    add(hat(k=0.16 if step % 2 else 0.08), t)
    if step % 8 == 4: add(hat(0.18, 0.5), t)   # Snare/Clap
out = np.tanh(out * 1.4); out *= np.minimum(1, (n - np.arange(n)) / (SR * 0.25)); out /= np.abs(out).max() * 1.12
w = wave.open("assets/sfx/phonk.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
assert n > SR * 3
print("phonk ok", L, "s")
