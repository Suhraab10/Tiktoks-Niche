---
name: roblox-shorts
description: Erstellt deutsche Roblox-YouTube-Shorts/TikToks (9:16, 30–60 s) mit 3D-Roblox-Avataren (Noob, Klötzchen-Figuren, Noppen-Bricks) in Roblox-Spielwelten (Obby, Lava, Tycoon, Brookhaven-artige Städte), emotionaler deutscher ElevenLabs-Stimme, leisen SFX (ohne Hintergrundmusik) und Ein-Wort-Untertiteln. Kombiniert den Stufen-Workflow des Skills directing-stickman-videos (Brief → Skript → Storyboard → Preview → Produktion → QA) mit der eigenen Three.js/HyperFrames-Roblox-Engine statt Strichmännchen. Nutzen, wenn ein Roblox-Video, eine Roblox-Geschichte oder ein Roblox-Short gewünscht ist.
---

# Roblox-Shorts (Stickman-Workflow × Roblox-3D-Engine)

Mit dem Creator immer **Deutsch** und kurz sprechen.

## Warum nicht der Stickman-Renderer?
`directing-stickman-videos` rendert nur 2D-Strichmännchen (Code Engine B) oder braucht kostenpflichtige Video-Modelle (Model Engine A, z. B. Stil A9 „Voxel Sandbox“). Echte 3D-Roblox-Avatare kann er nicht. Darum übernehmen wir **nur seinen Workflow** und rendern mit unserer Engine.
Der installierte Stickman-Skill wird **nicht verändert**.

## Figuren-Standard (ab Video 23, Vorgabe des Creators)
Die Figuren sind **runde Cartoon-Menschen** statt Klötzchen: glatte Kapseln und Kugeln, Hals, Ober- und Unterarm, rundlicher Kopf mit Nase, Ohren und Wangen, ca. 1,95 m groß. Vorlage: `person()`/`person2()` in `videos/23-dauerschnee/tools/parts/p0_base.js`. Polygone niedrig halten (Kugel 14×10), sonst dauert der Render sehr lange.

## Anti-Swipe-Hook in den ersten 2–3 s (Pflicht für JEDES Video, Vorgabe des Creators)

Die Zuschauer dürfen nicht wegswipen. Deshalb startet jedes Video, während die Eingangsfrage gesprochen wird, mit einem **Flash-Forward**: 3–4 harte Schnitte (je 0,4–0,8 s) auf die spektakulärsten Momente des Videos, z. B. ein Treffer ins Gesicht, ein Schlag, die größte Enthüllung. Zwischen den Schnitten kommt ein kurzer Weißblitz, und jeder Schnitt bekommt ein SFX (Whoosh, Splat, Punch). Das HUD ist dabei aus, der Titel bleibt drüber. Erst danach folgt der normale Einstieg (Drohne usw.).
Umsetzung: `hookMap(t)` in `renderAt` bildet 0 … s1 auf spätere Filmzeiten ab (Vorlage `videos/23-dauerschnee/tools/parts/p4_shots.js`). Nur Shots nehmen, die im Standbild klar lesbar sind, also kein weißer Nebel.

## Workflow (Stufen mit Freigabe)
1. **Brief** (1 Satz): Spielwelt, Held, Gegenspieler, Twist. Vorschlag mit 3 Ideen, beste empfehlen.
2. **Skript** in `skript.json` (Segmente `who`/`text`/`tts`/`pause_after`): Hook „Was wäre, wenn …, Digger?“, 3 Eskalationen, Twist, Abo-Aufruf. 30–60 s ≈ 70–150 Wörter.
   **Freigabe einholen**, wenn der Creator dabei ist; sonst direkt weiter.
3. **Stimme**: `tools/tts.py` (ElevenLabs `eleven_v3`, Audio-Tags `[excited] [nervous] [shouting] [whispers] [laughs] [smug] [mysterious]`).
   - Erzähler Liam `TX3LPaxmHKxFdv7VOQHJ`, stability 0.0, Teen-Slang „Digger“ fast in jedem Satz.
   - Figuren mit eigener Premade-Stimme (z. B. Charlie `IKne3meq5aSn9XLyUdCD`).
   - Danach `tools/build_voice.py` und einen Whisper-Check machen.
4. **Storyboard** = `tools/build_timing.py` (Zeitmarken an Wörtern) + Shotliste in `tools/parts/p6_shots.js`.
   - Kamera wechselt alle 1,5–3 s: Drohne, Over-Shoulder, POV, Froschperspektive, Orbit, Nah.
   - Viel POV.
5. **Preview**: `npx hyperframes@0.10.4 snapshot --at=<Mitte jedes Shots>` und den Kontaktbogen prüfen. Achten auf:
   - Kamera steckt in Objekten
   - Masten oder Requisiten vor Gesichtern
   - Lava/Bloom überstrahlt
   - Untertitel über Gesichtern
