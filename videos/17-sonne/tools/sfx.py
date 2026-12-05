# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "beach": ("calm beach ambience, gentle ocean waves on sand, distant seagulls, no voices, no people talking", 12.0),
  "gull": ("single seagull squawk close up", 1.2),
  "ring": ("modern smartphone ringtone, short melodic ring, twice", 2.0),
  "hangup": ("phone call end beep tone", 0.6),
  "tick": ("loud clock ticking, three ticks", 3.0),
  "rumble": ("deep ominous low rumble slowly rising in intensity", 5.0),
  "fire": ("crackling roaring fire, flames burning, no voices", 10.0),
  "ignite": ("fire ignition whoosh, flames bursting", 1.5),
  "steam": ("loud hissing steam, boiling water bubbling", 4.0),
  "fireball": ("enormous cosmic explosion roar, deep rumbling fireball, cinematic", 5.0),
  "quake": ("ground shaking earthquake rumble, debris rattling", 3.0),
  "blast": ("massive shockwave impact, huge explosion blast with roaring wind and flying debris", 4.0),
  "storm": ("violent howling sandstorm wind, debris, no voices", 10.0),
  "whoosh": ("soft cinematic whoosh transition", 1.0),
  "glare": ("bright shimmering high pitched swell, cinematic", 2.5),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
