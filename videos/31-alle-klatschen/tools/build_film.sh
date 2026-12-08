#!/bin/sh
# setzt assets/film.js aus tools/parts zusammen (2D-Helfer + Three.js-Welt)
cd "$(dirname "$0")/.." && cat tools/parts/p1_core.js tools/parts/p2_chars.js tools/parts/p3_bg.js tools/parts/p0_base.js tools/parts/p0_world_new.js tools/parts/p0_world_b.js tools/parts/p6_birds.js tools/parts/p7_square.js tools/parts/p5_world.js tools/parts/p4_shots.js > assets/film.js && wc -l assets/film.js
