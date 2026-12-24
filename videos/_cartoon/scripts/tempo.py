# python3 ../_cartoon/scripts/tempo.py 1.1  (im Videoordner): Stimme schneller (Tonhöhe bleibt), Wortzeiten mitskalieren
import json, subprocess, sys, os
F = float(sys.argv[1]); v = "assets/voice"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{v}/voice.wav", "-af", f"atempo={F}", f"{v}/voice_t.wav"], check=True)
os.replace(f"{v}/voice_t.wav", f"{v}/voice.wav")
W = json.load(open(f"{v}/words.json"))
for w in W: w["s"] = round(w["s"] / F, 3); w["e"] = round(w["e"] / F, 3)
json.dump(W, open(f"{v}/words.json", "w"), ensure_ascii=False)
d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{v}/voice.wav"], capture_output=True, text=True).stdout)
assert abs(d - W[-1]["e"]) < 1.5, (d, W[-1]["e"])  # Wortzeiten passen zur neuen Länge
print(f"Stimme x{F}: {d:.1f} s")
