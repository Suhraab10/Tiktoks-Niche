# Fließende Stimme (gegen „abgehakt“): das ganze Skript in EINEM VoiceStudio-Aufruf statt Satz für Satz,
# echte Wortzeiten per Whisper, lange Pausen gekürzt, leicht schneller. Schreibt assets/voice/voice.wav + words.json
# (gleiches Format wie build_voice.py: w, s, e, who, seg, j).
# Aufruf im Videoordner:  python3 ../../tools/vs_full.py tts   (einmal, ~10 min)  ·  python3 ../../tools/vs_full.py  (Schnitt + Zeiten)
import json, re, subprocess, sys, os, difflib, urllib.request
import numpy as np
S = json.load(open("skript.json"))
VOICE = os.environ.get("VS_VOICE", "cab3806c")  # „Junge-Standard“ (VoiceStudio male teenager; Referenz aus dem alten 58-Audio) – Wahl des Creators
FULL, MAXGAP, FADE = "assets/voice/full.mp3", 0.28, 0.012
TEMPO = float(open("tools/voice_tempo.txt").read()) if os.path.exists("tools/voice_tempo.txt") else 1.0  # kein atempo: Tempo kommt nativ aus VoiceStudio (speed), sonst klingt es robotisch
segs = [(i, s) for i, s in enumerate(S) if not s.get("drop")]
clean = lambda t: re.sub(r"\[[^\]]*\]\s*", "", t).strip()
os.makedirs("assets/voice/tmp", exist_ok=True)

if sys.argv[1:] == ["tts"]:
    form = {"text": " ".join(clean(s["tts"]) for _, s in segs), "language": "German", "profile_id": VOICE,
            "speed": os.environ.get("VS_SPEED", "1.1"), "num_step": "32", "seed": "7"}
    bnd = "----vsfull"; data = "".join(f'--{bnd}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n' for k, v in form.items()) + f"--{bnd}--\r\n"
    req = urllib.request.Request("http://127.0.0.1:3900/generate", data=data.encode(), headers={"Content-Type": f"multipart/form-data; boundary={bnd}"})
    open("assets/voice/tmp/full.wav", "wb").write(urllib.request.urlopen(req, timeout=3600).read())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "assets/voice/tmp/full.wav", "-b:a", "192k", FULL], check=True)
    print("tts ok", FULL); sys.exit()

SR = 16000
pcm = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", FULL, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]), np.int16).astype(np.float32) / 32768
from faster_whisper import WhisperModel
res, _ = WhisperModel("small", compute_type="int8").transcribe(pcm, language="de", word_timestamps=True)
hw = [(w.word.strip(), w.start, w.end) for r in res for w in r.words]
norm = lambda t: re.sub(r"[^a-zäöüß0-9]", "", t.lower())
sw = [(w, i, j, s["who"]) for i, s in segs for j, w in enumerate(s["text"].split())]
# Skriptwörter ↔ erkannte Wörter; nicht erkannte (Zahlen anders geschrieben …) linear zwischen den Nachbarn
st, en = [None] * len(sw), [None] * len(sw)
for a, b, n in difflib.SequenceMatcher(None, [norm(x[0]) for x in sw], [norm(x[0]) for x in hw], autojunk=False).get_matching_blocks():
    for k in range(n): st[a + k], en[a + k] = hw[b + k][1], hw[b + k][2]
known = [k for k in range(len(sw)) if st[k] is not None]
assert len(known) > 0.6 * len(sw), f"Whisper passt nur zu {len(known)}/{len(sw)} Wörtern – Audio prüfen"
dur = len(pcm) / SR
for k in range(len(sw)):
    if st[k] is None:
        p = max([q for q in known if q < k], default=None); n_ = min([q for q in known if q > k], default=None)
        t0 = en[p] if p is not None else 0.0; t1 = st[n_] if n_ is not None else dur
        lo = p if p is not None else -1; hi = n_ if n_ is not None else len(sw)
        f0, f1 = (k - lo) / (hi - lo), (k + 1 - lo) / (hi - lo)
        st[k], en[k] = t0 + (t1 - t0) * f0, t0 + (t1 - t0) * f1
# lange Pausen auf MAXGAP kürzen (Schnitt mitten in der Stille, mit kurzem Fade gegen Klicks)
keep, a, shift, words = [], max(0, st[0] - 0.05), max(0, st[0] - 0.05), []
for k, (w, i, j, who) in enumerate(sw):
    words.append({"w": w, "s": st[k] - shift, "e": en[k] - shift, "who": who, "seg": i, "j": j})
    if k + 1 < len(sw) and st[k + 1] - en[k] > MAXGAP:
        cf, ct = en[k] + MAXGAP / 2, st[k + 1] - MAXGAP / 2
        keep.append((a, cf)); shift += ct - cf; a = ct
keep.append((a, min(dur, en[-1] + 0.25)))
f = ";".join(f"[0:a]atrim=start={x:.3f}:end={y:.3f},asetpts=PTS-STARTPTS,afade=t=in:d={FADE},afade=t=out:st={max(0, y - x - FADE):.3f}:d={FADE}[a{n}]" for n, (x, y) in enumerate(keep))
f += ";" + "".join(f"[a{n}]" for n in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1,aresample=44100,aformat=channel_layouts=mono,atempo={TEMPO}[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", FULL, "-filter_complex", f, "-map", "[o]", "-c:a", "pcm_s16le", "assets/voice/voice.wav"], check=True)
for w in words: w["s"], w["e"] = round(w["s"] / TEMPO, 3), round(w["e"] / TEMPO, 3)
json.dump(words, open("assets/voice/words.json", "w"), ensure_ascii=False, indent=0)
print("Wörter", len(words), "erkannt", len(known), "Länge", round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "assets/voice/voice.wav"])), 2))
