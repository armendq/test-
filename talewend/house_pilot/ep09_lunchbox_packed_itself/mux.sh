#!/bin/sh
# mux.sh [crf] -> final.mp4: video.mp4 + mix.wav, x264 veryfast, AAC 192k, loudness -15 LUFS, true peak under -1.5 dBTP.
# Sound: one linear gain to -15 LUFS, then a peak limiter at -4.2 dBFS (0.62). (Story 1 used loudnorm's second pass alone. This mix has
# taller voice peaks, and the linear second pass let them through: the first encode measured +1.3 dBTP. The limiter only touches
# the few tallest peaks; the loudness stays at -15.)
# Picture: a light temporal denoise (hqdn3d) calms the rendered film grain before encoding, as in story 1, so the file stays under 60 MB.
set -e
CRF=${1:-26}
I=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p' | python3 -c "import sys,json; print(json.load(sys.stdin)['input_i'])")
GAIN=$(python3 -c "print(round(-15.0 - ($I) + ${TRIM:-0.25}, 2))")
AF="volume=${GAIN}dB,alimiter=level_in=1:level_out=1:limit=0.62:attack=2:release=40:asc=1:level=0"
if [ "$2" = "audio" ]; then    # only the sound again, the encoded picture stays as it is
  ffmpeg -v error -y -i final.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af "$AF" -c:a aac -b:a 192k -ar 44100 -t 42.667 -movflags +faststart final_a.mp4 && mv final_a.mp4 final.mp4
else
  ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -vf hqdn3d=1.2:1.2:5:5 -c:v libx264 -preset veryfast -crf $CRF -pix_fmt yuv420p -r 30 -af "$AF" -c:a aac -b:a 192k -ar 44100 -t 42.667 -movflags +faststart final.mp4
fi
echo "gain $GAIN dB"; ls -l final.mp4
