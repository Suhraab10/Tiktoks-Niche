# ElevenLabs v3 (Emotions-Tags) für alle Segmente → assets/voice/segNN.mp3 + segNN.json (Tags aus dem Alignment entfernt, Tempo angepasst)
# Aufruf: python3 tools/tts.py [segment-nummern…]
# Segmente mit "engine": "voicestudio" gehen an den lokalen VoiceStudio-Server (Port 3900, "voice" = dortige Stimmen-ID,
# z. B. die geklonte Creator-Stimme). Audio-Tags werden dafür entfernt; Tempo so, dass nach build_voice netto ×VS_NETTO rauskommt.
import json, sys, base64, re, subprocess, urllib.request
S = json.load(open("skript.json"))
TEMPO = {"N": 1.22, "W": 1.12, "B": 1.12, "M": 1.12, "O": 1.08}  # Erzähler schneller (v3 kennt keinen speed-Parameter)
VS_NETTO = 1.0  # Creator: natürliches Tempo, kein Pitch/Tempo mehr in build_voice
only = [int(x) for x in sys.argv[1:]]
for i, s in enumerate(S):
    if s.get("drop") or s.get("engine") == "file" or (only and i not in only): continue
    vs = s.get("engine") == "voicestudio"
    if vs:
        body = {"text": re.sub(r"\[[^\]]*\]\s*", "", s["tts"]), "language_code": "de"}
        if "seed" in s: body["seed"] = s["seed"]
        url = f"http://127.0.0.1:3900/elevenlabs/v1/text-to-speech/{s['voice']}/with-timestamps"
    else:
        body = {"text": s["tts"], "model_id": "eleven_v3", "language_code": "de", "voice_settings": {"stability": s.get("stability", 0.5)}}
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{s['voice']}/with-timestamps"
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(req)); a = d["alignment"]
    raw = f"assets/voice/tmp/raw{i:02d}.mp3"; open(raw, "wb").write(base64.b64decode(d["audio_base64"]))
    chars, st, en = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    txt = "".join(chars); keep = [True] * len(chars)
    for m in re.finditer(r"\[[^\]]*\]\s*", txt):
        for j in range(m.start(), m.end()): keep[j] = False
    tp = s.get("tempo", VS_NETTO) if vs else TEMPO.get(s["who"], 1.12)  # "tempo"/"af": Emotion pro Satz (VoiceStudio kennt keine Tags)  # 1.334 = TEMPO2 in build_voice.py
    al = {"characters": [c for c, k in zip(chars, keep) if k], "character_start_times_seconds": [x / tp for x, k in zip(st, keep) if k], "character_end_times_seconds": [x / tp for x, k in zip(en, keep) if k]}
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"atempo={tp}" + ("," + s["af"] if s.get("af") else ""), f"assets/voice/seg{i:02d}.mp3"], check=True)
    json.dump(al, open(f"assets/voice/seg{i:02d}.json", "w"), ensure_ascii=False)
    print(i, s["who"], "".join(al["characters"])[:60])
