# Setzt die ElevenLabs-Segmente zu assets/voice/voice.wav zusammen (Pausen gekürzt) und schreibt words.json
import json, subprocess, os
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
S = json.load(open("skript.json"))
CAP = 0.2
JP = 0.35  # Pause an Schnittstellen innerhalb eines Satzes
GAP_AFTER = {0: 0.25, 3: 0.2, 4: 0.35, 5: 0.25, 6: 0.15, 7: 0.4, 8: 0.25, 9: 0.3, 10: 0.2, 11: 0.45}
os.makedirs("assets/voice/tmp", exist_ok=True)
parts, words, t = [], [], 0.0
SIL = {"Chat … bin ich cooked?": 1.7, "Bruder, wo sind die Claviculars? Wo sind die Mogger? Wo ist mein Pre-Workout?": 3.8}
ORD = sorted([i for i, x in enumerate(S) if not x.get("drop")], key=lambda i: S[i].get("order", i))
for i in ORD:
    seg = S[i]  # Szene rausgeschnitten
    if seg.get("silent"):
        d = SIL.get(seg["text"], 1.0); toks = seg["text"].split(); out = f"assets/voice/tmp/p{i:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(d), out], check=True)
        for k, w in enumerate(toks): words.append({"w": w, "s": round(t + 0.05 + k * (d - 0.1) / len(toks), 3), "e": round(t + 0.05 + (k + 1) * (d - 0.1) / len(toks), 3), "who": seg["who"], "silent": True})
        parts.append(out); t += dur(out)
        g = GAP_AFTER.get(i, 0.12); sil = f"assets/voice/tmp/s{i:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(g), sil], check=True); parts.append(sil); t += dur(sil)
        continue
    al = json.load(open(f"assets/voice/seg{i:02d}.json"))
    ws, cur = [], None
    for c, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if c.isspace():
            if cur: ws.append(cur); cur = None
            continue
        if cur is None: cur = {"w": c, "s": s, "e": e}
        else: cur["w"] += c; cur["e"] = e
    if cur: ws.append(cur)
    for j, w in enumerate(ws): w["j"] = j
    if seg.get("keep"): ws = [w for w in ws if any(a <= w["j"] < b for a, b in seg["keep"])]
    keep, a = [], max(0, ws[0]["s"] - 0.02); shift = a
    for j, w in enumerate(ws):
        words.append({"w": w["w"], "s": round(t + w["s"] - shift, 3), "e": round(t + w["e"] - shift, 3), "who": seg["who"], "seg": i, "j": w["j"]})
        if j + 1 < len(ws):
            gap = ws[j + 1]["s"] - w["e"]
            jump = ws[j + 1]["j"] != w["j"] + 1
            if gap > CAP or jump:
                cf, ct = (w["e"] + 0.05, ws[j + 1]["s"] - 0.03) if jump else (w["e"] + CAP / 2, ws[j + 1]["s"] - CAP / 2)
                keep.append((a, cf)); a = ct; shift += ct - cf
                if jump: keep.append(("sil", JP)); shift -= JP
    keep.append((a, min(ws[-1]["e"] + 0.08, dur(f"assets/voice/seg{i:02d}.mp3"))))
    f = ";".join((f"aevalsrc=0:d={b}:s=44100,aformat=channel_layouts=mono[a{k}]" if x == "sil" else f"[0:a]atrim=start={x}:end={b},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono[a{k}]") for k, (x, b) in enumerate(keep)) + ";" + "".join(f"[a{k}]" for k in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1,aresample=44100,aformat=channel_layouts=mono[o]"
    out = f"assets/voice/tmp/p{i:02d}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"assets/voice/seg{i:02d}.mp3", "-filter_complex", f, "-map", "[o]", out], check=True)
    parts.append(out); t += dur(out)
    if i != ORD[-1]:
        g = seg.get("pause_after", GAP_AFTER.get(i, 0.12)); sil = f"assets/voice/tmp/s{i:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(g), sil], check=True)
        parts.append(sil); t += dur(sil)
open("assets/voice/tmp/list.txt", "w").write("".join(f"file '{os.path.basename(p)}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "assets/voice/tmp/list.txt", "-c:a", "pcm_s16le", "assets/voice/voice.wav"], check=True)
json.dump(words, open("assets/voice/words.json", "w"), ensure_ascii=False, indent=0)
print("Summe", round(t, 3), "Datei", dur("assets/voice/voice.wav"), "Wörter", len(words))
