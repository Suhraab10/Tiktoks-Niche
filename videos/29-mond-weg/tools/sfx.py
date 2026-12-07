# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "traffic": ("busy city square morning ambience, cars driving past, distant tram bell, pigeons, no voices, no talking", 10.0),
  "creak": ("heavy metal car body groaning and creaking as it lifts off the ground, low metallic stress", 2.5),
  "caralarm": ("several car alarms going off at once in the distance, honking and wailing, no voices", 5.0),
  "blob": ("large wobbling floating water blob, deep gloopy liquid bubble sound, underwater wobble", 3.0),
  "splash": ("massive amount of water crashing down into a river, huge splash and spray", 3.0),
  "crash": ("cars falling from the sky and crashing onto asphalt, heavy metal crunch and shattering glass, several impacts", 3.0),
  "beep": ("single short sharp electronic warning beep from a smartphone", 0.5),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
