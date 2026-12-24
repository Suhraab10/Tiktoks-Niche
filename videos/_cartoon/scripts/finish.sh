# bash ../_cartoon/scripts/finish.sh <name>  (im Videoordner): Film -> Ton -> Untertitel (Captions-Skill, Alpha) -> downloads/<name>.mp4
set -e; C=$(cd "$(dirname "$0")" && pwd); mkdir -p renders ../../downloads
[ -f renders/film.mp4 ] || node $C/render.mjs renders/film.mp4
if [ -f scripts/mix.py ]; then python3 scripts/mix.py; else python3 $C/mix.py; fi
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 renders/film.mp4)
python3 $C/captions.py assets/voice/words.json renders/cap --w 1080 --h 1920 --fps 30 --dur "$D" --font $C/../LilitaOne.ttf --size ${CAPS:-0.05} --y ${CAPY:-0.7} --max-words ${CAPW:-1} --alpha > renders/cap.log
ffmpeg -v error -y -i renders/film.mp4 -i renders/cap/captions_alpha.mov -i renders/audio.wav -filter_complex "[0][1]overlay=0:0:format=auto[v]" -map "[v]" -map 2:a \
  -c:v libx264 -crf 20 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest ../../downloads/$1.mp4
ffmpeg -v error -y -ss ${COVER_T:-0.6} -i renders/film.mp4 -frames:v 1 ../../downloads/$1-cover.png  # Cover: Schock-Frame + Hook-Titel (Creator-Regel 15)
echo "$1 FERTIG"
