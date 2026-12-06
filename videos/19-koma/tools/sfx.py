# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "party": ("instrumental deep house beat muffled from a rooftop party at night, bass thumping, no vocals, no voices, no singing", 12.0),
  "heartbeat": ("slow heavy heartbeat, distorted, eerie, no voices", 10.0),
  "mri": ("MRI scanner loud rhythmic knocking and buzzing, mechanical, no voices", 10.0),
  "crowd": ("tennis stadium ambience, soft applause and murmur from far away, no clear words", 10.0),
  "impact": ("dull hard thud of a head hitting a stone pool edge, heavy body impact", 2.0),
  "ring": ("high pitched ear ringing tinnitus after a hit, fading", 4.0),
  "buzz": ("smartphone vibrating on a wooden table, two short buzzes", 1.0),
  "beep": ("hospital heart monitor beeping steadily, quiet room", 4.0),
  "racket": ("tennis racket hitting a ball, crisp pop", 0.6),
  "chime": ("soft positive notification chime, discovery", 1.5),
  "whoosh": ("soft cinematic whoosh transition", 1.0),
  "splash": ("small water splash", 2.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
