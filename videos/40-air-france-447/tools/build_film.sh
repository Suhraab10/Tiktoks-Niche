#!/bin/sh
# film.js = Basis (Stadt aus Video 38) + Geschichte
cd "$(dirname "$0")/.." && cat assets/film_base.js assets/film_story.js > assets/film.js
