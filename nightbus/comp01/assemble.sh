#!/bin/bash
# Assemble the twelve rides: per-ride loudness match, concat, soft landing, two-pass web copy.
set -e
cd /home/claude/work/comp
mkdir -p out && rm -f out/list_v.txt out/list_a.txt
for n in 01 02 03 04 05 06 07 08 09 10 11 12; do
  I=$(ffmpeg -hide_banner -nostats -i ep$n/mix.wav -af ebur128 -f null - 2>&1 | awk '/Integrated loudness/{f=1} f&&/I:/{print $2; exit}')
  G=$(python3 -c "print(round(-15.0 - ($I), 2))")
  ffmpeg -v error -y -i ep$n/mix.wav -af "volume=${G}dB,alimiter=limit=0.84:attack=3:release=60:level=disabled" -ar 44100 -ac 2 out/a$n.wav
  echo "ep$n I=$I gain=$G"
  echo "file '../ep$n/video.mp4'" >> out/list_v.txt
  echo "file 'a$n.wav'" >> out/list_a.txt
done
ffmpeg -v error -y -f concat -safe 0 -i out/list_v.txt -c copy out/video_cat.mp4
ffmpeg -v error -y -f concat -safe 0 -i out/list_a.txt -c pcm_s16le out/audio_cat.wav
ffprobe -v error -select_streams v -show_entries stream=nb_frames:format=duration -of csv=p=0 out/video_cat.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/audio_cat.wav
