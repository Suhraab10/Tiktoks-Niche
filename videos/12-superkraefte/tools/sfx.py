# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "sparkle": ("magical shimmering sparkle twinkle, cartoon invisibility effect", 1.5),
  "pop": ("soft cartoon bubble pop", 0.6),
  "zip": ("very fast cartoon whoosh zip of someone running past at super speed", 1.0),
  "skid": ("cartoon sneaker skid screech on pavement", 1.2),
  "crash": ("supermarket shelf crashing, cans and boxes clattering and tumbling", 2.5),
  "clock": ("old alarm clock bell ringing", 2.0),
  "gasp": ("crowd of people gasping in surprise then murmuring", 2.5),
  "bonk": ("cartoon bonk of a person hitting a metal lamp post, comedic clang", 1.0),
  "laser": ("short sci-fi laser zap sizzle", 1.0),
  "hall": ("school hallway ambience, students chatter, lockers in distance", 10.0),
  "park": ("evening park ambience, birds and distant crickets, calm", 10.0),
  "shutter": ("several smartphone camera shutter clicks", 1.5),
  "tiptoe": ("cartoon sneaky tiptoe footsteps", 2.0),
  "clink": ("plastic toothbrush dropping into a ceramic sink", 0.8),
  "paper": ("rapid paper rustling and pages flipping very fast", 1.5),
  "pistol": ("starting pistol shot at a running track, distant", 1.0),
  "puff": ("cartoon dust puff poof", 0.8),
  "boo": ("playful cartoon spooky boo whoosh", 1.0),
  "brain": ("many overlapping whispering voices, unintelligible murmur, eerie", 3.0),
  "street": ("pedestrian zone ambience, footsteps and people chatting, daytime", 10.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
