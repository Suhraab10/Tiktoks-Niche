# bash ../_cartoon/scripts/finish.sh <name>  (im Videoordner): Film -> Ton -> Untertitel (Captions-Skill, Alpha) -> downloads/<name>.mp4
set -e; C=$(cd "$(dirname "$0")" && pwd); mkdir -p renders ../../downloads
[ -f renders/film.mp4 ] || node $C/render.mjs renders/film.mp4
if [ -f scripts/mix.py ]; then python3 scripts/mix.py; else python3 $C/mix.py; fi
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 renders/film.mp4)
python3 $C/captions.py assets/voice/words.json renders/cap --w 1080 --h 1920 --fps 30 --dur "$D" --font $C/../LilitaOne.ttf --size ${CAPS:-0.04} --y ${CAPY:-0.66} --max-words ${CAPW:-3} --alpha > renders/cap.log
ffmpeg -v error -y -i renders/film.mp4 -i renders/cap/captions_alpha.mov -i renders/audio.wav -filter_complex "[0][1]overlay=0:0:format=auto[v]" -map "[v]" -map 2:a \
  -c:v libx264 -crf 20 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest ../../downloads/$1.mp4
echo "$1 FERTIG"
