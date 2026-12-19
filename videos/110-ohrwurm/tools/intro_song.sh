# Original-Song 1:1 über die ersten 6,5 s des fertigen Videos legen ($1 = mp4)
ffmpeg -v error -y -i "$1" -i assets/intro/song.wav -filter_complex "[1:a]atrim=0:6.5,afade=t=out:st=6.1:d=0.4,volume=-4dB,aresample=48000[s];[0:a][s]amix=inputs=2:duration=first:normalize=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$1.tmp.mp4" && mv "$1.tmp.mp4" "$1" && echo "song ok"
