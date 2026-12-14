#!/bin/sh
# Video 53: Ton bauen → in 10-s-Teilen rendern → Ton auf -14 LUFS anheben → Download
set -e
cd "$(dirname "$0")/.."
python3 tools/audio.py
rm -rf renders/parts; mkdir -p renders/parts
for s in 0 10 20; do f=renders/parts/p$s.mp4
  NODE_USE_ENV_PROXY=1 npx -y hyperframes@0.10.4 render --start $s --end $((s + 10)) -o $f.tmp.mp4 > $f.log 2>&1 && mv $f.tmp.mp4 $f; echo "done $s"; done
printf "file 'parts/p%s.mp4'\n" 0 10 20 > renders/list.txt
(cd renders && ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy film.mp4)
ffmpeg -y -v error -i renders/film.mp4 -i assets/audio.wav -filter_complex "[1:a]atrim=0:30,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]" -map 0:v -map "[a]" -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -t 30 "$1"
echo FINISHED
