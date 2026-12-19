# Intro mit Original-Song: Stimme + Wortzeiten um INTRO Sekunden nach hinten schieben (einmalig, Marker-Datei)
import json, os, subprocess
INTRO = 6.5
if os.path.exists("assets/voice/.shifted"): print("schon verschoben"); raise SystemExit
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "assets/voice/voice.wav", "-af", f"adelay={int(INTRO*1000)}:all=1", "assets/voice/tmp/v2.wav"], check=True)
os.replace("assets/voice/tmp/v2.wav", "assets/voice/voice.wav")
W = json.load(open("assets/voice/words.json"))
for w in W: w["s"] = round(w["s"] + INTRO, 3); w["e"] = round(w["e"] + INTRO, 3)
json.dump(W, open("assets/voice/words.json", "w"), ensure_ascii=False, indent=0)
open("assets/voice/.shifted", "w").write(str(INTRO)); print("verschoben um", INTRO)
