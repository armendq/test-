#!/bin/sh
# mux.sh <film length>: two-pass loudnorm of mix.wav (I=-15, TP=-1.5), then video.mp4 + audio -> final.mp4
cd "$(dirname "$0")"; D=${1:-63.2}
J=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json; print(json.load(sys.stdin)['$1'])"; }
echo "measured: I=$(g input_i) TP=$(g input_tp) LRA=$(g input_lra) thresh=$(g input_thresh) offset=$(g target_offset)"
ffmpeg -v error -y -i video.mp4 -i mix.wav -af "loudnorm=I=-15:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" \
  -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -t "$D" -movflags +faststart final.mp4 && echo "final.mp4 written"
