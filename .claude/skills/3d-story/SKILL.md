---
name: 3d-story
description: Deutsche Faceless-TikToks „3D-Stories“ im Stil von Zack D. Films – kuriose WAHRE Fälle, realistische 3D-Animation (Blender), ruhige Erzählstimme, Schnitt/Untertitel/Ton mit HyperFrames. Nutze diesen Skill für jedes neue Video, Skript, jede Themenrecherche oder Shotliste in dieser Nische. Vorher IMMER zuerst den Skill `3d-story-feedback` komplett lesen.
---

# 3D-Stories (Stil: Zack D. Films) – Regeln

**Vor jedem neuen Video:** zuerst `.claude/skills/3d-story-feedback/SKILL.md` komplett lesen. Das Feedback dort hat Vorrang vor diesem Skill.
Mit dem Creator immer **Deutsch** und kurz sprechen.

## Feste Regeln des Creators (gelten ab Video 1)

1. **Länge:** mindestens 60 s, Ziel 62–75 s. Unter 60 s wird nicht geliefert.
2. **Erster Satz:** eine **konkrete, kuriose Frage zum Fall**. Sie verrät **nie** den Twist.
   - ✅ „Kann man ein Restaurant verklagen, weil in ‚Boneless Wings‘ ein Knochen war?“
   - ❌ „Ein Mann verlor vor Gericht, weil Boneless Wings Knochen haben dürfen.“ (verrät den Twist)
3. **Jeder Halbsatz bekommt ein eigenes Bild**, das genau zeigt, was die Stimme gerade sagt. **Alle 1–2 s ein neues Bild.**
4. **Nur echte Fälle.** Jede Tatsache per Websuche prüfen, **mindestens 2 unabhängige Quellen**. Quellen in `videos3d/<slug>/quellen.md` speichern: Link, Titel, Datum, welche Aussage die Quelle belegt. Unsicheres wird weggelassen oder als „laut Bericht …“ formuliert. Keine erfundenen Zahlen oder Zitate.
5. **Werkzeuge:** 3D-Szenen in **Blender**, Schnitt, Untertitel und Ton in **HyperFrames**.
6. **Wenige, leise Soundeffekte**, die genau zum Bild passen. Siehe Abschnitt „Ton“.
7. **Stil übernehmen, aber keine fremden Inhalte:** keine Logos, kein „Zack D Films“-Schriftzug, keine fremden Figuren, Texte, Ausschnitte oder Musik. Eigene Requisiten, eigene Markennamen (z. B. erfundenes Restaurant), eigene Schilder.
8. **Ablauf mit Freigabe:** zuerst **Skript + Quellen** zeigen, dann **ein paar Standbilder** (4–6 Key-Shots aus Blender). Das **ganze Video erst nach dem OK** des Creators rendern.
9. **Fehlt ein Programm oder ein Zugang** (GPU, Figuren-Assets, API-Schlüssel …): dem Creator **Schritt für Schritt** sagen, was er einrichten muss. Nicht still umgehen, nichts kaufen oder aktivieren ohne Zustimmung.
10. Jedes Feedback des Creators sofort im Skill `3d-story-feedback` eintragen.
11. **High Quality, Shader nie vergessen:** jedes Material ist ein echter PBR-Shader (Principled BSDF mit Base Color, Roughness, Normal/Bump, ggf. Metallic). Haut mit Subsurface Scattering und Poren-Bump, Augen mit Glanz und Feuchtigkeit, Haare mit Anisotropie, Stoff mit Webmuster/Fussel, Metall/Glas mit Reflexion. Kein Objekt bleibt im grauen Standard-Material. EEVEE: Raytracing an, weiche Schatten, Ambient Occlusion, leichter Bloom, Volumetrie bei Nebel/Licht, AgX-Farbmanagement, ausreichend Samples (≥ 64).
12. **Figuren halten Dinge richtig:** Finger umschließen das Objekt (jedes Fingerglied gebogen), das Objekt ist an den Hand-Knochen geparented, kein Schweben, kein Durchdringen (Hand nicht durch Glas, Waffe nicht durch Ärmel). Greifen/Ablegen mit IK-Constraints animieren. In jedem Standbild Hände und Kontaktpunkte prüfen.
13. **Unter 1 Minute? Zeitstufen einbauen:** statt Füllsätzen eine Zeitleiste erzählen – „Tag 1 … nach drei Tagen … nach einer Woche … nach einem Monat …“ – jede Stufe mit eigenem Bild und einer neuen, größeren Folge. Das hält die Spannung bis zum Ende.

