"""splice.py -> video_fixed.mp4: video.mp4 with the frame ranges in fix_NNNN.mp4 (rendered again from the same scene code) put in at frame NNNN, frame-exact.
The kept stretches of video.mp4 are cut by accurate seek and encoded as render.py encodes (libx264 veryfast crf 12), then every piece is joined
with the concat demuxer, stream copy. Prints the frame count before and after."""
import glob, re, subprocess, os
fixes = sorted((int(re.findall(r'fix_(\d+)', f)[0]), f) for f in glob.glob('fix_*.mp4'))
cnt = lambda f: int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip())
def seg(a, b, out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a / 30 - 0.005:.4f}', '-i', 'video.mp4', '-frames:v', str(b - a), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', '30', out], check=True)
N = cnt('video.mp4'); pieces = []; cur = 0
for n0, f in fixes:
    if n0 > cur: o = f'keep_{cur:04d}.mp4'; seg(cur, n0, o); pieces.append(o)
    pieces.append(f); cur = n0 + cnt(f)
if cur < N: o = f'keep_{cur:04d}.mp4'; seg(cur, N, o); pieces.append(o)
open('splice.txt', 'w').write(''.join(f"file '{p}'\n" for p in pieces))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'splice.txt', '-c', 'copy', 'video_fixed.mp4'], check=True)
print('frames before', N, 'after', cnt('video_fixed.mp4'), '| pieces', [(p, cnt(p)) for p in pieces])
