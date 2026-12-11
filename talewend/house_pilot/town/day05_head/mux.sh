#!/bin/sh
# mux.sh [crf] -> final.mp4: video.mp4 + mix.wav, x264 slow, AAC 192k, loudness -15 LUFS (one linear gain, then a peak limiter), true peak under -1.5 dBTP.
set -e
CRF=${1:-20}; DUR=$(python3 -c "import json; print(json.load(open('cuts.json'))['dur'])")
I=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p' | python3 -c "import sys,json; print(json.load(sys.stdin)['input_i'])")
GAIN=$(python3 -c "print(round(-15.0 - ($I) + ${TRIM:-0.25}, 2))")
AF="volume=${GAIN}dB,alimiter=level_in=1:level_out=1:limit=0.68:attack=2:release=40:asc=1:level=0"
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf $CRF -pix_fmt yuv420p -r 30 -af "$AF" -c:a aac -b:a 192k -ar 44100 -t $DUR -movflags +faststart final.mp4
echo "gain $GAIN dB"; ls -l final.mp4