## Gemessene Werte der Referenz (4 Videos, 576×1024, 29,97 fps, Englisch)

Gemessen mit ffmpeg, numpy und Whisper. Rohdaten: `references/messwerte.md`.

| Wert | r1 Präsident | r2 Boneless | r3 Graben | r4 Hurrikan | → Regel für uns |
|---|---|---|---|---|---|
| Inhalt bis Endkarte | 33,2 s | 37,8 s | 35,5 s | 36,0 s | wir: ≥ 60 s |
| erstes Wort | 0,00 s | 0,00 s | 0,00 s | 0,00 s | Stimme startet bei 0,0 s |
| Wörter | 95 | 100 | 109 | 92 | wir: 155–185 Wörter |
| Sprechtempo | 175 W/min | 162 | 188 | 156 | Deutsch: 150–165 W/min |
| längste Sprechpause | 0,50 s | 0,48 | 0,44 | 0,52 | max. 0,5 s |
| Pausen > 0,4 s | 3 | 5 | 1 | 1 | höchstens 1 pro 10 s |
| Bildwechsel pro s | 0,72 | 0,98 | 0,76 | 0,81 | ≈ 0,8–1,0 pro s |
| Abstand Bildwechsel (Median) | 1,2 s | 0,6 s | 0,65 s | 0,8 s | 0,6–1,5 s, max. 5 s |
| Helligkeit (0–255) | 76 | 124 | 66 | 77 | Story/Drama 65–80, Comedy/Gericht 110–125 |
| Sättigung | 0,40 | 0,40 | 0,56 | 0,31 | 0,3–0,55, nie grau |
| Stimme zu Hintergrund (in Pausen) | 8,1 dB | 7,5 dB | 6,6 dB | 7,0 dB | wir: Hintergrund ≥ 15 dB leiser (Creator-Wunsch) |
| Nachlauf nach letztem Wort | 0,56 s | 0,69 | 0,54 | 0,52 | 0,5–0,7 s, dann hart Ende |
| Gesamtlautheit | −8,0 LUFS | −10,7 | −11,9 | −11,1 | Endmix −14 LUFS |

## Aufbau (Sekunde für Sekunde, aus der Referenz abgeleitet)

Die Referenz springt **mitten in die Handlung** (r1 „She shot a gun at the president, but missed.“, r4 „He dove in, knowing alligators … were swimming below him“). Wir ersetzen das durch die Pflicht-Frage, behalten aber das Tempo.

| Zeit (bei 65 s) | Beat | Inhalt |
|---|---|---|
| 0–3 s | **Hook-Frage** | konkrete, kuriose Frage zum Fall + stärkstes Bild (Action oder Detail). Kein Vorspann, kein Titel. |
| 3–8 s | **Mitten rein** | der dramatischste Moment in kurzen Halbsätzen („Er biss in einen Boneless Wing – und etwas stimmte nicht.“) |
| 8–20 s | **Rückblende / Kontext** | „Denn …“ / „Kurz davor …“: wer, wo, wann, mit echten Zahlen und Daten |
| 20–45 s | **Eskalation** | 3–4 Stufen, jede größer; Ursache → Folge → Folge. Zu kurz? Zeitstufen (Tag 1 → 3 Tage → 1 Woche → 1 Monat), Regel 13 |
| 45–58 s | **Wendung** | „Aber …“: das Unerwartete (Gericht entscheidet anders, Held wird verstoßen …) |
| 58–65 s | **Ironie-Schlusssatz** | Ein Satz, der den Fall neu einordnet (r1: „… mit dem Dankesbrief noch gerahmt an der Wand.“). Kein „Folgt mir“, keine Moral, keine Frage zum Schluss. Nachlauf 0,5–0,7 s, dann Schwarz. |

