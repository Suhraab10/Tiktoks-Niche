---
name: 3d-story-feedback
description: Gesammeltes Feedback des Creators zu den 3D-Story-Videos (Zack-D.-Films-Stil). VOR JEDEM neuen 3D-Story-Video komplett lesen. Nach JEDEM Feedback des Creators sofort einen Eintrag ergänzen. Hat Vorrang vor dem Skill `3d-story`.
---

# Feedback-Log 3D-Stories

## So wird dieser Skill benutzt

- **Vor jedem neuen Video:** diese Datei **komplett** lesen, alle Punkte unter „Gültige Regeln“ beachten.
- **Bei jedem Feedback des Creators** (Lob, Kritik, Wunsch): sofort hier eintragen, mit Datum, Video und Originalwortlaut in Kurzform. Wird daraus eine dauerhafte Regel, auch unter „Gültige Regeln“ ergänzen. Widerspricht neues Feedback einer alten Regel, gilt das neue; die alte Regel durchstreichen (`~~…~~`), nicht löschen.
- Danach committen und pushen.

## Gültige Regeln (aus Feedback)

- Stimme ruhig, sauber und flüssig, nicht robotisch: ganzes Skript am Stück erzeugen, kein `emph.py`, kein `atempo`. (15.12., Stickman-Kanal)
- Hintergrundgeräusche und SFX leise, kurz und selten. Der Creator ärgert sich sehr, wenn sie zu laut, zu lang oder zu oft sind. (15.12., Stickman-Kanal)
- Standard-Stimme bis auf Weiteres: VoiceStudio „Junge-Standard“ `cab3806c`. Alternative: „Eigene-Stimme-2“ `6154db02` (eigene Aufnahme des Creators). (15.12.)
- Videos immer mindestens 1 Minute. (15.12.)
- Shader nicht vergessen, alles High Quality (PBR, Haut-SSS, Haare, Stoffe). (15.12.)
- Personen müssen Gegenstände richtig halten (Finger umschließen, kein Schweben oder Durchdringen). (15.12.)
- Zu kurz für 1 Minute → mehrere Zeitstufen einbauen (Tag 1, nach drei Tagen, nach einer Woche, nach einem Monat), damit die Spannung bis zum Ende hält. (15.12.)
- **Erster Frame = der Mensch** (die Szene mit der Person, um die es geht), nie ein Organ oder Röntgenbild. (16.12.)
- **Kinderfreundlich:** keine ekligen Nahaufnahmen (Kot, After, Blut, Parasiten in Großaufnahme); Fakten mild formulieren. (16.12.)
- **Wenig Innenansichten:** höchstens ein Viertel der Shots im Körperinneren; Rest außen: Person, Alltag, Röntgen-/Glas-Körper, Tiere, Orte. (16.12.)
- **Hintergrund schön hellblau** (Wände, Studio-Hintergründe, Welt-Farbe ≈ RGB 0.42/0.66/0.92) statt Schwarz/Beige. (16.12.)
- **Fahrten statt Standbilder:** jeder Shot ist eine echte Blender-Animation (Kamerafahrt, Objekte bewegen sich), kein Ken-Burns auf Standbildern. (16.12.)

## Verlauf

| Datum | Video | Feedback (Kurzform) | Umgesetzt als |
|---|---|---|---|
| 15.12.2026 | – (Start) | Neue Nische 3D-Stories im Stil von Zack D. Films, Stickman-Kanal beendet. Regeln: Frage als erster Satz ohne Twist, jeder Halbsatz ein Bild, alle 1–2 s neues Bild, nur echte Fälle mit Quellen, Blender + HyperFrames, wenige leise SFX, kein fremdes Material, erst Skript + Standbilder, dann nach OK das Video. | Skill `3d-story` angelegt |
| 15.12.2026 | – | „Vergiss nicht die Shader, High Quality, Personen sollen die Sachen richtig halten. Unter 1 Minute → Stufen: Tag 1, nach drei Tagen, nach einer Woche/einem Monat.“ | Regeln 11–13 in `3d-story` |
| 16.12.2026 | Video 01 | „Ich meine die Idee: So setzt sich ein Bandwurm in deinen Körper.“ – Ideen-Nummern beziehen sich auf die 20er-Themenliste; Erklär-Themen (Körper, Natur) sind erlaubt, wenn die Fakten belegt sind. | Violet Jessop als Entwurf beiseite, Video 01 = Bandwurm |
| 16.12.2026 | Video 01 | „Was laberst du mit Tatar und weißer Blase, es geht doch um Bandwurm.“ – Das Thema gehört direkt in die Hook-Frage; keine verrätselten Umschreibungen oder Fachwörter (Finne) statt des Themas. | Hook: „Wie setzt sich ein Bandwurm in deinem Körper fest?“, Finne → Larve |
| 16.12.2026 | Video 01 | „Viel zu viele Bandwurm-Shots von innen im Körper und zu wenig visuelle Animationen. Die Anfangsszene soll die sein, wo der Mensch ist, auch der erste Frame. Kinderfreundlicher, nicht so viele eklige Shots. Zu viele Standbilder, wenig Fahrten.“ | Regeln oben; Video 01 neu: Animationen statt Stills, Mensch-Szene zuerst, Innen-Shots reduziert, After-Zeile entschärft |
| 16.12.2026 | Video 01 | „Mach den Hintergrund schöner hellblau.“ | Wände/Welt in allen Außen-Szenen hellblau, Röntgen-Hintergrund heller blau |
