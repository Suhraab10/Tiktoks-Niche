# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "takeoff": ("passenger jet taking off, engines roaring to full thrust, rumbling down the runway and lifting off, heard from outside", 8.0),
  "birdstrike": ("loud bird strike into a jet engine, heavy thuds and a violent bang, engine sputtering and grinding", 2.5),
  "glide": ("eerie silence inside a gliding airplane with no engines, only rushing airflow and wind whistle, tense", 12.0),
  "cabin": ("airplane cabin in emergency, passengers murmuring nervously and gasping, seatbelts clicking, rattling, no clear words", 10.0),
  "impact": ("huge passenger jet slamming onto a river surface, massive water impact crash, metal shudder and spray", 3.5),
  "slides": ("emergency escape slides inflating quickly, loud pneumatic whoosh and hiss", 2.0),
  "rescue": ("river rescue scene, boat engines idling, water splashing, distant sirens and people calling indistinctly, no clear words", 12.0),
  "creak": ("large metal airplane fuselage creaking and groaning on water", 3.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name, flush=True)
