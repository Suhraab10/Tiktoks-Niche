# ElevenLabs sound-generation → assets/sfx/<name>.mp3 (nur fehlende Dateien)
import json, os, urllib.request
SFX = {
  "wind": ("cold winter wind over a frozen lake, soft gusts, quiet, no voices", 10.0),
  "steps": ("slow footsteps crunching on snowy lake ice, no voices", 4.0),
  "crack": ("thin lake ice cracking and creaking underfoot, sharp crackle, no voices", 2.5),
  "groan": ("deep eerie groaning and pinging of a frozen lake ice sheet, no voices", 3.0),
  "icebreak": ("ice sheet shattering and collapsing into water with a big heavy splash, no voices", 2.5),
  "splashing": ("water splashing and churning in an ice hole, thrashing in cold water, no voices", 10.0),
  "chunk": ("chunk of ice snapping off and plopping into water, no voices", 1.5),
  "slide": ("body sliding across ice, scraping, no voices", 2.0),
  "branch": ("dry wooden branch dragged on snow, no voices", 1.5),
}
for name, (txt, d) in SFX.items():
    out = f"assets/sfx/{name}.mp3"
    if os.path.exists(out): continue
    body = {"text": txt, "duration_seconds": d, "prompt_influence": 0.5}
    if d >= 10: body["loop"] = True
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(req).read()); print(name)
