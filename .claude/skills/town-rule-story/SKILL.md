---
name: town-rule-story
description: Erstellt virale deutsche TikTok-Videos in der Nische "In dieser Stadt…" – Klötzchen-3D-Figuren (Roblox-artiger Look), eine übernatürliche Stadtregel, Ich-Erzähler, Ein-Wort-Untertitel – gebaut und gerendert mit HyperFrames (HTML + Three.js). Nutze diesen Skill immer, wenn für diesen Kanal ein neues Video, Skript, eine Shotliste, Kameraplanung oder eine Bewertung einer Videoidee gebraucht wird. Enthält die Checkliste, die gute (Millionen Views) von schwachen (<1.000 Views) Videos unterscheidet.
---

# „In dieser Stadt…“ – TikTok-Video-Skill

- **Sprache:** Mit dem Creator immer **Deutsch** sprechen. Skript, Voiceover, Untertitel, Schilder im Bild: **Deutsch**.
- **Werkzeug:** Videos werden **in Claude Code mit HyperFrames** gebaut und gerendert (siehe Abschnitt „Produktion“).
- Referenzanalyse der 4 Beispielvideos: `references/analysis.md`.

## Arbeitsregeln des Creators (immer gültig)

- Antworten **auf Deutsch und kurz**.
- **Stimme: VoiceStudio (lokal, eigene Stimme), NICHT ElevenLabs.** ElevenLabs nur, wenn der Creator es ausdrücklich verlangt.
- **API-Keys nie anzeigen, einfügen oder ausgeben.**
- **Vor kostenpflichtigen Diensten oder Geldausgaben immer fragen.**
- **Keine bestehenden Einstellungen ändern ohne Zustimmung** (Environment, Netzwerk, settings.json …).
- **Alles committen und pushen**, bevor eine Antwort endet (der Stop-Hook verlangt einen sauberen Stand). Render-Ordner nicht committen, fertige Videos nach `downloads/`.
- **Keine Stimmklone realer Personen.** Nur die eigene Stimme des Creators (`voice-ref/`) oder Standardstimmen.
- **VoiceStudio-Docker (31 GB) nicht löschen.**
- **SFX leise, kurz, selten (Creator rastet sonst aus):** in jedem `sfx.py` nach `m = Mix(...)` → `quiet(m)` aus `tools/quiet_mix.py` (Betten ×0.25, Effekte ×0.45, max 0.8 s, min 1.6 s Abstand); im Endmix SFX `volume=0.3`.
- Video-Pflicht: über 1 Minute, **wenig Pausen + schnell** (CAP 0.08, TEMPO2 1.22, pause_after ~0.15–0.25), **mit Untertiteln** (wieder ab Video 58), Outro mit **@Knobelgedanken**, nur SFX. **Hintergründe immer detailreich und schön** (Skyline, Himmel mit Verlauf, Wolken, Licht, Leben im Bild) – nie leere Flächen. **Animationen witzig, flüssig und visuell:** jede Szene hat einen sichtbaren Gag (Sonne/Erde mit Gesicht, fliegende Kuh, Schafe zählen, Spiegelei auf dem Asphalt …), Figuren bewegen sich ständig (Passanten laufen, winken), weiche Whip-Übergänge statt harter Schnitte, Kamera atmet leicht, Zoom-Punch auf Schlüsselworte. Videos dürfen informativ sein (Faktenkarten mit echten Zahlen).
- **Stimme: „Junge-Standard“ `cab3806c`** (ab 15.12. abends, Wunsch des Creators; Stimme 8 `0942866d` nur noch Archiv). **Clean, kein Robotik-Klang:** `emph.py` (WORLD-Resynthese) und `atempo` NICHT mehr verwenden; Tempo nur nativ über VoiceStudio `speed 1.1`, `num_step 32`.
- **Stimme am Stück** (Creator: Satz-für-Satz klingt „abgehakt“): ganzes Skript in EINEM VoiceStudio-Aufruf, Wortzeiten per Whisper → `tools/vs_full.py` (build_voice.py ruft es auf; `vs_full.py tts` einmal vorher).
- **Stimme (ab 15.12., Wahl des Creators): Hassan** – meist „ernst“ `d1f760c9`, Hook „aufgeregt“ `40587c53`, ab und zu „überrascht“ `e84d3a18` (Tabelle unten). Lenny und Stimme 6 (`e3ffcb03`) nicht mehr verwenden.
- **Stimmen (ab 15.12.):** nur noch VoiceStudio `23a54827` „Lenny-Eigene-Stimme“ (Standard) und `fe2d6a05` „Hassan“, beide eigene Stimme des Creators. Alle anderen Stimmen sind gelöscht.
  - **Standard ist die Variante „ernst“** (Lenny `4ca7fc8f`): für die meisten Sätze (ca. 70 %). Die anderen nur zur Abwechslung an passenden Stellen (Hook/Pointe → aufgeregt/überrascht, Geheimnis → flüsternd, Gag → lachend, Ende eines Dramas → traurig).
  - Emotions-Varianten (pro Satz in `skript.json` → `voice` wählen):
    | Emotion | Lenny | Hassan |
    |---|---|---|
    | neutral/staunend | `23a54827` | `fe2d6a05` |
    | aufgeregt | `1ab325bf` | `40587c53` |
    | flüsternd | `022763d5` | `06f0af1a` |
    | lachend | `23375cb3` | `a3788d7f` |
    | ernst | `4ca7fc8f` | `d1f760c9` |
    | traurig | `8e04dfab` | `2bb3b115` |
    | überrascht | `562a7546` | `e84d3a18` |
- **Nur EIN Erzähler, KEINE direkte Rede (Pflicht, ab Video 50 v2):** Die Hauptfigur erzählt die ganze Story im Erzähler-Modus. Keine Dialoge, keine Zitate anderer Figuren, keine zweite Stimme. Andere Figuren reagieren nur stumm im Bild.
- **Schnell sprechen:** `build_voice.py` mit `TEMPO2 = 1.25`, `CAP = 0.12` (Pausen im Satz kurz).
- **Stickman-3D-Look (ab Video 51):** weißer runder Kopf mit Gesicht + schwarzer Kontur, Körper aus schwarzen Kapseln (`stickify()` in `videos/51-billion/tools/parts/p5_billion.js`), Signatur-Accessoire in Signalfarbe (z. B. gelbe Cap).
- **Abo-Pause in JEDEM Video (Pflicht, ab Video 50):** etwa in der Mitte die 4. Wand brechen – Bild friert ein (Entsättigung + weißer Blitz), Ich-Figur dreht sich zur Kamera und zeigt drauf, Erzähler: „Kurze Pause! Abonnier und lass ein Like da, für mehr Storys. So. Weiter geht's.“ (~3,5 s), Overlay „🔔 ABONNIEREN“ + „❤️ LIKE“, Blitz zurück. Audio fertig wiederverwendbar: `videos/49-zahl-ueber-kopf/assets/voice/seg06.mp3` + `.json` (eigene Stimme). Vorlage: Video 50 (`shot(T.abo, T.warb …)`, `build_info.py`).
- Fertiges Video dem Creator direkt schicken; bei „vertrau dir, render direkt“ ohne Hörprobe rendern, sonst vorher Hörprobe.

> **Feste Vorgabe: KEINE Hintergrundmusik in den Videos** – nur Stimme, Soundeffekte und Atmo. (Ältere Abschnitte zu Musik unten gelten nicht mehr.)

## Kernformel (warum die guten Videos viral gehen)

1. **Übernatürliche Regel, die für ALLE in der Stadt gilt**, in Sekunde 0 visuell gezeigt.
   - ✅ „In dieser Stadt leuchten nachts die Fußspuren von allen – und ihre Farbe verrät, was du wirklich bist.“
   - ✅ „In dieser Stadt zeigt dein Schatten deine Zukunft.“
   - ✅ „In dieser Stadt bekommst du jedes Mal einen Euro, wenn jemand deinen Namen sagt.“
   - ❌ „In dieser Stadt regnet es jedes Mal, wenn du ‚mir geht's gut‘ sagst.“ → persönliche Gefühls-Metapher, kein Geheimnis, keine Gefahr.
2. **Die Regel hat eine versteckte Gefahr oder Lücke** (rote Spuren = „niemand weiß, wer sie hinterlässt“; Leute verlieren plötzlich ihren Schatten; „niemand sagt MEINEN Namen“).
3. **Ich-Perspektive** eines Kindes/Teenagers („ich“, „meine Eltern“, „mein bester Freund“).
4. **Mindestens 3 Eskalationsstufen** und ein **Twist / großer Payoff** am Ende – nie eine weiche Moral.
5. Länge: Standard 90–150 s. **Kurzformat 45 s** ist möglich (siehe Beat-Sheet), dann aber trotzdem Regel → System → Wendepunkt → Eskalation → Twist, nur komprimiert.

