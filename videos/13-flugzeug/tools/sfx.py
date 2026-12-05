# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "cockpit": ("airliner cockpit ambience, steady jet engine hum, quiet air conditioning", 10.0),
  "boom": ("loud muffled explosion of a jet engine heard from inside an airplane, metallic bang", 2.5),
  "alarm": ("airplane cockpit master warning alarm, repeating urgent beeping", 4.0),
  "rumble": ("violent airplane turbulence shaking, rattling cabin, rumbling", 5.0),
  "spooldown": ("jet engine spooling down and dying, whine fading out", 3.0),
  "wind": ("strong wind rushing past an airplane gliding without engines, eerie whistling", 10.0),
  "radio": ("short radio static burst and click, aviation radio", 1.0),
  "chime": ("airplane cabin seatbelt chime ding", 1.5),
  "screams": ("airplane passengers screaming in panic inside cabin", 4.0),
  "masks": ("oxygen masks dropping from airplane ceiling, plastic clatter", 1.5),
  "lever": ("heavy metal lever being pulled, mechanical clunk, then fire extinguisher hiss", 1.5),
  "splash": ("huge airplane crash landing on water, enormous splash and impact, water spray", 4.0),
  "water": ("calm river water lapping against metal, gentle waves, distant seagulls", 10.0),
  "sirens": ("distant boat horns and rescue sirens on a river", 5.0),
  "heartbeat": ("tense slow heartbeat thump", 4.0),
  "fire": ("roaring fire flames burning on an airplane engine, crackling", 4.0),
  "click": ("pilot pressing a cockpit button switch, click", 0.6),
  "waterin": ("water rushing and gushing into an airplane cockpit through cracks, flooding, bubbling, metal creaking", 6.0),
  "gpws": ("rapid electronic warning beeps in an airplane cockpit, ground proximity alert tones, no voice", 4.0),
  "creak": ("airplane fuselage metal groaning and creaking under stress", 3.0),
  "breath": ("man breathing heavily and nervously, close to microphone", 4.0),
  "drip": ("water dripping in a quiet metal room, single drops", 4.0),
  "crashsand": ("airplane crash landing on a sandy beach, violent metal crunching, scraping and skidding through sand, trees snapping", 4.0),
  "ringing": ("high pitched ear ringing tinnitus after an explosion, muffled", 3.0),
  "glass": ("thick cockpit windshield glass cracking", 1.0),
  "beach": ("calm tropical beach, gentle waves on sand, distant seagulls, light wind", 10.0),
  "beep": ("airplane cockpit rapid altitude warning beeps getting faster, electronic, no voice", 3.0),
  "pant": ("man panting nervously, fast shaky anxious breathing, close microphone, no words", 6.0),
  "gasp": ("man gasping deeply for air after waking up from unconsciousness, then shaky breaths", 3.0),
  "cheer": ("relieved people clapping and cheering outdoors", 3.0),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
