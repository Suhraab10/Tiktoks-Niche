# Analysis of the 4 reference videos (as of 2026-12-01)

All four: 576×1024 (9:16), 30 fps, English narration, one-word captions.
Scene changes were measured with an ffmpeg scene threshold of 0.3, which does not count pure camera movement.

| | V1 "Footprints" ✅ | V2 "Shadow" ✅ | V3 "Name = $1" ✅ | V4 "I'm fine = rain" ❌ |
|---|---|---|---|---|
| Views | millions | millions | millions | < 1,000 |
| Length | 141.6 s | 143.0 s | 90.4 s | 37.9 s |
| Hard cuts | 29 (+ many camera moves) | 48 (~1 per 3.0 s) | 50 (~1 per 1.8 s) | 11 |
| Genre | Mystery/horror | Wonder/disaster drama | Comedy/underdog/money | Wholesome/feelings |
| Look | Night, neon glow, fog, bloom | Sunny, hard shadows, candy-colored town | Bright pastel, gold, party at night | Grey, overcast, flat |
| Caption | Yellow-green, bold, rounded | identical | identical | White + blue highlight, other font |
| Watermark | TikTok handle only | TikTok handle only | TikTok handle only | "made with visualizemy.com" + "animated by Claude – prompt in bio" |
| Audio mean volume | -22.4 dB | -22.0 dB | -22.1 dB | -28.2 dB |

## V1 – Footprints (mystery/horror)
**Hook (0–3 s):** "In this town everyone's footprints glow at night…" – drone shot down a night street, footprints glow green/cyan.
**Structure:** Rule → color system (blue = humans, green = animals, white = the dead, **red = nobody knows**) → "My parents taught me one important rule: if you ever see red footprints, run… never follow them" → for 16 years the parents disappear at exactly midnight every night → "Last night I finally discovered why" → two red trails lead from the house → follows them through empty streets, a parking lot, the forest; the footprints get **bigger** → overhears the parents: "We don't have much time. It's starting." → transformation into creatures on four long limbs → steps on a branch, silence, breathing behind him → **"Sweetheart… you weren't supposed to see this."** (cliffhanger)
**Visuals:** cyan/green/red neon footprints as the color code, a clock at midnight, a flashlight, close-ups of the shocked face lit red.

## V2 – Shadow (wonder → disaster)
**Hook:** "In this town your shadow shows your future" – a figure in front of a white wall, the shadow does something different (holds a check, cries).
**Structure:** Rule (the shadow does what you'll do in 24 h) → examples: the neighbor sees a giant check → lottery → millionaire; a friend's shadow cries → he studies → the shadow changes ("the future isn't permanent") → "But one morning something strange happened": people without shadows, more and more → only the narrator still has one: it shows him on a mountain looking down in horror → cracks, an underground cavern beneath the town → "tomorrow the entire town will collapse, everyone without a shadow wouldn't survive" → mayor, evacuation, the shadows come back → the town sinks → rebuilding → "for the first time I didn't need my shadow to know tomorrow will be a good day."
**Visuals:** large walls as a projection surface for shadows, a candy-colored gabled-house town, crowds, the town collapsing from a top shot, construction cranes.

## V3 – Name = $1 (underdog/comedy)
**Hook:** "In this town every time someone says your name, you get one dollar" – a fast flyover of a bright town, golden "+$1" coins.
**Structure:** Rule → the rich: the mayor "Okay" (a golden hot tub), "Like" (owns the mall), a guy named "Bro", even the baby "Wow" is rich → "And me? My name is Huss. Nobody ever says it." (made $2 in 10 years, one of those from Mom) → plan 1: name tag at the party → "Nice to meet you, Hush" → $0 → plan 2: free pizza for everyone who says his name → everyone yells "PIZZA" → plan failed, walks home alone → $1, $3, $6 … he trains alone on the court with a "HUSS" hoodie → game: 50 points → "When were you this good?" "While you were partying." → everyone yells HUSS → $1,000,000, buys the best court in the world → final punchline.
**Visuals:** the protagonist always in an orange hoodie + name tag, money VFX and counters ($0, $1, $3, $6, $1,000,000), a party scene with string lights.

## V4 – "I'm fine" = rain ❌ (why it flopped)
**Script:** "In this town every time you say 'I'm fine' it rains. Just on you. The baker? Fine – drizzle. My teacher? Fine – thunder. Grandma says it every morning, she owns forty umbrellas. And me? I'm fine, totally fine… Then the new kid asked: 'Are you actually okay?' I said no. The whole town looked. Then he said he wasn't fine either. So now we share an umbrella."
**Problems:**
1. **No mystery / no danger** – the rule is a metaphor for feelings, nobody wants to know "what's behind it".
2. **Too short (38 s)** – no system, no investigation, no escalation; climax + resolution happen in 10 s.
3. **Soft moral instead of a twist** – the payoff ("share an umbrella") is predictable.
4. **Look:** grey, overcast, flat, low contrast, mostly a static centered medium shot, simple figures with dot eyes, small sets.
5. **Captions** in a different style (white, blue highlight word, sitting on the character's chest) – breaks the niche's familiar look.
6. **Trust breakers:** "made with visualizemy.com" at the top + "animated by Claude – prompt in bio" → reads as an ad/AI tool demo, not a story.
7. **6 dB quieter** than the good videos.

Note: the "And me?" pattern (V3) also shows up in V4 – so the beat itself isn't the problem; it only works when it's followed by escalating plans/stages and a big payoff.

## Audio of V1 (footprints), measured from the separately supplied .m4a
- 141.7 s, AAC stereo 44.1 kHz, integrated loudness **-19.0 LUFS**.
- Narration: 389 words in 137.4 s → **~170 words/min (2.83 words/s)**, the first word at **0.00 s**, median gap between words 0 s, longest pause only 0.64 s → pauses were cut out hard.
- Voice: median pitch ~176 Hz, range 115–262 Hz → expressive, dramatic storyteller.
- Mid/side: mid -16.3 dB, side -33.2 dB → voice is centered/mono; a quiet stereo music bed runs underneath **without interruption** (the bass range is never empty, no silence).
