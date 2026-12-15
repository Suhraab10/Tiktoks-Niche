# Piep über zensierte Wörter (skript.json: "bleep": [Wortindex im Segment]) → assets/voice/voice.wav
import json, subprocess, shutil
S = json.load(open("skript.json")); W = json.load(open("assets/voice/words.json"))
iv = [(w["s"] - 0.02, w["e"] + 0.03) for w in W if w["j"] in S[w["seg"]].get("bleep", [])]
src = "assets/voice/tmp/voice_nobleep.wav"; shutil.copy("assets/voice/voice.wav", src)
mute = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in iv)
f = f"[0:a]volume=enable='{mute}':volume=0[v];sine=f=1000:r=44100,volume=0.12,volume=enable='not({mute})':volume=0[s];[v][s]amix=inputs=2:duration=first:normalize=0[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", f, "-map", "[o]", "-c:a", "pcm_s16le", "assets/voice/voice.wav"], check=True)
print("Piep", iv)
