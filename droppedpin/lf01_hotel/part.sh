#!/bin/sh
# part.sh a b c: renders [a,b) and [b,c) seconds of the film side by side in the foreground -> parts/p_<a>.mp4, parts/p_<b>.mp4
cd "$(dirname "$0")"
python3 render.py full $1 $2 parts/p_$(printf %03d $1).mp4 > parts/log_$1.txt 2>&1 &
P1=$!
python3 render.py full $2 $3 parts/p_$(printf %03d $2).mp4 > parts/log_$2.txt 2>&1 &
P2=$!
wait $P1; wait $P2
grep -h "video ok\|ERR\|t=" parts/log_$1.txt parts/log_$2.txt
