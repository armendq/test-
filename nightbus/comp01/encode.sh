#!/bin/bash
set -e
cd /home/claude/work/comp/out
VF="tpad=stop_mode=clone:stop_duration=1.6,fade=t=out:st=325.2:d=1.4:color=0x0B1026,format=yuv420p"
AF="apad=pad_dur=1.6,loudnorm=I=-15:TP=-1.5:LRA=11"
rm -f p2-0*
ffmpeg -v error -y -i video_cat.mp4 -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v 1400k -maxrate 3000k -bufsize 7000k -pass 1 -passlogfile p2 -an -f mp4 /dev/null
ffmpeg -v error -y -i video_cat.mp4 -i audio_cat.wav -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v 1400k -maxrate 3000k -bufsize 7000k -pass 2 -passlogfile p2 -af "$AF" -c:a aac -b:a 160k -ar 44100 -t 326.6 -movflags +faststart web.mp4
echo "ENCODE DONE $(date +%T)"; ls -la web.mp4
