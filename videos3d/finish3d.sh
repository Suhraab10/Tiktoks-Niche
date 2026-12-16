#!/bin/bash
# 3D-Story fertig schneiden: Build → HyperFrames-Render in 10-s-Stücken → Ton (Stimme + leise SFX, −14 LUFS) → downloads/<slug>.mp4
# Aufruf: bash videos3d/finish3d.sh videos3d/01-bandwurm
set -e
V=$(cd "$1" && pwd); SLUG=$(basename "$V"); cd "$V/hf"
python3 ../../build3d.py
E=$(python3 -c "import re;print(re.search(r'data-duration=\"([0-9.]+)\"', open('index.html').read()).group(1))")
mkdir -p renders/parts
for s in $(python3 -c "import math;print(' '.join(str(i*10) for i in range(math.ceil($E/10))))"); do
  e=$(python3 -c "print(min($s+10,$E))"); f=renders/parts/p$(printf %03d $s).mp4; [ -f $f ] && continue
  NODE_USE_ENV_PROXY=1 npx -y hyperframes@0.10.4 render --start $s --end $e -o $f.tmp.mp4 > $f.log 2>&1 && mv $f.tmp.mp4 $f
  echo "teil $s fertig"
done
ls renders/parts/*.mp4 | sed "s#renders/##; s#.*#file '&'#" > renders/list.txt
(cd renders && ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy film.mp4)
mkdir -p ../../../downloads
ffmpeg -y -v error -i renders/film.mp4 -i assets/voice.wav -i assets/sfx.wav -filter_complex "[1:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:$E[v];[2:a]aresample=44100,volume=0.3[s];[v][s]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "../../../downloads/3d-$SLUG.mp4"
echo FERTIG "downloads/3d-$SLUG.mp4" $E
