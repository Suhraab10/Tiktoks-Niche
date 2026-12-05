# Stil-Analyse + Prompt: „Low-Poly Golden Hour POV“ (Referenz: Tsunami-Kreuzfahrt-Video)

## Was den Look ausmacht
1. **Low-Poly-3D, flach schattiert:** Alles besteht aus wenigen Flächen: Quader-Menschen ohne Gesichter, Kegel-Sonnenschirme, Kasten-Liegen. Keine Texturen außer einfachen Holzdielen und Fensterreihen.
2. **Warmes, tiefes Sonnenlicht:** Die Sonne steht spät am Nachmittag. Die Schatten sind lang, weich und schräg (Palmen, Schirme). Der Himmel ist kräftig blau und läuft am Horizont in cremig-pfirsichfarbenen Dunst aus.
3. **Tilt-Shift / Tiefenunschärfe:** Oberer und unterer Bildrand sind unscharf, die Mitte ist scharf. Dadurch wirkt die Welt wie eine kleine Modell-Landschaft.
4. **Gedeckte Pastell-Palette:** Navy- und Teal-Polster, Off-White-Aufbauten, warmes Holz, Türkis-Pool, grau-beiges Deck. Kräftig ist nur das Türkis von Wasser und Welle.
5. **Ich-Perspektive auf Augenhöhe (1,6 m):** ruhiges Gehen mit leichtem Wippen, Kopfdrehungen nach links und rechts, nie Schnitte, sondern ein durchgehender Blick.
6. **Dunst/Fog** in der Ferne, weiche, unscharfe Wolken.
7. **Datenzähler** als ruhiges HUD (Meerestiefe → Entfernung → Wellenhöhe). Die Eskalation läuft über Zahlen und Größe.
8. **Finale unter Wasser:** Teal-Nebel, Blasen, treibende Liegen und Rettungsringe, Riss im „Kamera-Glas“.

## Prompt (für Bild-/Video-KI oder als Bauanleitung)
> Low-poly 3D render, flat shading, first-person POV at eye level on the sunny pool deck of a cruise ship, golden hour late afternoon sun, long soft diagonal shadows, rich blue sky fading into warm peach haze at the horizon, soft blurry clouds, tilt-shift depth of field (top and bottom of frame blurred, middle sharp), miniature diorama feel, muted pastel palette (navy and teal lounger cushions, off-white superstructure, warm wooden planks, turquoise pool), simple faceless blocky low-poly people, cone-shaped umbrellas, glass railing, calm open ocean in low-poly facets, light atmospheric fog, cinematic, clean, minimal, no text, 9:16 vertical

**Negativ:** photorealistic, detailed faces, textures, noise, harsh contrast, cartoon outlines, neon

## So habe ich ihn umgesetzt (Video 18)
- Three.js mit `flatShading`, ACES-Tonemapping und einer warmen DirectionalLight mit weichen Schatten (PCFSoft) als tiefer Sonne. Dazu ein Hemisphären-Licht und ein Shader-Gradient-Himmel mit Dunst-Fog.
- 2D-Nachbearbeitung: Tilt-Shift (verwischte Kopie, oben und unten per Verlauf maskiert), warmer Soft-Light-Ton, leichte Vignette.
- Eigene Note: deutscher Erzähler, **Kapitän über die Bord-Lautsprecher mit „Digga“**, Arschbombe, Buffet-Typ mit Teller, Kommentar-Frage am Ende.