Spannung hält die Referenz durch: Verbindungswörter am Satzanfang („Aber“, „Und als“, „Später“, „Also“, „Doch“), offene Halbsätze, die über einen Schnitt weiterlaufen, konkrete Zahlen („17 Leben“, „nach zwei Stunden“) und einen Schluss, der zum Anfang zurückkehrt.

## Skript-Regeln

- Kurze Hauptsätze, gesprochene Sprache, Präteritum. Jeder Halbsatz ist eine Bild-Einheit (2–6 Wörter).
- Zahlen ausschreiben, so wie sie gesprochen werden („siebzehn“). Daten und Orte nennen.
- Keine Meta-Hinweise („in diesem Video“), kein Call-to-Action im gesprochenen Text.
- Format von `skript.json`: Liste von Halbsätzen `{text, bild, kamera, sfx, quelle}`. `quelle` verweist auf einen Eintrag in `quellen.md`.

## Bildsprache (aus den Kontaktbögen)

- **Look:** realistisch-stilisierte 3D-Figuren (große ausdrucksstarke Gesichter, Hautporen, Haare, Stoffe), filmisches Licht, leichte Unschärfe im Hintergrund, Partikel (Staub, Regen, Dampf).
- **Einstellungen im Wechsel:** extreme Nahaufnahme (Gesicht, Hand, Objekt), Insert (Brief, Zeitung, Kalender „10. JULI“, Speisekarte), Halbtotale mit Figur, Totale (Straße, Flutgebiet), Untersicht, POV, **Schnittbild/Röntgen** (Hals mit Knochen, Erdschichten, Tier-Anatomie).
- **Kamera:** fast immer in Bewegung (langsamer Push-in, Orbit, Kranfahrt, Folgefahrt); Detail → Weit → Detail.
- **Grafik im Bild (sparsam):** gelb umrandete Sprechblase, grüne Pfeile mit Maß („6 m“, „35 km“), eigene Zeitungs-Schlagzeile. Immer auf Deutsch.
- **Licht:** Drama = dunkle Umgebung mit warmem Key-Light (Helligkeit 65–80); Alltag/Gericht = helle, saubere Räume mit kräftigem Blau oder Türkis (110–125); Lava/Feuer = sehr gesättigt.
- Figuren bleiben im ganzen Video gleich (Kleidung, Haare, Gesicht).
- Format **1080×1920, 30 fps**; Köpfe im oberen Drittel bis zur Mitte, unteres Viertel frei für Untertitel.

## Untertitel (gemessen)

- **1–3 Wörter** gleichzeitig, Wort für Wort synchron zur Stimme, kleingeschrieben wie gesprochen.
- **Weiß**, fette serifenlose Schrift, **weicher dunkler Schatten**, **keine Box, keine Kontur**.
- Horizontal mittig; Grundlinie bei **≈ 80 % Bildhöhe** (gemessen y 784–829 von 1024 → bei 1920: **y ≈ 1470–1555**).
- Versalhöhe ≈ 2,7 % der Bildhöhe (27 px von 1024 → **≈ 52 px bei 1920**, Schriftgröße ≈ 72 px).
- Keine Emojis, keine Farbwechsel (anders als beim Stickman-Kanal).

## Stimme

- **Ruhige Erzählstimme**, ein Sprecher, gleichmäßig, mittlere Lage, kein Schreien, keine Effekte.
- VoiceStudio lokal (kostenlos), ganzes Skript **am Stück** erzeugen (`tools/vs_full.py tts`, Wortzeiten per Whisper), `speed 1.1`, `num_step 32`. **Kein** `emph.py`, **kein** `atempo` (klingt robotisch).
- Standard-Stimme: die, die der Creator zuletzt bestätigt hat (siehe Feedback-Skill). ElevenLabs nur nach ausdrücklicher Zustimmung, da es Credits kostet.

## Ton

