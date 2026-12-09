# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "apoff": ("airliner autopilot disconnect warning, the classic cavalry charge electronic tone sequence in a cockpit", 2.5),
  "stall": ("aircraft cockpit stall warning: loud cricket chirp tones followed by a synthetic robotic male voice saying stall, stall, repeating", 4.0),
  "buffet": ("violent aircraft buffeting and shaking inside a cockpit, airframe rattling and vibrating, roaring airflow, tense", 10.0),
  "fallwind": ("terrifying deep roaring wind of a falling airplane, low rumble getting louder, howling air", 10.0),
  "crash": ("massive airplane crashing into the ocean, enormous explosion of water and tearing metal, very loud, then sudden total silence", 4.0),
  "pullup": ("aircraft ground proximity warning, synthetic robotic voice saying pull up, pull up, with whoop whoop tones", 3.0),
  "dawn": ("calm open ocean at dawn, gentle waves lapping, soft wind, very peaceful, no birds", 12.0),
  "master": ("airplane cockpit master warning, continuous repetitive urgent electronic chime", 4.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name, flush=True)
