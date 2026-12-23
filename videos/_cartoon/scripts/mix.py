# im Videoordner: Stimme + leiser Musikteppich + SFX (sfx.json: {"music": name, "sfx": [[datei, satz, wort|"", versatz, lautstärke], ...]}) -> renders/audio.wav
import json, subprocess, os
W = json.load(open("assets/voice/words.json")); n = max(w["seg"] for w in W) + 1
seg = lambda k: [w for w in W if w["seg"] == k]
S = [seg(k)[0]["s"] - 0.08 for k in range(n)]; END = W[-1]["e"] + 0.6
def at(k, p):
    if not p: return S[k]
    l = [w for w in seg(k) if w["w"].lower().strip(".,!?:…").startswith(p.lower())]; return (l[0] if l else seg(k)[0])["s"]
C = json.load(open("sfx.json")); FX = [(f, at(k, p) + o, v) for f, k, p, o, v in C["sfx"] if os.path.exists(f"assets/sfx/{f}.mp3")]
ins = ["-i", "assets/voice/voice.wav", "-stream_loop", "-1", "-i", f"assets/sfx/{C['music']}.mp3"] + sum([["-i", f"assets/sfx/{f}.mp3"] for f, _, _ in FX], [])
fl = [f"[1]atrim=0:{END:.2f},volume={C.get('mvol', 0.06)},afade=t=out:st={END - 1.2:.2f}:d=1.2[m]"] + [f"[{i + 2}]volume={v},adelay={int(max(0, t) * 1000)}:all=1[s{i}]" for i, (_, t, v) in enumerate(FX)]
fl.append("[0]apad[v];[v][m]" + "".join(f"[s{i}]" for i in range(len(FX))) + f"amix=inputs={len(FX) + 2}:normalize=0:duration=first,atrim=0:{END:.2f},loudnorm=I=-15:TP=-1.5:LRA=11[o]")
os.makedirs("renders", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "[o]", "-ar", "48000", "-ac", "2", "renders/audio.wav"], check=True)
print("audio", round(END, 2), "s,", len(FX), "SFX")
