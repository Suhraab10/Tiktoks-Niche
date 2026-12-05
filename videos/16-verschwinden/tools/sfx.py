# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "alert": ("emergency alert tone on smartphones, loud harsh repeating government warning beep", 3.0),
  "buzz": ("many smartphones vibrating at the same time on tables", 2.5),
  "panic": ("crowd of people panicking and screaming in a city street, running", 5.0),
  "siren": ("distant city sirens wailing", 5.0),
  "door": ("bedroom door slammed shut, then lock click", 1.2),
  "curtain": ("curtains pulled shut quickly, rings sliding on rod", 1.0),
  "tick": ("loud clock ticking, tense", 3.0),
  "vanish": ("magical whoosh vanish sound, shimmering dissolve, then silence", 2.0),
  "wind": ("empty city, eerie quiet wind, no people", 10.0),
  "powerdown": ("electricity power down, hum fading, lights switching off clicks", 3.0),
  "water": ("water rushing and flooding into a tunnel, echoing", 4.0),
  "bark": ("dog barking and running, chasing", 2.0),
  "growl": ("big dog growling low, stomach growl", 2.0),
  "whimper": ("tiny dog whimpering nervously", 1.5),
  "nature": ("birds singing in a quiet green forest, insects", 10.0),
  "boar": ("wild boars grunting and trotting", 3.0),
  "creak": ("huge rusty steel bridge creaking and groaning", 3.0),
  "collapse": ("huge steel bridge collapsing into a river, massive splash", 3.0),
  "tower": ("skyscraper collapsing, deep rumble, crumbling concrete", 4.0),
  "desert": ("desert wind blowing sand, empty", 5.0),
  "ufo": ("sci-fi flying saucer hovering hum, wobbly", 4.0),
  "huh": ("cartoon alien confused gasp, high pitched", 1.0),
  "whoosh": ("soft cinematic whoosh transition", 1.0),
  "pop": ("short cartoon pop sound", 0.5),
  "rain": ("heavy steady rain falling on an abandoned city street, dripping, gloomy, no thunder", 12.0),
  "thunder": ("loud close thunder crack followed by deep rolling rumble", 4.0),
  "tap": ("finger tapping and scrolling on a smartphone screen, soft clicks", 1.5),
  "thud": ("deep cinematic impact boom", 2.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
