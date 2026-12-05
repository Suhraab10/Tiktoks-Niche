# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "horn": ("high speed train horn blast, loud, close", 2.5),
  "pass": ("high speed train approaching fast and roaring past very close, rumble and wind", 4.0),
  "clack": ("train wheels clacking rhythmically over rail joints, fast, close", 6.0),
  "whoosh": ("deep cinematic whoosh transition", 1.2),
  "rewind": ("vhs tape rewind sound, fast squeaky reverse, glitch", 1.2),
  "slowmo": ("cinematic slow motion effect, deep low pitched rumble and bass drop", 3.0),
  "bass": ("deep cinematic bass hit impact, boom", 2.0),
  "stone": ("small rock hit by steel, sharp crack and ping, rock ricochet", 1.0),
  "plastic": ("plastic game console smashed and crushed, electronics crunching, cracking plastic and small parts scattering", 2.0),
  "spark": ("short electric spark zap and crackle", 1.0),
  "carcrash": ("violent car crash, crunching metal, glass shattering, car being thrown", 3.0),
  "glass": ("glass windows shattering and tinkling", 1.5),
  "brake": ("train emergency braking, loud long steel screeching on rails", 4.0),
  "jetcrash": ("massive explosion and enormous metal crash, airplane torn apart, huge deep boom", 5.0),
  "debris": ("metal debris and rubble raining down on the ground, clattering pieces", 4.0),
  "fire": ("large fire burning outdoors, crackling flames, distant", 10.0),
  "wind": ("open countryside wind ambience, light breeze, birds far away", 10.0),
  "riser": ("tense cinematic riser, building suspense", 3.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