6. **Produktion**: SFX (KEINE Hintergrundmusik), Overlays, Render, Mix, dann `downloads/`.
7. **QA**: Kontaktbogen des fertigen Videos, Lautheit (Stimme klar vorn), Länge 30–60 s.

## Feste Vorgaben ab Video 10 (Creator)
- **Erzähler nur am Anfang** (Hook „Was wäre, wenn …, Digger?“), danach erzählen **die Figuren selbst im Dialog**.
  - Jede Figur hat eine eigene Premade-Stimme: Frauen z. B. Sarah `EXAVITQu4vr4xnSDxMaL` und Jessica `cgSgspJ2msm6clMCkdW9`.
  - Ältere Versionen derselben Stimme: `af` asetrate 0.93.
- **„Digger“ oft, aber nicht in jedem Satz.** Dazu viele andere Jugendwörter: tuff, bro, lowkey, wild, safe, cringe, lost, sorry not sorry, no cap, slay …
- **Leicht provokant, aber nicht verletzend.** Beide Seiten bekommen ihr Fett weg.
- **Zeitsprung-Struktur** für „Was wäre wenn“-Themen: Countdown 3-2-1 → Ereignis → „1 JAHR / 10 JAHRE / 25 JAHRE SPÄTER“ als Karten.
  - Direkt nach dem Ereignis eine kurze Chaos-Montage (z. B. Auto ohne Fahrer kracht gegen eine Laterne, Tablett fällt) + Glitch und „ERROR“-Karte.
  - Zu jeder Zeitebene gehört ein eigener Welt-Zustand (z. B. Müll → man kommt klar → alles blüht). Video 10: Frauen leben weiter, nach 25 Jahren ist das Leben deutlich besser, ohne zu erklären wie.
  - Das Ende spiegelt den Anfang (gleicher Tisch, andere Figuren) und endet mit einer Pointe.
- Sprecher-Label über dem Untertitel in der Farbe der Figur (`NCOL` in `build_overlays.py`).
- Vorlage für Stadt, Zeitebenen und Dialog: `videos/10-maenner-weg/` (`p3_town.js` mit Café, Knast, Kita, Bad, `ERA*`-Gruppen, Puff-Wolken).

## Vorlage
`videos/09-roblox-obby-test/` kopieren. Das ist das erste Roblox-Video: Obby über Lava, Noob, Admin-Twist.
- `tools/parts/p1_core.js` – Renderer, Bloom, Grade, Helfer (nicht ändern)
- `tools/parts/p2_people.js` + `p2a_outfits.js` – Klötzchen-Avatare (`makeBlock`, Posen, Gesichter)
- `tools/parts/p3_obby.js` – **Welt**:
  - `brick()` mit Noppen-Textur, Lava, Checkpoint, WIN-Bogen, Konfetti, Respawn-Funken
  - Noob-Avatar: gelbe Haut, blauer Torso, grüne Beine
  - ADMIN-Schild, Krone, BAN-Hammer
- `tools/parts/p6_shots.js` – Bewegungen als reine Funktion von t (Sprungparabeln), Shots, `renderAt`
- `tools/build_film.sh` – setzt die Parts zu `assets/film.js` zusammen. Neue Welt = neues `p3_*.js` hier eintragen.
- `tools/build_hook.py`, `build_overlays.py` (ROT/EMOJI/NAMES), `build_info.py` (HUD: 💀-Todeszähler, Chat-Zeile, Checkpoint-Banner, FOLGEN-Button), `build_index.py` (SFX- und Musik-Spuren)

## Feste Vorgaben
- **9:16, 1080×1920, 30 fps, 30–60 s.** Keine Strichmännchen, nur Roblox-Klötzchen-Avatare.
- **Kein Roblox-Logo, kein originaler „Oof“-Sound, keine echten Spielernamen.** Nur generische Roblox-Ästhetik:
  - Noppen-Bricks
  - Noob-Farben
  - Obby, Lava, Checkpoints
  - Chat-Zeilen, Admin/Ban-Memes
- **Untertitel**: ein Wort bzw. Häppchen, weiß mit schwarzer Kontur, Schlüsselwörter rot/gelb, sparsam Emojis (🧱 🌋 🤓 💸 👑 🔨).
- **SFX extrem leise, KEINE Hintergrundmusik** (Vorgabe des Creators ab Video 45). `python3 tools/mix_audio.py in out 20`
  - Hintergrund 20 dB unter der Stimme, Effekt-Spitzen mindestens 12 dB darunter.
  - SFX und Musik über ElevenLabs `sound-generation` (Musik mit `loop: true`, ~22 s). Das ist im Free-Plan enthalten.
  - Die Music-API ist kostenpflichtig, also vorher fragen.
- **Ende**: Twist + „Folg uns, Digger …“ + FOLGEN-Button.
- Render: `npx -y hyperframes@0.10.4 render --output renders/X.mp4 --crf 18` (im Hintergrund).
  Danach mixen und für den Versand mit `-crf 22 -maxrate 9M` kodieren.

