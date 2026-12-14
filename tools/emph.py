# Mehr Betonung: verstärkt die Tonhöhen-Bewegung (Satzmelodie) einer Sprachaufnahme mit WORLD (pyworld).
# Aufruf: python3 emph.py in.(wav|mp3) out.wav [faktor=1.6]   – Länge und Timing bleiben gleich.
import sys, subprocess, numpy as np, pyworld as pw, wave
src, dst = sys.argv[1], sys.argv[2]; k = float(sys.argv[3]) if len(sys.argv) > 3 else 1.6
SR = 44100
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f64le", "-"], capture_output=True, check=True).stdout, np.float64).copy()
f0, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=500, frame_period=5)
sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR)
v = f0 > 0; m = np.median(np.log(f0[v]))
f1 = f0.copy(); f1[v] = np.exp(m + (np.log(f0[v]) - m) * k)  # Abstand zur Mittellage ×k (im Log-Bereich = musikalische Intervalle)
y = pw.synthesize(f1, sp, ap, SR, 5)[: len(x)]
y *= min(1.0, 0.98 / max(1e-9, np.abs(y).max()))
with wave.open(dst, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
assert abs(len(y) - len(x)) <= 1
print(f"{dst}: Tonhöhen-Spanne {np.std(np.log(f0[v])):.3f} → {np.std(np.log(f1[v])):.3f}")
