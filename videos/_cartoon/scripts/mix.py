# im Videoordner: Stimme + wenige leise SFX, keine Musik (sfx.json: {"music": name, "sfx": [[datei, satz, wort|"", versatz, lautstärke], ...]}) -> renders/audio.wav
import json, subprocess, os
W = json.load(open("assets/voice/words.json")); n = max(w["seg"] for w in W) + 1
seg = lambda k: [w for w in W if w["seg"] == k]
S = [seg(k)[0]["s"] - 0.08 for k in range(n)]; END = W[-1]["e"] + 0.6
def at(k, p):
    if not p: return S[k]
    l = [w for w in seg(k) if w["w"].lower().strip(".,!?:…").startswith(p.lower())]; return (l[0] if l else seg(k)[0])["s"]
BEDS = {"casino_amb","city","crowd","applause","roomtone","swell","water","storm","score","wind","fire","drip","riser","heartbeat","whistle","rumble","pigeons","whoosh","whoosh3","steam","pressure","shiver","sparkle"}
def thin(fx, gap=4.0, k=0.35):
    out = []
    for f, t, v in sorted(fx, key=lambda x: x[1]):
        if f in BEDS or (out and t - out[-1][1] < gap): continue
        out.append((f, t, v * k))
    return out
# Creator-Regel: kein Sound in Hook + Teaser (Seg 0/1), "huh" nie wieder
C = json.load(open("sfx.json")); FX = thin([(f, at(k, p) + o, v) for f, k, p, o, v in C["sfx"] if k >= 2 and f != "huh" and os.path.exists(f"assets/sfx/{f}.mp3")])
ins = ["-i", "assets/voice/voice.wav", *(["-stream_loop", "-1", "-i", f"assets/sfx/{C['music']}.mp3"] if os.path.exists(f"assets/sfx/{C['music']}.mp3") else ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono"])] + sum([["-i", f"assets/sfx/{f}.mp3"] for f, _, _ in FX], [])  # Musik ist stumm (Creator-Wunsch)
fl = [f"[1]atrim=0:{END:.2f},volume=0,afade=t=out:st={END - 1.2:.2f}:d=1.2[m]"] + [f"[{i + 2}]atrim=0:1.5,afade=t=out:st=1.1:d=0.4,volume={v},adelay={int(max(0, t) * 1000)}:all=1[s{i}]" for i, (_, t, v) in enumerate(FX)]
fl.append("[0]apad[v];[v][m]" + "".join(f"[s{i}]" for i in range(len(FX))) + f"amix=inputs={len(FX) + 2}:normalize=0:duration=first,atrim=0:{END:.2f},loudnorm=I=-15:TP=-1.5:LRA=11[o]")
os.makedirs("renders", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "[o]", "-ar", "48000", "-ac", "2", "renders/audio.wav"], check=True)
print("audio", round(END, 2), "s,", len(FX), "SFX")
