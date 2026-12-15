#!/bin/sh
# Stimme → Timing → Overlays → 2D-Render → Download. Aufruf: sh tools/finish2d.sh <ausgabe.mp4>
set -e
cd "$(dirname "$0")/.."
python3 tools/build_voice.py && python3 ../../tools/emph.py assets/voice/voice.wav assets/voice/tmp/emph.wav 1.6 && mv assets/voice/tmp/emph.wav assets/voice/voice.wav && python3 tools/build_timing.py && python3 tools/build_overlays.py && python3 tools/build_info.py && python3 tools/build_index.py && python3 tools/sfx.py
sed 's/^export const /const /' assets/timing.js > assets/sm/timing.js
E=$(python3 -c "import json;print(json.load(open('tools/_timing.json'))['T']['ende'])")
sed -i "s/duration: [0-9.]* }, 0)/duration: $E }, 0)/" compositions/film.html
[ "$RESUME" ] || rm -rf renders/parts; mkdir -p renders/parts
for s in $(python3 -c "import math;print(' '.join(str(i*10) for i in range(math.ceil($E/10))))"); do
  e=$(python3 -c "print(min($s+10,$E))"); f=renders/parts/p$(printf %03d $s).mp4; [ -f $f ] && continue
  NODE_USE_ENV_PROXY=1 npx -y hyperframes@0.10.4 render --start $s --end $e -o $f.tmp.mp4 > $f.log 2>&1 && mv $f.tmp.mp4 $f
  echo "done $s"
done
ls renders/parts/*.mp4 | sed "s#renders/##; s#.*#file '&'#" > renders/list.txt
(cd renders && ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy film.mp4)
ffmpeg -y -v error -i renders/film.mp4 -i assets/voice/voice.wav -i assets/sfx.wav -filter_complex "[1:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:$E[v];[2:a]aresample=44100,volume=0.5[s];[v][s]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "$1"
echo FINISHED $E
