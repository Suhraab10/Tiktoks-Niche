# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "ocean": ("calm open ocean ambience on a cruise ship deck, gentle wind and water, distant seagulls, no voices", 12.0),
  "gull": ("single seagull squawk close up", 1.2),
  "chime": ("cruise ship public address ding dong chime before announcement", 2.0),
  "splash": ("person cannonball jump splash into a swimming pool", 2.0),
  "quake": ("deep underwater earthquake rumble, ominous low boom", 4.0),
  "plane": ("jet airplane flying overhead high altitude, passing by", 5.0),
  "roar": ("enormous ocean wave roaring, approaching, rising intensity, deep rumble", 10.0),
  "horn": ("huge cruise ship horn blast, long deep", 3.0),
  "creak": ("metal ship hull creaking and groaning under stress", 3.0),
  "impact": ("gigantic wave crashing impact, massive water explosion", 3.0),
  "underwater": ("muffled underwater ambience with bubbles, deep and dark", 10.0),
  "crack": ("glass cracking sharply", 1.5),
  "whoosh": ("soft cinematic whoosh transition", 1.0),
  "steps": ("running footsteps on a wooden deck, no voices", 3.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