## Was es zusätzlich gäbe (nur nach Freigabe, kostet Geld)
- Bild-/Video-Generatoren (fal.ai, Google Flow/Veo, OpenAI) für Stickman Model Engine A oder OpenMontage-Pipelines mit KI-Clips.
- ElevenLabs Music API für echte Songs.
- Pixabay-Musik über OpenMontage. Kostenlos, aber `pixabay.com` muss in der Netzwerk-Freigabe der Umgebung stehen.

## Wiederkehrender Charakter: Günther (ab Video 24, Pflicht in jedem Video)
- Opa-Typ und Running Gag: Er taucht in jedem Video als Gegenspieler oder Dieb auf, z. B. klaut er das Handy.
- Aussehen nach dem Referenzbild des Creators:
  - grauer, breiter Schnauzer, graue buschige Brauen und graue Haare;
  - auffälliger grüner Hut (Pork-Pie: Krone, breite Krempe, schwarzes Hutband);
  - schlichtes grünes Opa-Outfit, braune Schuhe.
- Code: `GUENTHER_OPT` + `person2(i, GUENTHER_OPT)` in `tools/parts/p0_base.js` (Option `guenther: true`). Vorlage: `videos/24-schwerkraft`.
- Stimme: ElevenLabs „Bill“ `pqHfZKP75CvOlQylNhV4`, `[shouting] [furious]`, stability 0.3. Er schreit, als sähe er seinen Erzfeind wieder („DU schon wieder?!“).
- Untertitel-Label „GÜNTHER“ in Grün (`#5dd84a`). Wenn er spricht, gibt es eine Nahaufnahme seines Gesichts (Szene `gclose`).

## Nachrichten = Studio mit Moderatorin (ab Video 24)
- Keine riesigen Eilmeldungs-Fassaden. Stattdessen:
  - ein Nachrichtenstudio unter der Erde (y = −200) mit Moderatorin am Tisch;
  - eine Videowand, die die Stadt live zeigt (RenderTarget);
  - eine 2D-Bauchbinde „EILMELDUNG“ mit generischem Logo („NEWS 24 · LIVE“, keine echten Sendermarken).

## Zeitraffer-Timer nach dem Hook (ab Video 24)
- Direkt nach dem Flash-Forward-Hook rast ein Countdown (HH:MM:SS) im Zeitraffer bis zum Ereignis auf 00:00:00 herunter, dann erscheint „JETZT!“.
- Dazu der Hinweis „⏩ ZEITRAFFER ⏩“, Tick-SFX und ein Zeitraffer-Whoosh.

## Abspann (ab Video 24, ersetzt die Frage an die Zuschauer)
- Der Erzähler sagt: „Mach das Plus weg und abonnier – sonst verpasst du …!“ (passt für YouTube und TikTok).
- Dazu eine Karte mit:
  - Avatar mit rotem ➕;
  - einem Finger, der tippt;
  - einem ABONNIEREN-Button.
- Danach etwa 2,8 s Account-Karte:
  - YouTube **@Knobelgedanken** (ab Video 36; vorher @WasWäreWenn1)
  - TikTok / Instagram / Facebook **@Knobelgedanken**
- Vorlage: `videos/35-everest/tools/build_info.py`. `T.ende` ist das Sprachende + 3,0 s.

## Look-Standard ab Video 25 (Vorgabe des Creators)
- **Untertitel:** mittig bei `top: 1080px` (Höhe 260), **weiß** (#ffffff), Nunito Black 92 px, **schwarze Kontur** 18 px und schwarzer Schatten. Sprecher-Label farbig darüber. Vorlage: `videos/25-boden-lava/tools/build_overlays.py`.
- **Sonnenuntergang als Standard-Licht:** tief stehende, orange Sonne (`SUNDIR`, Höhe ca. 11°) mit sichtbarer Sonnenscheibe und Glühen im Himmels-Shader (`sunD`/`sunK` in `skyU`), Himmel dunkelblau → orange, lange Schatten (Schattenkamera nur im Nahbereich: near 55, far 135), warme Farbtönung, Laternen leuchten.
- **Realistischere Häuser:** `facade3()` mit Stockwerken (3,2 m), Gesimsen, Fensterrahmen, Sprossen, Fensterbänken, Vorhängen, Balkonen und beleuchteten Fenstern (Emissive-Map); Erdgeschoss-Läden mit Schildern (`shopBand`), Dachgesims und Dachaufbauten.
- **Mehr Leben:** Vogelschwärme, Tauben (fliegen beim Ereignis auf), Nachrichten-Hubschrauber mit Blinklicht, Passanten an den Fassaden, rosa-orange Wolken.
- **Kino-Shots:** pro Video mehrere Außenperspektiven, z. B. eine Welle oder ein Ereignis, das auf die Kamera zurollt, eine seitliche Kamerafahrt bei Sprüngen, eine Untersicht bei der Landung und eine Seitenansicht im Kampf. Figuren haben Knie und richtige Sprunganimationen (Hocke, Flug, Abfedern). Vorlage: `videos/25-boden-lava/tools/parts/p4_shots.js`.
