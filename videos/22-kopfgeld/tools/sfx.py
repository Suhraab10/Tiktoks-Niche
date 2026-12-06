# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "city": ("city street traffic ambience at dusk, cars passing, distant horns, no people, no voices", 10.0),
  "alarm": ("loud emergency alert tone from many phones at once, electronic alarm beeps, no voices", 2.5),
  "glitch": ("digital screen glitch switching, electronic static burst", 1.0),
  "run": ("fast running footsteps on pavement, panting-free, no voices", 3.0),
  "doors": ("subway train door warning beeps and doors sliding shut with a thud, no voices", 2.5),
  "train": ("subway train departing and accelerating, rumble and screech, no voices", 6.0),
  "traffic": ("highway traffic passing fast, cars and trucks whooshing by, no voices", 10.0),
  "truck": ("big truck roaring past under a bridge", 3.0),
  "rain": ("heavy rain falling on a city street at night, no voices", 10.0),
  "ring": ("old payphone ringing, mechanical bell ring", 3.0),
  "pickup": ("telephone receiver picked up, plastic click", 1.0),
  "forest": ("night forest ambience, crickets and soft wind in pine trees, no voices", 10.0),
  "drone": ("quadcopter drone buzzing overhead, hovering", 10.0),
  "foil": ("emergency foil blanket rustling and crinkling", 2.0),
  "door": ("metal garage roller door bursting open violently, loud rattle", 2.0),
  "buzz": ("many smartphones vibrating at the same time on a hard surface", 2.5),
  "tick": ("loud dramatic clock ticking, tense countdown", 8.0),
  "boom": ("deep cinematic boom impact hit, trailer style", 2.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
