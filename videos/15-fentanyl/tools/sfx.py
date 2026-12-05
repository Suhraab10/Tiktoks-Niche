# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "bus": ("inside a city bus driving, engine hum, road noise, quiet", 10.0),
  "laugh": ("two teenage boys laughing mockingly, close", 3.0),
  "scratch": ("record scratch stop sound effect", 1.0),
  "whoosh": ("soft cinematic whoosh transition", 1.0),
  "xray": ("sci-fi scanner x-ray scan sound, electronic hum sweep", 2.0),
  "pop": ("short cartoon pop sound", 0.5),
  "thud": ("deep cinematic impact boom, dark", 2.0),
  "heartbeat": ("slow heavy heartbeat thump", 4.0),
  "sparkle": ("magical rising sparkle shimmer, euphoric", 2.0),
  "riser": ("tense dark cinematic riser", 3.0),
  "glitch": ("digital glitch distortion short", 1.0),
  "breath": ("slow heavy labored breathing, man, close microphone, no words", 6.0),
  "shiver": ("man shivering and trembling, teeth chattering, heavy anxious breathing, no words", 4.0),
  "beep": ("hospital patient monitor slow beeping", 4.0),
  "flatline": ("hospital monitor flatline long continuous beep", 3.0),
  "dial": ("smartphone dialing tone and ringing, emergency call", 3.0),
  "spray": ("nasal spray pump spritz", 1.0),
  "trombone": ("sad trombone wah wah wah", 2.5),
  "stamp": ("rubber stamp hitting paper, single", 0.5),
  "kick": ("cartoon kick punch and objects flying away whoosh", 1.0),
  "heartbreak": ("glass heart cracking and breaking, short", 1.0),
  "pad": ("dark ambient drone, somber, low", 10.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
