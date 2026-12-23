# Ton für 135: Stimme + leiser Musikteppich + SFX auf Wörtern -> renders/audio.wav (−15 LUFS)
import json, subprocess
W = json.load(open("assets/voice/words.json")); n = max(w["seg"] for w in W) + 1
seg = lambda k: [w for w in W if w["seg"] == k]
S = [seg(k)[0]["s"] - 0.08 for k in range(n)]; END = W[-1]["e"] + 0.6
def word(k, p, i=0):
    l = [w for w in seg(k) if w["w"].lower().strip(".,!?:").startswith(p.lower())]; return (l[i] if len(l) > i else seg(k)[0])["s"]
SFX = [("whoosh", S[k] - 0.15, 0.25) for k in (1, 3, 4, 5, 6, 9, 11, 12, 14)] + [
  ("crunch", word(0, "sauer"), 0.35), ("pop", S[1] + 0.1, 0.4), ("ding", S[2] + 0.1, 0.4), ("sparkle", S[3] + 0.1, 0.3),
  ("icebreak", word(4, "sägst"), 0.4), ("splash", word(4, "Loch"), 0.25), ("sparkle", S[5] + 0.2, 0.3), ("shiver", word(7, "minus"), 0.35),
  ("pop", word(8, "Speiseeis"), 0.4), ("wind", word(9, "kühl") - 0.3, 0.3), ("fizz", word(10, "verdampfen"), 0.35), ("icebreak", word(10, "friert"), 0.4),
  ("pressure", word(11, "Kompressor"), 0.35), ("steam", word(11, "heiß"), 0.35), ("steam", S[13] + 0.5, 0.2), ("door", word(14, "Du"), 0.4),
  ("win", word(14, "Kühlschrank"), 0.4), ("notif", word(15, "Kommentare"), 0.4), ("pop", S[16] + 0.1, 0.4)]
BEDS = {"casino_amb","city","crowd","applause","roomtone","swell","water","storm","score","wind","fire","drip","riser","heartbeat","whistle","rumble","pigeons","whoosh","whoosh3","steam","pressure","shiver","sparkle"}
def thin(fx, gap=4.0, k=0.35):
    out = []
    for f, t, v in sorted(fx, key=lambda x: x[1]):
        if f in BEDS or (out and t - out[-1][1] < gap): continue
        out.append((f, t, v * k))
    return out
SFX = thin(SFX)
ins = ["-i", "assets/voice/voice.wav", "-stream_loop", "-1", "-i", "assets/sfx/musichappy.mp3"] + sum([["-i", f"assets/sfx/{f}.mp3"] for f, _, _ in SFX], [])
fl = [f"[1]atrim=0:{END:.2f},volume=0,afade=t=out:st={END - 1.2:.2f}:d=1.2[m]"] + [f"[{i + 2}]atrim=0:1.5,afade=t=out:st=1.1:d=0.4,volume={v},adelay={int(max(0, t) * 1000)}:all=1[s{i}]" for i, (_, t, v) in enumerate(SFX)]
fl.append("[0]apad[v];[v][m]" + "".join(f"[s{i}]" for i in range(len(SFX))) + f"amix=inputs={len(SFX) + 2}:normalize=0:duration=first,atrim=0:{END:.2f},loudnorm=I=-15:TP=-1.5:LRA=11[o]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "[o]", "-ar", "48000", "-ac", "2", "renders/audio.wav"], check=True)
print("audio", round(END, 2), "s,", len(SFX), "SFX")
