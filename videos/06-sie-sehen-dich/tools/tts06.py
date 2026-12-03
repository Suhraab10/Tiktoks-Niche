# Stimmen für Video 06: ElevenLabs v3 (Flüstern, Erzähler) + Piper (lokal, Stadtbewohner mit Creepy-Effekt).
# Schreibt assets/voice/segNN.mp3 + segNN.json (Zeichen-Zeitstempel wie bei ElevenLabs).
# Aufruf: python3 tools/tts06.py [segment-nummern…]
import json, sys, base64, re, subprocess, urllib.request, difflib, os
import numpy as np
S = json.load(open("skript.json"))
PIPER = "../../tools-shared/piper/de_DE-thorsten-high.onnx"
TEMPO = {"N": 1.36, "L": 1.04, "K": 1.12, "B": 1.12, "O": 1.12, "P": 1.15, "V": 1.12}
only = [int(x) for x in sys.argv[1:]]
os.makedirs("assets/voice/tmp", exist_ok=True)
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
_wm = None
def whisper_words(path):
    global _wm
    from faster_whisper import WhisperModel
    _wm = _wm or WhisperModel("small", compute_type="int8")
    a = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"]), np.int16).astype(np.float32) / 32768
    segs, _ = _wm.transcribe(a, language="de", word_timestamps=True)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
norm = lambda w: re.sub(r"[^a-zäöüß0-9]", "", w.lower())
def chars_from_words(text, ww, total):
    toks = text.split(); a = [norm(t) for t in toks]; b = [norm(w[0]) for w in ww]
    tim = [None] * len(toks)
    for blk in difflib.SequenceMatcher(None, a, b).get_matching_blocks():
        for k in range(blk.size): tim[blk.a + k] = (ww[blk.b + k][1], ww[blk.b + k][2])
    # Lücken linear füllen
    for i in range(len(toks)):
        if tim[i] is None:
            p = next((tim[j][1] for j in range(i - 1, -1, -1) if tim[j]), 0.0)
            n = next(((tim[j][0], j) for j in range(i + 1, len(toks)) if tim[j]), (total, len(toks)))
            k = n[1] - i + 1; step = (n[0] - p) / k; tim[i] = (p + step * 0.1, p + step * 0.9)
    ch, st, en = [], [], []
    for i, (t, (s, e)) in enumerate(zip(toks, tim)):
        if i: ch.append(" "); st.append(s); en.append(s)
        for c in t: ch.append(c); st.append(s); en.append(e)
    return {"characters": ch, "character_start_times_seconds": st, "character_end_times_seconds": en}

for i, s in enumerate(S):
    if s["engine"] in ("reuse", "keep") or (only and i not in only): continue
    out = f"assets/voice/seg{i:02d}.mp3"
    if s["engine"] == "el":
        body = {"text": s["tts"], "model_id": "eleven_v3", "language_code": "de", "voice_settings": {"stability": 0.5}}
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{s['voice']}/with-timestamps", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
        d = json.load(urllib.request.urlopen(req)); a = d["alignment"]
        raw = f"assets/voice/tmp/raw{i:02d}.mp3"; open(raw, "wb").write(base64.b64decode(d["audio_base64"]))
        chars, st, en = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
        txt = "".join(chars); keep = [True] * len(chars)
        for m in re.finditer(r"\[[^\]]*\]\s*", txt):
            for j in range(m.start(), m.end()): keep[j] = False
        tp = TEMPO.get(s["who"], 1.1)
        al = {"characters": [c for c, k in zip(chars, keep) if k], "character_start_times_seconds": [x / tp for x, k in zip(st, keep) if k], "character_end_times_seconds": [x / tp for x, k in zip(en, keep) if k]}
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"atempo={tp}", out], check=True)
    else:
        raw = f"assets/voice/tmp/raw{i:02d}.wav"
        subprocess.run(["piper", "-m", PIPER, "--length_scale", str(s.get("len", 1.0)), "--sentence_silence", "0.25", "-f", raw], input=s["text"].encode(), check=True, capture_output=True)
        p = s.get("pitch", 1.0)
        fx = f"rubberband=pitch={p}:formant=preserved,highpass=f=90,aecho=0.8:0.55:45|95:0.22|0.12,volume=1.6"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", fx, "-ar", "44100", out], check=True)
        al = chars_from_words(s["text"], whisper_words(out), dur(out))
    json.dump(al, open(f"assets/voice/seg{i:02d}.json", "w"), ensure_ascii=False)
    print(i, s["who"], s["engine"], "".join(al["characters"])[:70])
