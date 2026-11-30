#!/bin/bash
cd /home/claude/work/comp/out
F=${1:-web.mp4}
echo "== format"; ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 $F
echo "== video"; ffprobe -v error -select_streams v -count_frames -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_read_frames,duration -of default=nw=1 $F
echo "== audio"; ffprobe -v error -select_streams a -show_entries stream=codec_name,sample_rate,channels,duration,bit_rate -of default=nw=1 $F
echo "== loudness"; ffmpeg -hide_banner -nostats -i $F -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "I:|LRA:|Peak:"
echo "== black segments"; ffmpeg -hide_banner -nostats -i $F -vf "blackdetect=d=0.1:pix_th=0.06" -an -f null - 2>&1 | grep black_start
echo "== silence over 2 s"; ffmpeg -hide_banner -nostats -i $F -af silencedetect=n=-45dB:d=2 -vn -f null - 2>&1 | grep silence_
echo "== frames"
ffmpeg -v error -y -i $F -vf "select='eq(n,0)+eq(n,15)+eq(n,30)',scale=540:960,tile=3x1" -frames:v 1 -q:v 3 first.jpg
ffmpeg -v error -y -i $F -vf "fps=1/4,scale=270:480,tile=7x6" -q:v 4 sheet_%d.jpg
ls -la first.jpg sheet_*.jpg | awk '{print $5,$9}'
