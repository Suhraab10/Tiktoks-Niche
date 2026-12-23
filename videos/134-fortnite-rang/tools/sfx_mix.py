# SFX-Spur aus index.html → assets/sfx.wav (leise, kurz, selten: Effekte max 1,5 s, min. 1,2 s Abstand; Betten bleiben)
import re, subprocess, json
E = json.load(open("tools/_timing.json"))["T"]["ende"]
A = re.findall(r'<audio id="sfx-(\w+)" class="clip" src="([^"]+)" data-start="([\d.]+)" data-duration="([\d.]+)" data-track-index="\d+" data-volume="([\d.]+)"', open("index.html").read())
BEDS = ("bi", "bz", "rt", "fl", "md", "uw", "wa", "fi", "sv", "mh", "ct", "ph", "st")
keep, last = [], -9
for i, f, s, d, v in sorted(A, key=lambda x: float(x[2])):
    s, d, v = float(s), float(d), float(v)
    if not i.startswith(BEDS):
        if s - last < 1.2: continue
        last = s; d = min(d, 1.5)
    keep.append((f, s, d, v))
inp, fl = [], []
for k, (f, s, d, v) in enumerate(keep):
    inp += ["-i", f]; fo = max(0.05, min(0.4, d / 3))
    fl.append(f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=out:st={d-fo:.2f}:d={fo:.2f},volume={v*3:.3f},adelay={int(s*1000)}|{int(s*1000)}[a{k}]")
fl.append("".join(f"[a{k}]" for k in range(len(keep))) + f"amix=inputs={len(keep)}:normalize=0,apad,atrim=0:{E}[o]")
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fl), "-map", "[o]", "assets/sfx.wav"], check=True)
print(len(keep), "von", len(A), "SFX")
