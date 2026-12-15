#!/bin/sh
# 3D-Version (Blender): Bilder rendern → Video → HyperFrames legt HUD/Abo/Endkarte drüber → Ton. Aufruf: sh tools/finish3d.sh <ausgabe.mp4>
# Voraussetzung: tools/finish.sh ist gelaufen (Stimme, Timing, Info, SFX).
set -e
cd "$(dirname "$0")/.."
E=$(python3 -c "import json;print(json.load(open('tools/_timing.json'))['T']['ende'])")
N=$(python3 -c "print(int($E*30))")
[ "$RESUME" ] || rm -rf renders/blender; mkdir -p renders/blender
/root/blender-venv/bin/python blender/scene.py 0 $N 50 5 > renders/blender.log 2>&1
ffmpeg -y -v error -framerate 30 -i renders/blender/%04d.png -vf "scale=1080:1920:flags=lanczos" -c:v libx264 -crf 16 -pix_fmt yuv420p renders/blender.mp4
cp index.html renders/index2d.html
python3 - "$E" <<'P'
import re, sys
s = open("index.html").read()
s = re.sub(r'      <div id="film"[^\n]*</div>', f'      <video id="film3d" class="clip" src="renders/blender.mp4" data-start="0" data-duration="{float(sys.argv[1]):.2f}" data-track-index="0" muted style="position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;z-index:1"></video>', s)
assert "film3d" in s; open("index.html", "w").write(s)
P
[ "$RESUME" ] || rm -rf renders/parts3d; mkdir -p renders/parts3d
for s in $(python3 -c "import math;print(' '.join(str(i*10) for i in range(math.ceil($E/10))))"); do
  e=$(python3 -c "print(min($s+10,$E))"); f=renders/parts3d/p$(printf %03d $s).mp4; [ -f $f ] && continue
  NODE_USE_ENV_PROXY=1 npx -y hyperframes@0.10.4 render --start $s --end $e -o $f.tmp.mp4 > $f.log 2>&1 && mv $f.tmp.mp4 $f
  echo "done3d $s"
done
cp renders/index2d.html index.html
ls renders/parts3d/*.mp4 | sed "s#renders/##; s#.*#file '&'#" > renders/list3d.txt
(cd renders && ffmpeg -y -v error -f concat -safe 0 -i list3d.txt -c copy film3d.mp4)
ffmpeg -y -v error -i renders/film3d.mp4 -i assets/voice/voice.wav -i assets/sfx.wav -filter_complex "[1:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:$E[v];[2:a]aresample=44100,volume=0.5[s];[v][s]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "$1"
echo FINISHED3D $E
