#!/bin/sh
# mux.sh [crf] -> final.mp4: video.mp4 + mix.wav, two-pass loudnorm to -15 LUFS (the filter's true-peak ceiling sits at -2.0 because AAC overshoots; target -1.5), x264 slow, AAC 192k.
# A light temporal denoise (hqdn3d) calms the rendered film grain before encoding: with the full grain the file came to 137 MB at crf 23, above what the media branch can hold.
set -e
CRF=${1:-23}
M=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | python3 -c "import sys,json; print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-15:TP=-2.0:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -vf hqdn3d=1.2:1.2:5:5 -c:v libx264 -preset slow -crf $CRF -pix_fmt yuv420p -r 30 -af "$AF" -c:a aac -b:a 192k -ar 44100 -t 113.4 -movflags +faststart final.mp4
ls -l final.mp4
