# Video 33: „Hitler“ im ersten Satz nach dem „H“ stummschalten und mit Piepton überdecken (nach build_voice.py ausführen)
import json, subprocess, shutil
W = json.load(open("assets/voice/words.json")); w = [x for x in W if x["seg"] == 0 and x["w"].startswith("Hitler")][0]
a, b = w["s"] + 0.09, w["e"] + 0.04
shutil.copy("assets/voice/voice.wav", "assets/voice/tmp/voice_uncensored.wav")
f = f"[0:a]volume=enable='between(t,{a:.3f},{b:.3f})':volume=0[v];sine=f=1000:sample_rate=44100:d={b - a:.3f},volume=0.12,adelay={int(a * 1000)}|{int(a * 1000)},apad[bp];[v][bp]amix=inputs=2:normalize=0:duration=first[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "assets/voice/tmp/voice_uncensored.wav", "-filter_complex", f, "-map", "[o]", "-ac", "1", "assets/voice/voice.wav"], check=True)
print("Piep", round(a, 2), "–", round(b, 2))
