# Untertitel-Schreibweise: „Kohni Gebohni“ (Aussprache) → „Konygebony“ / „Kony“
import json
W = json.load(open("assets/voice/words.json"))
for w in W:
    if w["seg"] == 0 and w["w"].startswith("Kohni"): w["w"] = "Konygebony."
    elif w["seg"] == 0 and w["w"].startswith("Gebohni"): w["w"] = ""
    elif "Kohni" in w["w"]: w["w"] = w["w"].replace("Kohni", "Kony")
json.dump(W, open("assets/voice/words.json", "w"), ensure_ascii=False)
