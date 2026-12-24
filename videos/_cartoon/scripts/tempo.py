# python3 ../_cartoon/scripts/tempo.py 1.1 [mingap]  (im Videoordner): Stimme schneller (Tonhöhe bleibt),
# Satzpausen bleiben ≥ mingap s (Standard 0.3), Wortzeiten werden mitgeführt. Original bleibt als voice_orig.wav/words_orig.json.
import json, subprocess, sys, os, shutil, numpy as np
F = float(sys.argv[1]); G = float(sys.argv[2]) if len(sys.argv) > 2 else 0.3; v = "assets/voice"; SR = 44100
if not os.path.exists(f"{v}/voice_orig.wav"): shutil.copy(f"{v}/voice.wav", f"{v}/voice_orig.wav"); shutil.copy(f"{v}/words.json", f"{v}/words_orig.json")
dec = lambda f, af: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
a = dec(f"{v}/voice_orig.wav", f"atempo={F}"); W = json.load(open(f"{v}/words_orig.json"))
for w in W: w["s"] /= F; w["e"] /= F
n = max(w["seg"] for w in W) + 1; S = [min(w["s"] for w in W if w["seg"] == k) for k in range(n)]; E = [max(w["e"] for w in W if w["seg"] == k) for k in range(n)]
out, shift, pos = [], 0.0, 0
for k in range(1, n):  # an jeder Satzgrenze: in der Mitte der Pause schneiden, fehlende Stille einfügen
    gap = S[k] - E[k - 1]; add = max(0.0, G - gap); cut = int((E[k - 1] + max(gap, 0) / 2) * SR)
    out.append(a[pos:cut]); out.append(np.zeros(int(add * SR), np.float32)); pos = cut
    shift += add
    for w in W:
        if w["seg"] == k: w["s"] += shift; w["e"] += shift
out.append(a[pos:]); b = np.concatenate(out)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", f"{v}/voice.wav"], input=b.tobytes(), check=True)
for w in W: w["s"] = round(w["s"], 3); w["e"] = round(w["e"], 3)
json.dump(W, open(f"{v}/words.json", "w"), ensure_ascii=False)
d = len(b) / SR; assert abs(d - W[-1]["e"]) < 1.5, (d, W[-1]["e"])
S2 = [min(w["s"] for w in W if w["seg"] == k) for k in range(n)]; E2 = [max(w["e"] for w in W if w["seg"] == k) for k in range(n)]
assert min(S2[k] - E2[k - 1] for k in range(1, n)) >= G - 0.01  # Satztrennung gehalten
print(f"Stimme x{F}: {d:.1f} s, kleinste Satzpause {min(S2[k] - E2[k - 1] for k in range(1, n)):.2f} s")
