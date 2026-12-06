# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "roomtone": ("quiet room tone indoors, faint distant city traffic through a window, no voices", 10.0),
  "flies": ("several house flies buzzing around close, annoying, no voices", 10.0),
  "underwater": ("muffled underwater swimming pool ambience with bubbles, no voices", 10.0),
  "shower": ("bathroom shower door sliding glass, small squeak", 1.6),
  "doorclose": ("glass shower door clicking shut", 1.0),
  "recordscratch": ("dj record scratch, music stops abruptly", 1.5),
  "gag": ("cartoon stomach rumble and gurgle, comedic, no human voice", 1.5),
  "scratch": ("fingernails scratching dry skin, fast itchy scratching", 2.5),
  "cheese": ("comedic cartoon stink sound effect, wobbly synth, no voices", 1.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