## Beat-Sheet

Sprechtempo der Referenz: **~170 Wörter/Min (2,8 Wörter/s)** → 45 s ≈ **120–130 Wörter**, 140 s ≈ 390 Wörter.

| # | Beat | Langformat | **45-s-Format** | Inhalt |
|---|------|-----------|-----------------|--------|
| 1 | **Hook/Regel** | 0–4 s | 0–3 s | „In dieser Stadt …“ + Regel, gleichzeitig im Bild. |
| 2 | **System** | 4–20 s | 3–10 s | 2–3 Varianten mit Farb-/Symbolcode, die letzte ist die gefährliche. |
| 3 | **Persönlicher Anker** | 20–35 s | 10–15 s | Regel der Eltern / eigenes Problem / „Und ich?“ |
| 4 | **„Aber eines Nachts…“** | 35–50 s | 15–20 s | Anomalie bricht die Routine. |
| 5 | **Eskalation** | 50–100 s | 20–35 s | Erzähler handelt, jede Stufe größer. |
| 6 | **Enthüllung** | 100–125 s | 35–42 s | Wahrheit, visuell spektakulär. |
| 7 | **Ende** | letzte 5–15 s | 42–45 s | Cliffhanger in wörtlicher Rede ODER Triumph, der an die Regel anknüpft. |

Sprachregeln (Deutsch):
- Kurze Hauptsätze, gesprochene Sprache, keine Schachtelsätze. Präteritum fürs Erzählen ist ok („Ich folgte den Spuren“), wörtliche Rede im Präsens.
- Schlüsselwort der Regel oft wiederholen (Fußspuren, Schatten, Euro…).
- Konkrete Zahlen („16 Jahre“, „genau Mitternacht“, „1.000.000 €“).
- Kein Meta-Hinweis, kein „mit KI animiert“, kein „Prompt in Bio“.

## Visueller Stil

**Figuren**
- Klötzchen-Figuren (quadratischer Kopf, Quader-Torso und -Glieder) – in Three.js aus Boxen gebaut, mit weichen Kanten (RoundedBox), Gesicht als Textur (große Augen, Brauen, Mund) mit Zuständen: neutral, Angst, Schock, Freude, Wut.
- **Protagonist mit festem Signatur-Outfit in Signalfarbe** (z. B. orange Pufferweste) – in jeder Szene identisch.
- Viele Statisten in Totalen (Stadt wirkt lebendig); nie alle gleichzeitig synchron bewegen.

**Welt & Licht** – immer **satt und kontrastreich**:
- Mystery/Horror: Nacht, tiefes Blau, Nebel (`FogExp2`), leuchtende Laternen, Neon-Emission (rot/cyan/grün), Bloom auf den hellsten Punkten, Spiegelungen auf nassem Asphalt.
- Wunder/Drama: Sonne, harte Schatten, bonbonfarbene Giebelhäuser, grüne Hügel.
- Geld/Comedy: helle Pastell- und Goldtöne.
- **Die Regel ist immer als VFX sichtbar** (leuchtende Spuren, Schatten, schwebende Münzen …).
- Deutsche Schilder in der Stadt (BÄCKEREI, SCHULE, RATHAUS, Ladennamen).

## Kamera-Katalog (Pflicht: ständig wechseln!)

Nie zwei Shots hintereinander aus derselben Perspektive. In 45 s **mindestens 8 verschiedene Perspektiven**, Schnitt alle **2–3 s**, Kamera **immer in Bewegung**.

| Perspektive | Wann | Bewegung |
|---|---|---|
| **Drohnenflug** über Dächer / die Straße entlang | Hook, Ortswechsel | schneller Vorwärtsflug, leichtes Absinken |
| **Vogelperspektive** (top-down, 90°) | Muster zeigen (Spuren-Pfade, Menschenmengen, Stadtgrundriss) | langsame Rotation oder Steigflug |
| **Hohe Schräge** (45° von oben) | Überblick über eine Szene | seitlicher Dolly |
| **Over-the-Shoulder** hinter dem Protagonisten | er entdeckt etwas | Push-in an der Schulter vorbei |
| **POV** des Protagonisten (Taschenlampe, Hände) | Spannung, Suche | leichtes Handkamera-Wackeln (geseedet) |
| **POV einer anderen Figur / des Monsters** | Bedrohung, „jemand beobachtet“ | aus Versteck, hinter Ästen/Fenster |
| **Froschperspektive** (Untersicht) | Größe, Bedrohung, Triumph | langsamer Tilt nach oben |
| **Bodenkamera** auf Fußhöhe | die Regel am Boden (Spuren!) | Tracking neben den Füßen |
| **Nahaufnahme Gesicht** | Emotion, Reaktion | langsamer Push-in, Reaktion halten |
| **Detail/Insert** (Uhr 0:00, Zettel, Türklinke) | Fakten, Zeit | Mini-Zoom |
| **Orbit** um Figur(en) | Enthüllung, Verwandlung | 90–180° Kreisfahrt |
| **Fenster-/Durchblick** (durch Tür, Zaun, Äste) | Heimlichkeit | seitlicher Slide |

Regeln: Totale ↔ Nah abwechseln. Bei Schock: Schnitt auf Nahaufnahme. Bei Twist: Orbit oder Froschperspektive. Letzter Shot: Gesicht oder Bedrohung von hinten.

## Untertitel

- **Genau ein Wort** gleichzeitig, synchron zur Stimme (Wort-Zeitstempel aus der Transkription).
- Schrift: sehr fett, abgerundet (z. B. „Lilita One“ / „Fredoka Bold“ als `@font-face` in `assets/fonts/`).
- Farbe **Weiß** (Wunsch des Creators, ersetzt das Gelbgrün der Referenzen), schwarze Kontur (~12 px) + Schlagschatten. Zitate von Figuren: weiß mit roter Kontur.
- Position: horizontal mittig, ~60–65 % Bildhöhe (innerhalb der TikTok-Safe-Zone 288–1248 px).
- Schlüsselwörter (Regelwort, Zahlen, Twist) **größer** mit kurzem Pop (Scale 1 → 1.15 → 1).
- Kein Tool-Wasserzeichen.

## Audio (gemessen an der Referenz)

- Stimme: lebendig erzählend, mittlere Lage (Grundton ~175 Hz, große Melodiebögen 115–260 Hz), **~170 Wörter/Min**, startet bei **0,0 s**, Pausen max. ~0,6 s (Pausen kürzen!).
- **KEINE Hintergrundmusik** (feste Vorgabe des Creators ab Video 45): nur Stimme + SFX + Atmo (z. B. Publikum, Stadt, Regen). Stimme mittig/mono.
- Gesamtlautheit ≈ **−19 LUFS** (Referenz-Audio), keine Stille.
- Sounds auf sichtbare Aktionen (Tür, Schritte, Ast knackt, Atmen).

## Produktion mit HyperFrames

CLI: `NODE_USE_ENV_PROXY=1 npx -y hyperframes@0.10.4 <befehl>` im Projektordner (die Plugin-Version verlangt eine noch nicht veröffentlichte CLI; `NODE_USE_ENV_PROXY=1` ist im Cloud-Container nötig, damit Node den Proxy nutzt). Plugin-Skills: `hyperframes`, `media-use`, `hyperframes-cli` (unter `~/.claude/plugins/marketplaces/hyperframes/skills/`).

