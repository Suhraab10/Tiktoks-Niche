# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "clap": ("one single huge loud hand clap of a massive crowd perfectly in sync, sharp crack with short echo off buildings, no voices", 1.5),
  "applause": ("large outdoor crowd applauding and clapping hands continuously on a city square, only clapping, no cheering, no voices, no whistles", 10.0),
  "rollclap": ("distant rolling rumble of clapping from all over a city arriving with delay, sounds like far away thunder rolling, no voices", 5.0),
  "flutter": ("hundreds of pigeons suddenly taking off at once, loud wing flapping and fluttering, flock flying away", 3.0),
  "slowclap": ("one single person clapping slowly and awkwardly alone in total silence, slow lonely hand claps", 4.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
