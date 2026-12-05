# Video 14: Erzähler (sped-up: Tonhöhe ×1,15, Tempo ×1,04) – jedes Segment an fester Zeit "at" (skript.json), Stille kappen, leichter Raumhall.
import json, subprocess, os
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
S = json.load(open("skript.json")); os.makedirs("assets/voice/tmp", exist_ok=True)
words, ins = [], []
P, T2 = 1.15, 1.04
for i, seg in enumerate(S):
    al = json.load(open(f"assets/voice/seg{i:02d}.json")); ws, cur = [], None
    for c, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if c.isspace() or c == "…":
            if cur: ws.append(cur); cur = None
            continue
        if cur is None: cur = {"w": c, "s": s, "e": e}
        else: cur["w"] += c; cur["e"] = e
    if cur: ws.append(cur)
    if ws[-1]["e"] - ws[-1]["s"] > 0.85: ws[-1]["e"] = ws[-1]["s"] + 0.6
    a, b = max(0, ws[0]["s"] - 0.05), min(ws[-1]["e"] + 0.25, dur(f"assets/voice/seg{i:02d}.mp3"))
    out = f"assets/voice/tmp/p{i:02d}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"assets/voice/seg{i:02d}.mp3", "-af", f"atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono,afade=t=out:st={b - a - 0.08}:d=0.08,asetrate=44100*{P},aresample=44100,atempo={T2}", out], check=True)
    for j, w in enumerate(ws): words.append({"w": w["w"], "s": round(seg["at"] + (w["s"] - a) / (P * T2), 3), "e": round(seg["at"] + (w["e"] - a) / (P * T2), 3), "who": "D", "seg": i, "j": j})
    ins.append((out, seg["at"]))
    print(i, seg["at"], "→", round(seg["at"] + (b - a) / (P * T2), 2), "next", S[i + 1]["at"] if i + 1 < len(S) else "-")
f = "".join(f"[{k + 1}:a]adelay={int(t * 1000)}[d{k}];" for k, (_, t) in enumerate(ins)) + "[0:a]" + "".join(f"[d{k}]" for k in range(len(ins))) + f"amix=inputs={len(ins) + 1}:normalize=0[o]"
cmd = ["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", "48", "-i", "anullsrc=r=44100:cl=mono"]
for p, _ in ins: cmd += ["-i", p]
subprocess.run(cmd + ["-filter_complex", f, "-map", "[o]", "-c:a", "pcm_s16le", "assets/voice/voice.wav"], check=True)
json.dump(words, open("assets/voice/words.json", "w"), ensure_ascii=False, indent=0)
print("Wörter", len(words), "Datei", dur("assets/voice/voice.wav"))
