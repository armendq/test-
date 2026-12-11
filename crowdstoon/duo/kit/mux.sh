#!/bin/sh
# mux.sh <episode folder> -> final.mp4: the video parts (part_*.mp4, in order) joined, mix.wav under them,
# x264 slow, AAC 192k 44.1 kHz stereo, loudness -15 LUFS (one linear gain, then a peak limiter), true peak under -1.5 dBTP.
set -e
D=${1:?episode folder}; CRF=${CRF:-19}; cd "$D"
DUR=$(python3 -c "import json; print(json.load(open('timeline.json'))['dur'])")
ls part_*.mp4 | sort | sed "s/^/file '/; s/$/'/" > parts.txt
ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video.mp4
I=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p' | python3 -c "import sys,json; print(json.load(sys.stdin)['input_i'])")
GAIN=$(python3 -c "print(round(-15.0 - ($I) + ${TRIM:-0.3}, 2))")
AF="volume=${GAIN}dB,alimiter=level_in=1:level_out=1:limit=0.70:attack=2:release=40:asc=1:level=0"
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf $CRF -pix_fmt yuv420p -r 30 -af "$AF" -c:a aac -b:a 192k -ar 44100 -ac 2 -t $DUR -movflags +faststart final.mp4
echo "mux: gain $GAIN dB (mix measured $I LUFS)"; ls -l final.mp4
