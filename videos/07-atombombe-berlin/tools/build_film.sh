#!/bin/sh
# setzt assets/film.js aus tools/parts zusammen
cd "$(dirname "$0")/.." && cat tools/parts/p1_core.js tools/parts/p2a_outfits.js tools/parts/p2_people.js tools/parts/p3_city.js tools/parts/p4_fx.js tools/parts/p5_scenes.js tools/parts/p5b_bunker.js tools/parts/p6_shots.js > assets/film.js && wc -l assets/film.js