- Referenz: durchgehender leiser Klangteppich ca. 7 dB unter der Stimme. **Für uns gilt:** Hintergrund **≥ 15 dB** unter der Stimme. Nur leiser Raumton passend zum Ort (Wind, Regen, Raum), **keine Musik**, solange der Creator nichts anderes sagt.
- **Wenige SFX:** höchstens 1 pro 4 s, nur auf sichtbare Aktionen (Biss, Schuss, Tür, Platschen), Länge ≤ 0,8 s, **≥ 12 dB unter der Stimme**.
- Endmix: −14 LUFS, Stimme immer klar vorn.

## Produktion

1. **Recherche:** Fall per Websuche prüfen → `quellen.md` (≥ 2 Quellen pro Kernaussage).
2. **Skript** (Frage zuerst, 155–185 Wörter) → dem Creator zeigen.
3. **Shotliste:** pro Halbsatz ein Bild (Zeit, Einstellung, Kamera, Licht, Figuren, SFX).
4. **Blender** (`/root/blender-venv/bin/python`, bpy 5.3.1, nur **EEVEE**, kein Cycles, keine GPU, 4 CPU-Kerne; Testbild 540×960 ≈ 32 s): Szenen per Python-Skript in `videos3d/<slug>/blender/`. **Standbilder** von 4–6 Key-Shots → dem Creator zeigen → **auf OK warten**.
5. Nach dem OK: Shots als Bildsequenzen rendern → **HyperFrames**: Schnitt auf die Wortzeiten, Untertitel, SFX, Endmix → `downloads/<slug>.mp4`.
6. Kontaktbogen (1 Bild/s) prüfen: kein Shot länger als 5 s, kein Bild ohne Bezug zum Gesagten, Untertitel lesbar.
7. Commit + Push.

## Bekannte Lücken (dem Creator Schritt für Schritt erklären, wenn sie stören)

- **Rechenzeit:** EEVEE läuft hier ohne GPU. 65 s × 30 fps ≈ 1.950 Bilder dauern auf der CPU viele Stunden. Abhilfe: GPU-Umgebung oder Rendern auf dem Rechner des Creators.
- **Realistische Figuren:** Blender bringt keine fertigen Menschen mit. Möglich: selbst gebaute stilisierte Figuren, oder der Creator richtet freie Assets ein (z. B. MPFB/MakeHuman-Add-on, Mixamo-Animationen mit eigenem Login).

## Blender-Learnings (Video 01 Bandwurm)

- Gemeinsame Helfer: `videos3d/lib.py` (`setup`, `mat` = PBR mit Bump, `cam`, `light`, `human` = MPFB-Figur mit SSS-Haut/Augen/Brauen/Kleidung/Rig, `grip`/`attach` fürs Halten, `grid_mesh`/`tube` für organische Formen).
- **Halten:** Arm per IK (`lowerarm02.R`, chain 4, Pol nach unten außen), Ziel relativ zum Kopfknochen; Objekt-Weltlage aus Handfläche → Zielpunkt berechnen, ans Knochen-Parent hängen, Griffpunkt auf dem Stiel (nicht an der Spitze). Kamera von der Gegenseite, damit die Hand nicht das Gesicht verdeckt.
- **Organisch statt Primitive:** Darm/Wurm/Kopf als parametrische Meshes (Ringfalten, Saugnapf-Mulden mit Wulst), Zotten als numpy-Mesh (Partikel-Instanzen zeigten in die Wand). Parallel-Transport-Rahmen bei Schläuchen, sonst verdreht.
- **Röntgen-Look (Zack-Stil):** Körper = Transparent/Emission-Mix über Fresnel (bläulich), BLENDED; Organe halbtransparent mit SSS; Wurm leicht leuchtend; ohne Tiefenschärfe.
- MPFB-Falle: Augenfarbe nur auf `high-poly`/`low-poly`-Mesh setzen (sonst überschreibt man Brauen-/Wimperntexturen).
- Zeiten (CPU): Vorschau 540×960/16 Samples ≈ 40–70 s; Endbild 1080×1920/64 ≈ 4–5 min.