1. **Idee:** 3 Regel-Ideen, mit Checkliste bewerten, beste empfehlen (oder Thema des Creators nehmen).
2. **Skript** nach Beat-Sheet, Wörter zählen (45 s ≈ 125 Wörter).
3. **Shotliste**: pro Satz ein Shot mit `#`, `Zeit`, `Text`, `Perspektive aus dem Kamera-Katalog`, `Kamerabewegung`, `Licht`, `Figuren & Ausdruck`, `VFX`. Prüfen: keine Perspektive zweimal hintereinander.
4. **Projekt**: `npx hyperframes init videos/<slug> --skip-skills`, **1080×1920, 30 fps**.
5. **Voiceover** (Deutsch) über `media-use` (HeyGen-Stimme, `--type voice`), danach `npx hyperframes transcribe` für Wort-Zeitstempel → Untertitel und Schnitte daran ausrichten.
6. **3D-Szene** in Three.js (`references/runtimes.md` von hyperframes): eine Stadt-Welt, Figuren-Rig (Position, Gliederwinkel, Gesichtszustand als Keyframes), Kamera pro Shot als Keyframe-Pfad. Alles deterministisch aus der Timeline-Zeit (`hf-seek`), Zufall nur geseedet.
7. **SFX + Atmo** (keine Musik!) über `media-use` (`sfx`), unter die Stimme mischen.
8. `npx hyperframes check --json` → Fehler beheben → `snapshot --review` → Preview → Render als MP4.
9. **Caption + 3–5 Hashtags** auf Deutsch (#geschichte #animation #roblox #storytime #fyp).

## Variante „Was wäre, wenn X nie erfunden worden wäre“ (Comedy)

Formel: „In dieser Stadt wurde **X** nie erfunden.“ → 2–3 lustige Folgen bei Alltagsfiguren (Papa, Onkel …) mit Bild-Gag → „Aber am krassesten ist **[Figur]**“ (die extremste Wandlung, z. B. der Bahnhofs-Obdachlose besitzt jetzt den Bahnhof) → Running Gag mit Lokalkolorit (Deutsche Bahn ist pünktlich – „Ja. Wirklich pünktlich.“) → Figur erklärt den Grund in wörtlicher Rede → **Twist: X taucht zum ersten Mal auf** und die Figur steht schon davor. Comedy-Pausen (vor der Pointe) dürfen ~0,5 s bleiben.
Figuren mit Würde zeigen: Der Witz geht auf Kosten von X (z. B. Spielhallen), nie auf Kosten von Armut.

## Produktions-Learnings (Video 01 „Keine Spielhallen“)

Vorlage zum Kopieren: `videos/01-keine-spielhallen/` (Welt-Baukasten, `makeChar`, Gesichter, `SHOTS`-Array, Münz-/Splash-Partikel, Captions-Generator `tools/build_captions.py`).

- **Stimme: ElevenLabs** (Wunsch des Creators). Free-Plan: API nur mit Premade-Stimmen (Library-Stimmen → 402). Bewährt: **Liam** `TX3LPaxmHKxFdv7VOQHJ`, `eleven_multilingual_v2`, `language_code: "de"`, `speed 1.12, stability 0.35, style 0.5` → Whisper erkennt 100 % der Wörter. Endpoint `/with-timestamps` liefert Zeichen-Zeitstempel → Wörter → Untertitel.
- **Pausen kürzen** auf 0,3 s (Comedy-Pausen 0,45–0,6 s), Wortzeiten mitverschieben (Skript im Projekt).
- **Musik:** ElevenLabs-Music-API ist nicht im Free-Plan → `sound-generation` mit `loop: true` (20 s Loop) + 10 s Spannungs-Bed fürs Ende. SFX ebenfalls über `sound-generation`.
- **Netzwerk im Cloud-Container:** CDNs sind gesperrt → three.js, Addons, GSAP und die Schrift (Lilita One, Google Fonts) **lokal in `assets/`** ablegen; Node braucht `NODE_USE_ENV_PROXY=1`.
- **Schrift zuerst laden** (FontFace), dann erst Canvas-Texturen (Schilder) zeichnen und `film.js` importieren.
- **Häufigste Bildfehler** → nach jeder Änderung `snapshot --at <Mitte jedes Shots>` als Kontaktbogen prüfen:
  - Kamera steckt in Säule/Wand/Dach → schwarzes oder einfarbiges Bild. Säulen an den Rand, Kamerawege um Gebäude herum planen.
  - Laternen/Requisiten vor Gesichtern.
  - Gesicht genau hinter dem Untertitel → Köpfe ins **obere Drittel** legen.
  - PointLight + Bloom überbelichten schnell → Intensität 4–9, Emissive ≤ 1,6.
  - Requisiten (Umschlag, Münze) außerhalb des Bildausschnitts → Position relativ zur Kamera berechnen.
- Software-WebGL (SwiftShader) rendert, aber langsam: 46 s ≈ 1.380 Frames.

## Video 02 „Monte & Knossi ohne Casinos“ – Learnings

Vorlage: `videos/02-monte-knossi/` (größere Stadt, Spline-Kamera `camSpline`, Blinzeln, Kronen-Wechsel Pappe→Gold, mehrere Sprecher).

- **Hook mit bekannten Personen:** Frame 0 zeigt die bekannte Figur in der „Was wäre wenn“-Lage (Monte sitzt mit Pappbecher am Bahnhof) + Frage im ersten Satz („Was wäre, wenn es nie Casinos gegeben hätte?“).
- **Echte Personen = Parodie im Klötzchen-Stil:** Wiedererkennung über Outfit-Merkmale (Cap mit Buchstaben statt echtem Logo, Camo-Ärmel, Kette, Tattoo; Krone, blonder Schwung). Keine echten Markenlogos.
  - **Keine Stimmklone/-imitationen realer Personen.** Insider-Sprüche („Rein in die Olga!“, „Ka-Ching!“, „Alge!“) werden von eigenen Charakterstimmen gesprochen. Originalclips nur, wenn der Creator die Rechte hat und sie selbst einschneidet.
  - Satire klar als Hypothese formulieren („würde wahrscheinlich …“), keine falschen Tatsachenbehauptungen.
- **Mehrere Sprecher:** Jedes Segment einzeln bei ElevenLabs (mit `previous_text`/`next_text` für flüssige Betonung), dann `tools/build_voice.py`: Pausen kürzen, Comedy-Pausen per `GAP_AFTER`, **Wortzeiten mit den echten Dateilängen berechnen** (sonst driften die Untertitel). Bewährt: Erzähler Liam, Charakter A „Callum“ (`N2lVS1w4EtoT3dr4eOWO`, style 0.75), Charakter B „Charlie“ (`IKne3meq5aSn9XLyUdCD`, style 0.85).
- **Untertitel für Zitate:** weiß mit roter Kontur, größer – Erzähler bleibt gelbgrün. Wörter > 10 Zeichen kleiner setzen (Safe-Zone).
- **„Flüssiger“:** Kamera über Catmull-Rom-Splines mit Sinus-Easing, nie stehend; Figuren blinzeln und atmen; Schnitte auf Wörter.
- **Größere Stadt:** Häuser 18–28 hoch mit Balkonen und Schornsteinen, zweite Reihe 26–40 als Skyline, Hügel am Horizont. **Zweite Reihe nicht auf Plätze stellen**, sonst stecken Drohnenkameras in Häusern (einfarbige Frames).
- **Innenräume** (Streaming-Zimmer) brauchen viel Licht (PointLight ~140, Hemi 1.1), und die Kamera darf nicht hinter Möbeln stehen.

## Feste Vorgaben des Creators (ab Video 02 v2)

1. **Einstieg immer von oben:** Shot 1 = Luftaufnahme über die Stadt (schräg, Skyline am Horizont), dann Sturzflug hinein. Die Hauptfigur erscheint erst danach, aber **innerhalb der ersten 5 Sekunden**. Nie direkt auf der Figur starten.
2. **Welt mit Leben:** Hochhaus-Skyline im Hintergrund, Wolken, Vogelschwärme, Tauben, fahrende Autos, Passanten; kräftiges Sonnenlicht mit Schatten + Umgebungslicht (RoomEnvironment).
3. **Kein Clipping:** Nichts darf durch etwas anderes gehen (Hände durch Glas, Köpfe ineinander, Kamera in Wänden/Bäumen/Hügeln). Interieurs weit weg bzw. unter die Erde legen (y = -200), damit Horizont-Hügel nicht hineinragen. Jeden Shot im Kontaktbogen prüfen.
4. **Untertitel (ab Video 04 v2): ohne Hintergrundbox**, mittig knapp unter der Bildmitte (`top 1040px`, Höhe 260), fette Schrift (Lilita One 82 px) **weiß** mit dicker schwarzer Kontur + Schatten, Häppchen à max. 4 Wörter, Wort-für-Wort-Pop. **Satzende-Wörter und Schlüsselbegriffe gelb** (`#ffe11a`). **Sparsam passende Symbole** (Emoji, Noto Color Emoji lokal in `assets/fonts`) über dem Untertitel an Schlüsselwörtern, max. ~1 pro 6 s, jedes nur einmal (z. B. 🗿 Looksmaxxer, 🦴 Knochenstruktur, 🪞 Spiegel, 💀 cooked, 👀 Hunter Eyes, 💈 Friseur, 📊 Rating, 📱 TikTok, 🔥 „we are so back“). Sprecher-Label bei Zitaten klein in Rot darüber. Vorlage: `videos/04-keine-looksmaxxer/tools/build_overlays.py`.
13. **Bunte Stadt:** Hochhäuser **alle unterschiedlich und bunt** (kein Grau/Braun): Fassadentextur hell (`#f4f2ee`), Tönung pro Haus `setHSL(seed·0,618 mod 1, 0,5–0,7, 0,55–0,65)`.
15. **Emotionale Stimmen:** ElevenLabs **`eleven_v3`** mit Audio-Tags im Feld `tts` von `skript.json` (`[excited]`, `[dramatic]`, `[whispers]`, `[desperate]`, `[mysterious]`, `[laughs]` …), `stability 0.5`. v3 hat keinen speed-Parameter → Tempo per `atempo` (Erzähler 1.3, Figuren 1.12). Skript: `tools/tts.py` (entfernt die Tags aus dem Alignment). Whisper-Check: Audio per ffmpeg → numpy an faster-whisper (direktes Datei-Öffnen scheitert an der av-Version).
15b. **Eigene Stimme des Creators (optional, VoiceStudio):** lokaler Server `palashdeb/omnivoice-studio:stable` (Docker, Port 3900, Modell `k2-fsa/OmniVoice`, Lizenz CC-BY-NC → nur nicht-kommerziell). Stimme per `POST /elevenlabs/v1/voices/add` aus einer 10–15-s-Aufnahme klonen, dann `PUT /profiles/{id}` mit `ref_text` (exakter Text der Aufnahme). Im `skript.json` Segment mit `"engine": "voicestudio"` und `"voice": "<id>"` → `tools/tts.py` (Video 46) nimmt den lokalen Server; Tempo netto **1.05** bei Tonhöhe ×1.25 (Wunsch des Creators, 1.334 war unverständlich). Container und Stimmen-ID überleben die Sitzung nicht.
15c. **Aktuelle Erzähler-Stimme (ab Video 47/48, Wunsch des Creators):** Referenz `voice-ref/erzaehler-ref.mp3` (20 s, Musik bereits entfernt) + exakter Text `voice-ref/erzaehler-ref.txt`. In neuer Sitzung: Docker/omnivoice starten, dann `POST /profiles` (name, kind=clone, language=German, seed=7, ref_audio=@Datei, ref_text=Inhalt der txt) → neue ID in alle `skript.json`-Segmente (`"engine": "voicestudio"`). **Alle Rollen (auch Frauen, Papa …) mit dieser einen Stimme**, keine Extra-Stimmen. Nur `speed` und `seed` wirken (keine Emotions-Tags). Unklare Segmente: Whisper-Check, dann `"seed": 23` (o. ä.) ins Segment und `python3 tools/tts.py <nr>` neu. Dauer ~4 min pro Segment. Vorlage: `videos/48-maenner-ohne-rechte/`.
15d. **Keine Musik mehr** (ab Video 47): nur leise SFX; `mix_audio.py` prüfen (min ≥ 12 dB Abstand).
16. **Figuren im Roblox-Klötzchen-Look:** alles Quader (Kopf-Würfel, Quader-Torso/Arme/Beine), Gesicht aus flachen Boxen (Augen, Brauen, Mund mit Zähnen), Haare als Box-Kappe + instanzierte kleine Würfel (Locken). Echte Personen nach Foto: Haarform/-farbe, Bart, Hautton, Outfit (z. B. Enzo: wilde schwarze Locken mit Pony, schwarze Puffer-Jacke, grauer Karo-Schal; Bramal: braune gewellte Haare zur Seite, Vollbart, rote Wangen, Lächeln, schwarzer Hoodie). Achtung: Box-Teile haben ihre Größe in `scale` – im Gesichts-Update nie `scale.x = 1` setzen.
17. **Kulisse: amerikanische Vorstadt** statt Hochhäuser (Hochhaus-Texturen flimmern/wirken unscharf): bunte Einfamilienhäuser mit Satteldach, weiße Fensterrahmen, Garage + Einfahrt, Hecken, Gartenbäume, Rasen; alles per `InstancedMesh` (scharf + schnell). Vorlage: `videos/04-keine-looksmaxxer/assets/film.js` (`house()`, `tree()`, `flushInst()`).
18. **Namen sichtbar im Bild:** Wird eine echte Person genannt (z. B. Clavicular), steht der Name auch in der Szene (Neon-Schriftzug an der Wand, Bildschirm „@name“) + Namens-Einblendung.
14. **Direkt zur Sache:** Keine Füll-Szenen („Leute gehen wieder normal auf die Straße …“) – nach der Prämisse sofort zur ersten bekannten Figur. Szenen streicht man über `"drop": true` in `skript.json`.
5. **Großes Finale statt kleinem Gag:** z. B. ein riesiges Las-Vegas-Casino (Neon, Lauflichter, Scheinwerfer) + Halle voller Automaten, Figuren gehen gemeinsam hinein.
6. **Ende mit Frage an die Zuschauer (vierte Wand):** Figuren schauen in die Kamera, Erzähler stellt eine offene Frage („Welcher Streamer wäre noch arbeitslos, wenn …?“) + Karte „Schreib's in die Kommentare!“ → Kommentare = Reichweite.
7. **Insider der Community** einbauen (z. B. Knossi als Postbote mit „Scheiß“-Paketen, „Alge!“, „Ka-Ching!“, Monte: „Rein in die Olga!“).
8. **Direkte Rede (ab Video 04 v3): eigene, andere Stimme statt Lücke.** Zitate echter Personen bekommen eine passende ElevenLabs-Premade-Stimme, die sich klar vom Erzähler unterscheidet (keine Imitation/Klon der echten Person): z. B. Bramal → „Will“ `bIHbv24MWmeRgasZH58o`, Enzo → „Charlie“ `IKne3meq5aSn9XLyUdCD`, Clavicular (englisch) → „Callum“ `N2lVS1w4EtoT3dr4eOWO`. Mundbewegung über die TALK-Fenster. (Früher: stumme Lücke für Originalsounds – nur noch, wenn der Creator das ausdrücklich will.)
9. **Pausen zum Einblenden:** an Gag-Höhepunkten (z. B. Paket geht auf) 1–2 s Sprechpause (`"pause_after"`), Bild läuft weiter mit Reaktion (Knossi ekelt sich → dreht sich weg → kotzt).
10. **Stimmung am Anfang:** Sonnenuntergang bis fast dunkel, Laternen und Fenster an (Env `dusk`) – Monte am Bahnhof wirkt dramatischer.
11. **Musik:** Hintergrundmusik aus dem Referenzvideo des Creators. Stimme entfernen mit `tools/mdx_separate.py` + UVR-Modell `UVR-MDX-NET-Inst_HQ_3.onnx` (GitHub-Release `TRvlvr/model_repo`, läuft nur mit numpy + onnxruntime, kein Torch). Danach `loudnorm` auf −20 LUFS, im Mix Volume ~0,32. Beim Posten am besten den Originalsound aus der TikTok-Bibliothek verknüpfen (Rechte).
12. **Monte-Details:** Cap mit „M“, Camo-Ärmel, Goldkette, Ring, Tasche; Gesichtstattoos auf seiner linken Seite: Ranke an der Wange, lila Riss („Rift“) an der Schläfe, kleine Krone auf der Backe. Monte ist aus Buxtehude → Bahnhofsschild „BUXTEHUDE Hauptbahnhof“.


## Ton-Mix (Vorgabe des Creators: Sprecher muss immer klar hörbar sein)

- Nach jedem Render **immer** `python3 tools/mix_audio.py renders/<video>.mp4 renders/<video>-final.mp4` (Vorlage `templates/mix_audio.py`): normalisiert jede SFX-/Musikdatei, komprimiert den Hintergrund, duckt ihn unter der Stimme und kalibriert automatisch auf **24 dB Abstand** (ab Video 08; vorher 16 dB) (Median; 12 dB war dem Creator bei Video 04 noch zu laut) zwischen Stimme und Hintergrund in den Sprechfenstern; Endmix −15 LUFS.
- Zusätzlich: Effekt-Knaller (99 %-Perzentil der 400-ms-Lautheit) liegen mindestens 6 dB unter der Stimme. SFX-`data-volume` grundsätzlich niedrig (0,15–0,35). **Keine Hintergrundmusik** einbauen.
- Die Ausgabe „Kontrolle: … min / median / max“ prüfen: min ≥ 12 dB.
- Film-Grain klein halten (`grain 0.012`), sonst wird der Render riesig (Video 04: 800 MB). Für den Versand mit `libx264 -crf 20 -maxrate 12M` neu kodieren.
- Hintergrund: Video 03 v2 hatte Effekte bis 12 dB *über* dem Sprecher (ElevenLabs-Voiceover liegt nur bei ~−23 LUFS) → deshalb nie die rohen `data-volume`-Werte allein vertrauen.

## Länge + Stimmlage (Vorgabe des Creators, ab Video 41/42 – gilt vor allen älteren Angaben)

- **Jedes Video muss über 1 Minute lang sein** (Ziel 61–65 s inkl. Outro). Fehlt Länge: zusätzliche Sätze/Szenen schreiben, Pausen leicht verlängern, Outro bis ~4,5 s.
- **Stimme schnell wie „doppelt abgespielt“** (Gefällt dem Creator), aber **Tonhöhe nur leicht erhöht**: in `tools/build_voice.py` `PITCH, TEMPO2 = 1.25, 1.334` (Gesamttempo ×1,67). 1,45 war zu hoch.

## Tempo (Vorgabe des Creators, ab Video 03 v2)

- Sprecher **schnell**: ElevenLabs `speed: 1.2` (Maximum), `style 0.45`, Pausen zwischen Sätzen 0,25–0,6 s, Pausen im Satz max. 0,2 s (`CAP = 0.2`). Ergebnis ≈ 155 Wörter/Min Netto, Video ~45 s statt 66 s.
- Szenen folgen den Satzzeiten (`assets/timing.js`); nach neuem Voiceover Zeitmarken automatisch umrechnen (Wort-Mapping alt → neu) und Outro auf 5 s kürzen.

## Figuren-Standard (ab Video 23, Vorgabe des Creators)
Die Figuren sind **runde Cartoon-Menschen** statt Klötzchen: glatte Kapseln und Kugeln, Hals, Ober- und Unterarm, rundlicher Kopf mit Nase, Ohren und Wangen, ca. 1,95 m groß. Vorlage: `person()`/`person2()` in `videos/23-dauerschnee/tools/parts/p0_base.js`. Polygone niedrig halten (Kugel 14×10), sonst dauert der Render sehr lange.

## Anti-Swipe-Hook in den ersten 2–3 s (Pflicht für JEDES Video, Vorgabe des Creators)

Die Zuschauer dürfen nicht wegswipen. Deshalb startet jedes Video, während die Eingangsfrage gesprochen wird, mit einem **Flash-Forward**: 3–4 harte Schnitte (je 0,4–0,8 s) auf die spektakulärsten Momente des Videos, z. B. ein Treffer ins Gesicht, ein Schlag, die größte Enthüllung. Zwischen den Schnitten kommt ein kurzer Weißblitz, und jeder Schnitt bekommt ein SFX (Whoosh, Splat, Punch). Das HUD ist dabei aus, der Titel bleibt drüber. Erst danach folgt der normale Einstieg (Drohne usw.).
Umsetzung: `hookMap(t)` in `renderAt` bildet 0 … s1 auf spätere Filmzeiten ab (Vorlage `videos/23-dauerschnee/tools/parts/p4_shots.js`). Nur Shots nehmen, die im Standbild klar lesbar sind, also kein weißer Nebel.

## Standard-Hook für ALLE Videos: „WAS WÄRE, WENN …“ (Vorgabe des Creators)

Jedes Video beginnt mit dem Satz **„Was wäre, wenn …?“** – gesprochen ab 0,0 s und als lebendige Animation:
- **WAS – WÄRE – WENN** knallt Wort für Wort synchron zur Stimme rein (Lilita One, weiß, dunkle Kontur, blaues Leuchten; Scale 2,8→1 mit Blur, Schockwellen-Ring, kurzer Bild-Ruckler, Impact-Sound pro Wort).
- Der Rest der Frage baut sich Wort für Wort darunter auf (Serif kursiv); das **Thema-Wort** leuchtet farbig, pulsiert, das Thema-Icon fällt federnd herein (Swoosh).
- Bis zum Ereignis „atmet“ der Hook (Scale 1↔1,035), dann fliegt er Richtung Kamera raus (Scale 1,7 + Blur) – zeitgleich mit dem Weiß-Blitz.
- Position zwischen HUD (oben links) und Untertiteln: `top: 560px`, Breite 760 px.
- Vorlage: `templates/build_hook.py` → ins Projekt `tools/` kopieren, `hook.json` anlegen (`{"highlight": "Sauerstoff", "icon": "O<sub>2</sub>", "ende": 7.4}`), `python3 tools/build_hook.py`.

## Format „Was wäre, wenn X für 5 Sekunden …“ (ab Video 03)

Siehe `references/inspiration-what-if.md`. Bausteine aus Video 03 (`videos/03-ohne-sauerstoff/`): Countdown-HUD oben links (`hud.html`, Phasen mit Statuszeile/Unterzeile, „ZEIT VERLANGSAMT ~8×“), Serif-Satz-Untertitel mit dunkler Hinterlegung, Formelkarten, Weiß-Blitz-Übergänge, Drahtgitter-Look (Ebene 0 dunkel + Kanten auf Ebene 1), Endkarte mit Fakt + Kommentarfrage + Quellenhinweis. Generator: `templates/build_overlays.py`.
- Fakten vor dem Bauen prüfen und falsche Angaben aus Prompts weglassen (z. B. „21 % weniger Luftdruck“ ≈ 2.000 m Höhe, nicht 3.000 m).

## Checkliste – gut vs. schwach (jede Idee 0/1 bewerten)

| Kriterium | Gut | Schwach |
|---|---|---|
| Regel gilt für die ganze Stadt, mit Geheimnis/Gefahr | ✅ | ❌ nur persönliche Stimmung |
| Regel in Sekunde 0 als VFX sichtbar | ✅ | ⚠️ |
| System (mehrere Varianten, eine ist gefährlich) | ✅ | ❌ |
| „Aber eines Nachts…“-Wendepunkt | ✅ | ❌ |
| ≥3 Eskalationsstufen | ✅ | ❌ |
| Twist/großer Payoff statt weicher Moral | ✅ | ❌ |
| Kinoreifes Licht, satt, Nacht oder Sonne | ✅ | ❌ grau, flach |
| ≥8 Perspektiven, Schnitt alle 2–3 s, Kamera in Bewegung | ✅ | ❌ statisch, zentriert |
| Detailreiche Welt + Menschenmengen | ✅ | ❌ leere Sets |
| Weiße Ein-Wort-Untertitel mit schwarzer Kontur, unter der Bildmitte | ✅ | ❌ auf der Brust der Figur |
| Stimme ab 0,0 s, ~170 WPM, keine Hintergrundmusik, keine Wasserzeichen | ✅ | ❌ |

**Bei ≤8/11 Punkten: Idee überarbeiten, bevor produziert wird.**

## Video 05 „Alle schreien gleichzeitig“ – Learnings (Cartoon-Menschen)

Vorlage: `videos/05-alle-schreien/` (`makePeople()` = instanzierte Cartoon-Menschen mit Object3D-Skelett, `makeFarCrowd()` für Tausende Hintergrund-Figuren, mehrere Szenen per `rpass.scene`).
- **Stil je nach Wunsch:** Roblox-Klötze (Regel 16) ODER menschliche Cartoon-Figuren (großer Kugelkopf, Kapsel-Glieder, große Augen, Mund als dunkle Ellipse mit Zunge/Zähnen – Schrei = Mund weit auf, Arme hoch, Kopf zurück). Posen: `scream`, `up`, `cover` (Ohren zuhalten), `cup` (Hand am Ohr), `shrug`, `wave`, `sit`.
- **Start in Egoperspektive** ist erlaubt, wenn der Creator es will (statt Luftaufnahme): Kamera auf Kopfhöhe, POV-Hände + Handy mit „REC“ an der Kamera.
- **Mehrere Welten = mehrere `THREE.Scene`s** (Times Square, Weltall, Räume, Landkarte in km, Feld) statt Innenräume unter der Erde; `camera.near` pro Shot setzen (Weltall/Karte 0,1–1), sonst Z-Fighting; nach `s.f()` `camera.updateMatrixWorld(true)` (Kamera hängt in einer Szene).
- **Licht:** Fülllicht an der Kamera max. ~1,6 (sonst weiß überstrahlte Gesichter), Bloom-Threshold 0,92.
- **Sperrzonen** in der Menge um Kamerawege/Helden, sonst steckt die Kamera in Köpfen.
- **SFX über ElevenLabs `sound-generation`** kosten im Free-Plan keine Zeichen → Massenschrei, Tauben, Alarm, Baby/Hund, Donner, Druckwelle. **v3-Stimme kostet mehr als die Zeichenzahl** (1.618 Zeichen → 2.078 verbraucht).
- Zahlen im Untertitel als Ziffern: `text` mit Ziffern, `tts` ausgeschrieben, gleiche Wortanzahl → Overlay-Generator übernimmt die Anzeige-Wörter.

## Video 06 „Sie sehen dich“ – Learnings (Creepy / vierte Wand)

- **Format:** „Was wäre, wenn in dieser Stadt alle …“ → Stimme bricht ab (Stotter-Glitch: letzte Silbe 3× tiefer/leiser, `cut_after` in `skript.json`) → Rauschen → Stromausfall, Gewitter, Regen → alle Figuren drehen die Köpfe (bis 180°) und starren in die Kamera. Figuren sprechen den Zuschauer direkt an („Ich sehe dich. Im Bett. Zwei Uhr nachts.“), Running Line „Du guckst ja immer noch.“, Tafel „ZUSCHAUER“ mit echter Laufzeit („DU 0:33“), CTA „Folg uns doch jetzt mal“ (+FOLGEN-Button). Ende = Anfang (Loop, bricht beim selben Wort ab).
- **Keine Musik**, wenn der Creator sie selbst hinzufügt – nur Stimme + SFX (Regen-Teppich, Donner, Knarzen, Flüstern).
- **ElevenLabs-Kontingent leer:** `sound-generation` kostet doch Zeichen (≈ 25–100 pro Effekt). Ersatz: **Piper** (lokal, `pip install piper-tts`, Modelle von huggingface.co/rhasspy/piper-voices in `tools-shared/piper/`, gitignored). Gut verständlich nur **`de_DE-thorsten-high`**; Figuren über `rubberband` (Pitch 0.84–1.22) + leichtes `aecho` unterscheiden. `mls`, `kerstin` unbrauchbar. Wort-Zeitstempel per faster-whisper `word_timestamps` + difflib-Abgleich (`tools/tts06.py`). Flüster-Effekte aus `thorsten_emotional` (Speaker 7) geschichtet. Wichtige Flüster-Zeilen mit dem Rest-Kontingent (ElevenLabs „Jessica“ `[whispers]`) und wiederverwenden (`"engine": "reuse"`).
- **Klötzchen-Figuren** (`makeBlock`): Pupillen und Kopf folgen der Kamera (`stareUpdate`), Starrer blinzeln nicht, Augen leuchten im Dunkeln leicht. Nahaufnahmen bei Skalierung 1.6 mit Abstand 5–7 (nicht < 4, sonst füllt das Gesicht das Bild). Brillen als Rahmen-Leisten, nie als Vollkästen vor den Augen. Kamerawege nie durch Tafel/Handy-Requisiten (pro Shot ausblenden).

### Video 06 v2 – Learnings (Feedback des Creators)
- **Stimmen klar unterscheidbar:** Jede Figur eine eigene deutsche ElevenLabs-Library-Stimme (vorher hinzufügen: `POST /v1/voices/add/{public_owner_id}/{voice_id}`), jede per Whisper auf Verständlichkeit prüfen. Nie zwei tiefe Männerstimmen nacheinander.
- **Schneller zum Payoff:** Shots max. ~2 s, keine Zeile länger als nötig (Postbote 1 Satz statt 2).
- **Niemand steht still:** Menge läuft von der Kamera weg, Kopf um 180° verdreht (`walkAway`, `overturn 3.14`), Kreis-Laufen in der Top-Down-Szene; nur dichte Massen dürfen stehen (aber schwanken).
- **Outfits mit Details:** Prints auf Brust+Rücken (Canvas-Textur), Ketten, Perlen, Fliege, Hosenstreifen, Risse, weiße Sohlen, Rucksack, Kopfhörer, Cap verkehrt (`tools/parts/v2_outfits.js`).
- **Zweite Welt / Ich-Perspektive:** Stadt in `WebGLRenderTarget` rendern → Textur auf ein realistisches Handy in einem realistischen Jugendzimmer (LED-Streifen, PC mit RGB-Lüftern, Monitor zeigt die Zuschauer-Tafel, Tastatur, Poster, Regen am Fenster), Hände aus Kapseln mit MeshPhysical-Haut. Rauszoom: Kamera startet so, dass der Bildschirm das Bild exakt füllt (D = halbe Bildschirmhöhe / tan(fov/2)). Handy-PointLight weit weg + schwach, sonst glühen die Finger. (`tools/parts/v2_room.js`)

## Video 07 „Atombombe über Berlin“ – Learnings (Neon-Glow + Sachthema)
- **Echte Stadt als Kulisse:** Wahrzeichen nachbauen und im Bild benennen (Fernsehturm mit Kugel + rot-weißer Antenne, Weltzeituhr mit „18:42“, Brandenburger Tor, Karl-Marx-Allee, S-Bahn-Viadukt, Tram, U/S-Schilder). Einheiten in Metern, Figuren `scale ≈ 0.62` (1,86 m).
- **Neon-Glow-Mix:** Klötzchen-Figuren mit `EdgesGeometry`-Konturen (LineBasic, toneMapped false), leuchtende Prints (`emissiveMap`) und Sohlen; Häuser mit emissiver Fenster-Raster-Textur + Neon-Dachkanten (instanziert); Nachthimmel mit Sternen, `logarithmicDepthBuffer` für km-Distanzen (eigene ShaderMaterials brauchen dann die logdepth-Chunks → Helfer `LD()`).
- **Feuerball nicht überbelichten:** HDR-Farben max. ~2.3 (weiß) / 1.5 (orange), Glow-Sprite klein und schwach, Bloom-Threshold bei Feuer 0.92 – sonst ist das ganze Bild weiß. Himmel-Horizont an die Nebelfarbe angleichen (sonst harte Kante).
- **Menschen ohne Clipping:** Wege als Hin-und-Her-Strecken, vor dem Platzieren über alle sichtbaren Zeitpunkte gegen Hindernis-Kreise UND alle anderen Wege geprüft (`fits()`); jede Figur eigenes Aussehen (`randomLook`) und eigene Geste (Handy, Telefonieren, Kaffee, Hund, Fahrrad, Joggen, Selfie, Gitarre, Tanzen, Gespräch).
- **Sachfakten (800 kt, niedrige Luftexplosion):** Feuerball ~1,9 km, 5 km schwere Druckschäden, 11 km Verbrennungen, 15 km Glasbruch, Pilz ~20 km, Druckwelle in 15 km nach ~40 s. Gewalt nur andeuten (Silhouetten, Hände vor Augen, Weißblende), am Ende ein echter Schutz-Tipp (nicht ans Fenster, hinlegen) – gibt Mehrwert statt nur Schock.
- **Karten-Szenen:** eigene `Scene` mit Canvas-Karte (1 Einheit = 1 km bzw. 10 km), wachsende Neon-Ringe mit km-Labels, Deutschlandkarte aus Lon/Lat-Polygon.
- **Ende mit Abo-Aufforderung** + Ankündigung des nächsten Teils („Im nächsten Video: …“) und Abonnieren-Button mit Tipp-Hand.

## Feste Vorgaben ab Video 08 („Kreuzfahrtschiff“) – gelten für ALLE weiteren Videos

1. **SFX extrem leise** („zum allerletzten Mal“): `mix_audio.py` mit `ABSTAND 24`, `SPITZE 12`, `MIN 20` (Kontrolle: min ≥ 20 dB). SFX-`data-volume` nur 0,05–0,14. Im Zweifel Effekte weglassen statt lauter machen.
2. **Erzähler = Jugendlicher mit Slang**: kurze, freche Sätze („wie ein Psycho“, „null Chance“, „richtig eng“), und **„Digger“ in fast jedem Satz** (am Anfang, mittendrin oder am Ende) – das ist das Markenzeichen des Kanals. „Digger“ in den Untertiteln farbig hervorheben (ROT-Liste).
3. **Viel mehr zufällige Emotion**: `eleven_v3`, Erzähler-`stability 0.0`, viele wechselnde Audio-Tags pro Satz (`[panicked]`, `[shouting]`, `[laughs]`, `[whispers]`, `[shocked]`, `[desperate]`, `[excited]`); Figuren `stability 0.5`.
4. **Ego-Perspektive lange und oft** (POV-Arme an der Kamera, Wellen/Untertauchen) + HUD-Elemente wie eine **Lebensleiste oben links** (`build_info.py`).
5. Meme-Figuren (z. B. Tung Tung Tung Sahur) als eigene Klötzchen-/Holz-Parodie nachbauen, nach Referenzbild (Holzstamm, Glupschaugen, dünne Arme/Beine, Schläger).

Technik-Learnings Video 08: Meer = Polar-Gitter (512 Segmente) mit GPU-Wellen + identischer CPU-Funktion `waveH` (für Schwimmer, Ring, Kamera); Schaum mit weichem Value-Noise (kein `floor`-Hash → sonst Pixelrauschen); `camFill` im POV aus (Glanzfleck auf dem Wasser); Hochkant-Bild ist schmal → POV-Arme nach innen drehen; Suchscheinwerfer-Kreis als additive Scheibe auf dem Wasser.

## Neuer Standard ab Video 11 v3 (Referenz-TikTok des Creators)

- **Untertitel:** immer nur **EIN Wort**, Farbe **#e3fd06** (gelbgrün), Schrift **Montserrat Black** (`assets/fonts/Montserrat900.woff2`, aus npm `@fontsource/montserrat`), dicke schwarze Kontur (16 px) + Schatten, Mitte bei ~74 % Bildhöhe (`top 1330px`, Höhe 190). Pop: Scale 0,15 → 1,22 (0,07 s) → 1 (0,07 s). Lange Wörter per Schriftgröße auf 960 px begrenzen. Vorlage: `videos/11-letzter-mann/tools/build_overlays.py`.
- **Stimme „sped-up“:** in `build_voice.py` `PITCH 1.25` (asetrate, ≈ +3,9 Halbtöne) und `TEMPO2 1.04` (atempo), Pausen ×0,6, `CAP 0.15`. Ergebnis ≈ 15,5 Zeichen/s (Referenz 13,9), Grundton-Median ≈ 235 Hz (Referenz 216 Hz).

## 2D-Storytime-Stil (ab Video 12 „Superkräfte“)

Vorlage: `videos/12-superkraefte/` – eigene Canvas-2D-Engine statt Three.js (`tools/parts/p1_core.js` … `p4_shots.js`, zusammengesetzt mit `tools/build_film.sh`).
- **Look:** dicke dunkelbraune Konturen (`#3b1d16`), die mit 12 fps leicht „zittern“ (Line-Boil), flache matte Farben, große Augen mit blauer Iris, kleine ovale Nase, Topfschnitt-Haare. Figuren-Designs fest in `CAST`, Statisten in `EXTRA`.
- **Rig:** `pose({...})` + `drawChar(c, CAST.name)`: Arme/Beine als Winkel, Gesicht (`mo`, `smile`, `brow`, `eyeS`, `look`, `teeth`, `sweat`), `vis` 0 = unsichtbar (nur Kleidung). Hilfen: `walkPose`, `runPose`, `idle`, Sitzen mit `thigh: 0.3` + `sitY()`.
- **Ego-Perspektive:** `povHands(t, { mode: "walk" | "run" | "sneak" | "gun" | "idle", sleeve, pattern })`.
- **Kamera:** `camFace(x, kopfY, z, bildschirmY)` setzt Gesichter ins obere Drittel; Reißschwenks über `{ whip: ±1 }` am Shot.
- **Untertitel:** hellblau `#a9dcff`, Nunito Black, dunkle Kontur, max. 3 Wörter, Wort-Pop; Namen über Zitaten, 💭 bei Gedanken.
- Schnelltest ohne HyperFrames: Projekt per `python3 -m http.server` ausliefern und Einzelbilder per Playwright mit `window.renderAt(t)` aufnehmen.

## Wiederkehrender Charakter: Günther (Video 24–31; ab Video 32 NICHT mehr verwenden)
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

## Neuer Standard ab Video 32 „Geld plötzlich nichts wert“ (Vorgabe des Creators)
- **Publikum (ab Video 34): nicht nur Ältere** – coole Wow-Themen für alle (Weltall, Extremsituationen, Alltags-POV wie „du stehst im Tor“), sachlicher Erzähler mit Humor, kein Meme-Slang.
- **Günther fällt weg** (kein wiederkehrender Opa mehr).
- **Minimalistischer Bildschirm:** nur ein HUD-Zähler oben (Video-17-Stil) und höchstens 1–2 „WUSSTEST DU?“-Karten pro Video, oft gar keine.
- **Stil wie Video 17 „Sonne explodiert“:** 2D-Canvas-Zeichenstil (`videos/17-sonne/tools/parts/p1–p3`), sehr viel **Ich-Perspektive** (POV-Hände mit Handy, Geld, Waren), ein laufender Zähler als Fortschritt.
- **Untertitel (ab Video 35): immer genau EIN Wort**, Wort für Wort nacheinander mit Pop (Scale 0,35→1, back.out), weiß, **dicke schwarze Kontur** (`-webkit-text-stroke: 30px`, paint-order stroke) + Schatten, 116 px (lange Wörter kleiner). Vorlage: `videos/35-everest/tools/build_overlays.py`.
- Hook bleibt: Flash-Forward + „Was passiert, wenn …?“; Abspann „Plus weg & abonnieren“ + Handles-Karte bleibt.
- Historische Rückblicke in **Sepia** (Canvas-Filter `sepia()`), Rückkehr in die Gegenwart mit Weißblitz. Vorlage: `videos/32-geld-wertlos/tools/parts/p4_shots.js`, `p5_world.js`.

## Vorgaben 2D-Cartoon ab Video 66 (Creator, Dez 2026)

- **Klare Hook + Frage** am Anfang („Was passiert, wenn …?“), die im Laufe des Videos Schritt für Schritt beantwortet wird.
- **Über 1 Minute, aber nicht künstlich strecken**: Länge kommt aus Spannungsaufbau (Eskalation, Wendepunkte), nicht aus Füllsätzen.
- **Alles visuell erklären** (Zahlen als Bild: z. B. Sonnen, die ins Loch gesaugt werden; Pfeile für Kräfte; Zeitlupe/Einfrieren).
- **Alle 1,5–2 s ein neues Bild oder eine sichtbare Veränderung.** Technik in `p4_shots.js` (Video 66): Beat-Kamera im Compositing – jeder Shot wird in Beats à ~1,8 s geteilt, jeder Beat bekommt einen neuen Ausschnitt (Zoom 1 / 1,32 / 1,12 / 1,5 um den Fokuspunkt `FOC[i]`, leichte Drehung, langsame Fahrt) plus kurzen Schnitt-Blitz; dazu echte Unterszenen an Wort-Markern.
- Vorlage: `videos/66-schwarzes-loch/` (Weltraum-Welt `p5_world.js`, `tools/sfx_mix.py` für leise, seltene SFX, `tools/finish.sh` Render + Mix).

## Ruhe im Bild (Kritik des Creators, ab Video 79)

- **Kamera nicht übertreiben:** kein automatischer Neu-Ausschnitt alle 1,8 s. Ein Ausschnitt pro Szene, höchstens 2–4 % langsame Fahrt; Übergänge dezent (Zoom-Stoß ≤ 5 %, kein Drehen, Blitz ≤ 0,15). Neues Bild nur, wenn der Inhalt es verlangt.
- **Einblendungen (comic) müssen ins Bild passen:** max. 80 px, automatisch auf ≤ 880 px Breite verkleinert (`comic()` in `p5_world.js` von Video 79–81 ist die Vorlage). Lieber kurze Wörter.
- **Stimme auf Lücken prüfen:** VoiceStudio verschluckt manchmal kurze Satzfetzen nach Punkt/Doppelpunkt. Kurze Fragmente zu ganzen Sätzen verbinden; nach jeder TTS Whisper-Abgleich mit dem Skript (`vcheck.py`-Prinzip), bei Lücken neuer Seed (`VS_SEED`).
- Untertitel-Kontur (Wunsch des Creators, ab Upgrade 72–78): dünner – `-webkit-text-stroke: 16px` (statt 30px), Schatten `0 5px 0`, Sprecher-Label 6px.

## Running Gag „Piç“ (Wunsch des Creators, ab Video 82 – in JEDEM neuen Video)
- **Ab Video 119:** „Piç“ ist eine **Beleidigung, kein Name** der Figur („dieser Piç von Nachbar“, „Was für ein Piç“). Nicht übertreiben: **genau einmal pro Video**, und zwar **am Anfang als Catcher** (in den ersten Sätzen), nicht erst am Ende. Die Hauptfigur heißt nicht Piç.
- (Früher:) Mindestens einmal pro Video das Wort **„Piç“** einbauen, passend im Satz (z. B. „Warum antwortet dieser eine Piç eigentlich nie?“, „Und dieser Piç von Mücke …“).
- In `skript.json`: `text` mit „Piç“ (Untertitel), `tts` mit **„Pietsch“** → die Stimme spricht es wie „Peach“ (mit Whisper geprüft).
- Nicht als Beleidigung gegen echte Personen oder Gruppen, nur liebevoll-frech gegen Figuren/Dinge im Video.

## Weniger Text im Bild (Vorgabe des Creators, ab Video 90)

- **Keine bunten Comic-Sätze, die das Gesprochene doppelt hinschreiben.** Die Untertitel reichen. Stattdessen echte Visuals: Figuren mit Mimik und Pose, Diagramme (Kurven, Skalen, Balken), Uhren und Timer, Emojis als Bild, kleine Animationen.
- Text im Bild nur, wenn er Teil der Szene ist (Handy-Display, Schild, Zahl auf einer Anzeige).
- **Trotzdem nie leere Bilder:** Jede Szene braucht Hintergrund und Leben (Raum, Figuren, die zuschauen/reagieren). Diagramme z. B. auf einer Tafel im Raum zeigen, nicht auf leerem Farbverlauf.

## Frage auch als Text (Vorgabe des Creators, ab Video 90)

- Die Leitfrage der Folge steht **während sie gesprochen wird** groß im Bild: **kein Kasten**, sondern bunte Schrift oben (y ≈ 270): Lilita One 84 px (volle Schrift `assets/fonts/LilitaFull.woff2` – die alte `LilitaOne.ttf` ist nur ein Teil-Schnitt ohne Kleinbuchstaben!), dicke dunkle Kontur, Farbverlauf je Zeile (gelb/orange, hellblau/blau, …), Wörter poppen nacheinander rein (`frageBanner`/`fq()` in `tools/gen/fq.js`; Schrift in `film.html`, `preview.html` und `ready$` laden).
- Für Mythen-Folgen steht der Mythos selbst als Frage da (z. B. „Verschluckst du im Schlaf 8 Spinnen im Jahr?“).
- Schnell zur Sache: keine Umwege (z. B. Meme-Zahlen widerlegen) vor dem eigentlichen Vergleich. Bei Schmerz-/Vergleichsfolgen die Aktion (z. B. den Tritt) direkt als Intro zeigen.

## Knete-Cartoon-Look für 3D-Figuren (Wunsch des Creators, ab Video 120 v3)

- Referenz: Vinyl-/Knete-Spielzeugfiguren („Dieter“-Videos): **großer Kopf** (`neck.scale` 1.32, per `o.headScale`), **riesige glänzende Kulleraugen** (weiße Augäpfel, fast ganz schwarze Pupille, 2 weiße Glanzpunkte), **dicke buschige Brauen**, **Knubbelnase**, **Bartstoppeln** (flache braune Punkte, `o.stubble`), **blaue Schweißtropfen** bei Angst/Schock, glatte leicht glänzende Materialien (Haut roughness 0.42, Kleidung 0.55–0.6).
- Animation: ständiges leichtes **Squash & Stretch** (Atmen), Kopf wackelt beim Sprechen, Zittern bei Angst – alles in `faceUpdate()` (`videos/120-vietnam/tools/parts/p2_people.js`).
- Achtung: größere Köpfe → Kamerawege und enge Räume neu prüfen (Kopf ragt in Kamera/Decke). Liegende Figuren mit `neck.scale = 1`, `show()` setzt die Kopfgröße jedes Frame zurück.
- **Piç wieder erlaubt (ab 120 v3):** einmal am Anfang als Catcher, dazu sparsam **Jugendsprache** („Digga“, „Bro“, „komplett krank“, „einfach wild“).

## Roulette-Intro (Wunsch des Creators, ab Video 124 – in JEDEM neuen Video)
Referenz: „Diktator-Roulette“ (Clip des Creators, Dez 2026). Ablauf der ersten ~10 s:
1. **0–6 s Roulette:** Titel oben „<THEMA> ROULETTE“ (weiß + rot, fett). Darunter läuft eine Reihe von 10–15 Optionen (Figuren in Käfigen/Kästen mit Namensschild) seitlich durchs Bild, rote Mittellinie als Zeiger. Erst sehr schnell (Motion Blur), dann abbremsen, kurz zwischen zwei Optionen „wackeln“, auf einer stoppen. Tick-Sound pro Option, Spannungs-Riser. Erzähler sagt dazu den Hook („Heute Nacht ist … ausgebrochen. Ab jetzt …“) – die Zuschauer bleiben, um zu sehen, worauf es landet.
2. **Treffer = krasse Reaktion:** Stempel (z. B. „AUSGEBROCHEN“), Käfig/Kasten platzt auf, Flash + Shake + Impact-Sound, harter Push-in auf die Figur.
3. **Reveal:** Name groß ausgerufen (gelb/rot, z. B. „MAO ZEDONG!“), Figur mit leuchtenden Augen/Effekt, ein Punchline-Satz in Jugendsprache („Du bist deep fried.“).
4. Dann Orts-/Zeitkarte („Peking, Juni 1966“) und das eigentliche Video.
Die Optionen müssen zum Thema passen (z. B. Fallen, Rätsel, Orte); das gewählte Ergebnis ist das Thema des Videos.

## Stimme klar + wenig Jugendsprache (Creator, ab Video 124)
- Sätze dürfen sich nie überlagern, Pausen müssen hörbar bleiben: VoiceStudio `SPD=1.3`, `VS_MAXGAP=0.55` (statt 1.45 / 0.35).
- **Viel weniger Jugendwörter**: höchstens „Piç“ einmal am Anfang (tts „Pietsch“), sonst normale Sprache. Englische Slangwörter (crashout, Crush, cooked …) vermeiden – die Stimme spricht sie falsch aus.

## Spannungsaufbau für TikTok (Creator, ab Video 124)
- Früh eine **offene Frage** pflanzen („Aber gleich merkst du: Nicht alles ist …“), die erst am Ende aufgelöst wird.
- In der Mitte ein **Störsignal** (Geräusch, Bewegung, „Irgendwer bewegt sich.“) → Fehlalarm → Spannung bleibt.
- Am Ende ein **Twist**, der den Anfang umdreht (z. B. der Sitznachbar war nie eingefroren), dann Kommentarfrage + Loop-Satz, der den Twist weiterträgt.
- Roulette: Schrei-SFX beim Aufplatzen (`tools/roulette/assets/scream.mp3`), Vitrinen groß (Strip `scale(1.8)`), damit unten nicht viel leer bleibt.

## Bildqualität (Creator, ab Video 124: „alles high, gute Schatten“)
- Composer mit MSAA-Rendertarget (`samples: 4`), Schattenkarte 4096, Key-Licht warm + kühles Fill + Rimlight von hinten, weiche Kontaktschatten unter Figuren/Möbeln, leichte S-Kurve im Grade.

## Länge (Vorgabe des Creators, ab Video 125)
- Gesamtlänge **1:00–1:30 min inkl. Roulette-Intro** (~9 s) → Film 50–80 s, Skript **~170–200 Wörter**. Längere Videos wirken gestreckt und langweilig.
- Kürzen statt schneller sprechen: kurze Sätze, Jahreszahlen sparsam (gesprochen sehr lang).
- **Schlichte Storyline mit rotem Faden**: eine Hauptidee (z. B. der Marie-Moment), keine Nebenhandlungen (Pausenverkauf etc. streichen). Jeder Satz treibt die Geschichte voran, max. 1:30 → man bleibt dran und will weiterschauen.
- Lustige Kernszene so früh wie möglich (spätestens nach ~15 s).
- Animationen immer sauber und flüssig: Posen weich überblenden (smooth über 0,2–0,4 s), keine harten Sprünge; Schnipsen mit Hand-Flick + Lichtring.
- Gesichter: Iris + Pupille, kein Stoppel-Punkte-Bart, Bart aus vielen kleinen Locken am Kinn (Mund frei), Glatze mit Lockenkranz hinten.
- Klassen-Uhr/Klingel nur kurz beim Szenenwechsel, nie als Dauerschleife.
- **Mindestens 1:00 min** inkl. Intro (Vorgabe des Creators) – nie kürzer.
- **Mythos-Videos müssen NICHT mit „Mythos-Check“ anfangen** (neue Vorgabe des Creators). Direkt mit einem starken Hook starten, z. B. einer Szene oder Aussage, die den Mythos zeigt.
- **Kein Dauer-Hüpfen:** Figuren nicht ständig springen/zappeln lassen – Hüpfer nur an passenden Momenten (Freude, Schmerz, Schreck).
