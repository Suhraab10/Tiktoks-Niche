#!/bin/sh
# Einmal-Warteschlange: 68 bauen+rendern, 69 TTS, 66 neu rendern, 69 bauen+rendern
build() { python3 tools/build_timing.py >/dev/null && sh tools/build_film.sh >/dev/null && E=$(python3 -c "import json;print(json.load(open('tools/_timing.json'))['T']['ende'])") && sed -i "s/duration: [0-9.]* }, 0)/duration: $E }, 0)/" compositions/film.html && python3 tools/build_title.py && python3 tools/build_info.py && python3 tools/build_overlays.py && python3 tools/build_index.py && python3 tools/sfx_mix.py && rm -rf renders && sh tools/finish.sh ../../downloads/$1.mp4 | tail -1; }
V=/home/user/Tiktoks-Niche/videos
cd $V/69-pest && (VS_VOICE=baa264b6 VS_SPEED=1.3 python3 ../../tools/vs_full.py tts > /tmp/tts69.out 2>&1 &)
cd $V/68-zu-viel-wasser && echo "68: $(build 68-zu-viel-wasser)"
cd $V/66-schwarzes-loch && echo "66: $(build 66-schwarzes-loch)"
cd $V/69-pest; while pgrep -f "vs_full.py tts" >/dev/null; do sleep 20; done; VS_VOICE=baa264b6 python3 ../../tools/vs_full.py | tail -1 && echo "69: $(build 69-pest)"
