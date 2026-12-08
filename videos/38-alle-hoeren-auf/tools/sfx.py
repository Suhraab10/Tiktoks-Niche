# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "walla": ("huge crowd of people on a busy city square talking at the same time, indistinct walla murmur, footsteps, no clear words, no music", 15.0),
  "terminal": ("busy airport terminal hall ambience, large crowd murmur with echo, rolling suitcases, indistinct chatter, no announcements, no clear words", 12.0),
  "harbor": ("industrial harbor ambience, water lapping, distant seagulls, metal clanks, ship horn far away, wind", 12.0),
  "quiet": ("completely empty city in daytime, eerie silence, only birds chirping and soft wind, no cars, no people", 12.0),
  "night": ("quiet city at night, crickets, soft wind, very calm, distant faint hum", 12.0),
  "flap": ("split-flap departure board flipping letters, rapid mechanical clattering", 2.5),
  "crane": ("huge harbor crane motor winding down and stopping with a heavy metallic clunk, cable creak", 3.0),
  "bags": ("full garbage bags thrown onto a pile, plastic rustling and soft thuds", 2.0),
  "atm": ("cash machine error beeps, card ejected, three short electronic beeps", 2.0),
  "bell": ("huge church tower bell striking once, deep bong with long reverb tail", 5.0),
  "surge": ("massive electrical power surge, city lights switching on one after another, deep rising hum and clicks", 4.0),
  "punch": ("old mechanical time clock punching a card, loud ka-chunk", 1.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name, flush=True)
