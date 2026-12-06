#!/bin/sh
# mux.sh -> look_test.mp4: part1..3 joined, mix.wav under them. x264 slow, yuv420p, 30 fps, AAC 192k, faststart. The sound stays quiet on purpose (no loudness push).
set -e
printf "file 'part1.mp4'\nfile 'part2.mp4'\nfile 'part3.mp4'\n" > parts.txt
ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video.mp4
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -vf hqdn3d=1.2:1.2:5:5 -c:v libx264 -preset slow -crf ${1:-20} -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 44100 -t 11.2 -movflags +faststart look_test.mp4
ls -l look_test.mp4
