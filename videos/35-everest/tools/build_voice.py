# Video 15 (Basis Video 06/12): setzt die Segmente zu assets/voice/voice.wav zusammen (Pausen gekürzt) und schreibt words.json.
# Besonderheiten: "cut_after" (Stimme bricht nach dem Wort ab + Stotter-Glitch), "reuse" (Audio eines anderen Segments).
import json, subprocess, os
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
S = json.load(open("skript.json"))
CAP = 0.15
# „Sped-up“-Stimme (Creator-Standard seit Video 11): Erzähler Tonhöhe ×1,25 + Tempo ×1,04, Figuren etwas weniger
PITCH = {"A": (1.04, 1.0), "H": (1.12, 1.04), "K": (1.06, 1.03), "M": (1.04, 1.03), "G": (1.04, 1.03), "*": (1.12, 1.03)}
PAUSE = 0.6  # Pausen zwischen Sätzen kürzer (Referenz-Tempo)
os.makedirs("assets/voice/tmp", exist_ok=True)
sil = lambda d, out: subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{d:.3f}", out], check=True)
parts, words, t = [], [], 0.0
for i, seg in enumerate(S):
    if seg.get("drop"): continue
    src = seg["from"] if seg.get("engine") == "reuse" else i
    al = json.load(open(f"assets/voice/seg{src:02d}.json")); mp3 = f"assets/voice/seg{src:02d}.mp3"
    ws, cur = [], None
    for c, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if c.isspace() or c == "…":
            if cur: ws.append(cur); cur = None
            continue
        if cur is None: cur = {"w": c, "s": s, "e": e}
        else: cur["w"] += c; cur["e"] = e
    if cur: ws.append(cur)
    m = []  # einzelne Buchstaben (A, M, K) zu einem Wort zusammenfassen
    for w in ws:
        if m and len(w["w"].strip(".,!?")) == 1 and w["w"][0].isupper() and len(m[-1]["w"].strip(".,!?").replace("-", "")) <= 3 and m[-1]["w"][0].isupper() and m[-1]["w"].rstrip(".,!?")[-1:].isupper(): m[-1]["w"] = m[-1]["w"].rstrip(",") + w["w"]; m[-1]["e"] = w["e"]
        else: m.append(dict(w))
    ws = m
    cut = S[src].get("cut_after")
    if S[src].get("keep_words"): ws = ws[:S[src]["keep_words"]]
    if cut: ws = ws[:next(k for k, w in enumerate(ws) if w["w"].strip(".,!?").lower() == cut) + 1]
    keep, a = [], max(0, ws[0]["s"] - S[src].get("lead", 0.03)); shift = a
    for j, w in enumerate(ws):
        words.append({"w": w["w"], "s": round(t + w["s"] - shift, 3), "e": round(t + w["e"] - shift, 3), "who": seg["who"], "seg": i, "j": j})
        if j + 1 < len(ws):
            gap = ws[j + 1]["s"] - w["e"]
            cap = S[src].get("cap", CAP)
            if gap > cap:
                cf, ct = w["e"] + cap / 2, ws[j + 1]["s"] - cap / 2
                keep.append((a, cf)); a = ct; shift += ct - cf
    end = ws[-1]["e"] + (0.0 if cut else S[src].get("tail", 0.1)); end = min(end, dur(mp3))
    keep.append((a, end))
    f = ";".join(f"[0:a]atrim=start={x}:end={b},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono[a{k}]" for k, (x, b) in enumerate(keep))
    n = len(keep)
    if cut:  # Stotter-Glitch: letzte Silbe 3x, immer tiefer und leiser, dann hart weg
        e = ws[-1]["e"]
        for r, (pt, vol) in enumerate([(0.94, 0.9), (0.85, 0.7), (0.72, 0.5)]):
            f += f";[0:a]atrim=start={e - 0.16}:end={e - 0.02},asetpts=PTS-STARTPTS,asetrate=44100*{pt},aresample=44100,aformat=channel_layouts=mono,volume={vol}[a{n}]"; n += 1
    f += ";" + "".join(f"[a{k}]" for k in range(n)) + f"concat=n={n}:v=0:a=1[o]"
    out = f"assets/voice/tmp/p{i:02d}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-filter_complex", f, "-map", "[o]", out], check=True)
    P, T2 = PITCH.get(seg["who"], PITCH["*"])
    out2 = f"assets/voice/tmp/q{i:02d}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-af", f"asetrate=44100*{P},aresample=44100,atempo={T2}", out2], check=True)
    for w in words:
        if w["seg"] == i: w["s"] = round(t + (w["s"] - t) / (P * T2), 3); w["e"] = round(t + (w["e"] - t) / (P * T2), 3)
    parts.append(out2); t += dur(out2)
    g = round(seg.get("pause_after", 0.3) * PAUSE, 3)
    if g > 0:
        s_out = f"assets/voice/tmp/s{i:02d}.wav"; sil(g, s_out); parts.append(s_out); t += dur(s_out)
open("assets/voice/tmp/list.txt", "w").write("".join(f"file '{os.path.basename(p)}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "assets/voice/tmp/list.txt", "-c:a", "pcm_s16le", "assets/voice/voice.wav"], check=True)
json.dump(words, open("assets/voice/words.json", "w"), ensure_ascii=False, indent=0)
print("Summe", round(t, 3), "Datei", dur("assets/voice/voice.wav"), "Wörter", len(words))
