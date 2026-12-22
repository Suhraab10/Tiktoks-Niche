#!/bin/sh
# setzt assets/film.js aus tools/parts + ../_common zusammen (ab Video 126)
cd "$(dirname "$0")/.." && C=../_common && cat tools/parts/p1_core.js tools/parts/p2a_outfits.js tools/parts/p2_people.js $C/p3a_common.js $C/p3b_models.js tools/parts/p3_world.js $C/p6a_common.js tools/parts/p6_shots.js $C/p6z_render.js > assets/film.js && wc -l assets/film.js
