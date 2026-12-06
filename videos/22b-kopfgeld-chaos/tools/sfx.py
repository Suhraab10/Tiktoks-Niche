# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "stampede": ("large crowd stampede, many fast running footsteps on stone pavement, shuffling, no voices, no screaming", 5.0),
  "punch": ("hard punch impact to the face, cinematic fight hit, bone crunch thud", 1.0),
  "fall": ("heavy body falling hard onto the ground, thud", 1.0),
  "hood": ("person vaulting over a car hood, metal thump and slide", 1.2),
  "siren": ("police sirens wailing in a city street, several cars, no voices", 10.0),
  "radio": ("police radio static burst and click", 0.8),
  "ladder": ("fast climbing up a metal fire escape ladder, rhythmic metallic clangs", 3.0),
  "heli": ("police helicopter hovering close overhead, loud thumping rotor blades", 10.0),
  "slowmo": ("deep cinematic slow motion whoosh with heavy reverb", 2.0),
  "land": ("person landing hard on a gravel rooftop and rolling, thud and scrape", 1.2),
  "horn": ("commuter train horn blaring close", 2.0),
  "trainroll": ("riding on the roof of a fast train, rattling wheels on tracks and strong wind, no voices", 10.0),
  "swing": ("fast fist swing whoosh passing close by", 0.7),
  "heart": ("fast pounding heartbeat, tense", 5.0),
  "door2": ("metal rooftop door slammed open, loud bang", 1.0),
  "whoosh": ("short fast camera whoosh transition", 0.6),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
