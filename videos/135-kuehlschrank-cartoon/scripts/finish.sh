# 135 komplett: Film rendern -> Untertitel (Captions-Skill, Alpha) -> Ton -> downloads/135-kuehlschrank-cartoon.mp4
set -e; cd "$(dirname "$0")/.."; mkdir -p renders ../../downloads
[ -f renders/film.mp4 ] || node scripts/render.mjs renders/film.mp4
python3 scripts/mix.py
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 renders/film.mp4)
python3 scripts/captions.py assets/voice/words.json renders/cap --w 1080 --h 1920 --fps 30 --dur "$D" --font assets/LilitaOne.ttf --size 0.04 --y 0.66 --alpha > renders/cap.log
ffmpeg -v error -y -i renders/film.mp4 -i renders/cap/captions_alpha.mov -i renders/audio.wav -filter_complex "[0][1]overlay=0:0:format=auto[v]" -map "[v]" -map 2:a \
  -c:v libx264 -crf 20 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest ../../downloads/135-kuehlschrank-cartoon.mp4
echo "135 FERTIG"
