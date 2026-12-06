# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "wind": ("cold winter wind howling softly between buildings, light snowfall ambience, no voices", 10.0),
  "throw": ("fast arm throw whoosh, short", 0.6),
  "splat": ("snowball hitting and splatting, soft crunchy snow impact", 0.8),
  "crunch": ("footsteps walking in fresh deep snow, crunching", 4.0),
  "runsnow": ("fast running footsteps crunching in snow", 4.0),
  "rumble": ("deep rumbling avalanche roar approaching, massive snow slide thunder", 6.0),
  "slide": ("fast sliding down a snowy slope on a wooden board, swoosh and scraping snow", 4.0),
  "door": ("wooden front door pushed hard against packed snow, creak and dull thud, stuck", 1.6),
  "window": ("old wooden window swinging open with a creak", 1.0),
  "chute": ("cloth parachute snapping open in the wind", 0.8),
  "crate": ("heavy wooden crate thudding into deep snow", 0.8),
  "lapse": ("fast time-lapse whoosh with rising icy wind", 3.0),
  "fire": ("crackling fire burning in a metal barrel, no voices", 5.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
