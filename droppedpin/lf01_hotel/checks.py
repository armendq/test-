"""checks.py <final.mp4> [sheet-dir] -> the final-file checks of the long-form (PLAYBOOK point 10, LEAD PLAN point 7), all on the encoded file:
duration, frame count, size, audio length, loudness, black frames, the frames at 0, 1, 2 and 3.5 s, and contact sheets at one frame every 4 seconds."""
import sys, os, json, subprocess, re, hashlib
from PIL import Image, ImageDraw
f = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else 'check'; os.makedirs(out, exist_ok=True)
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
p = json.loads(run('ffprobe', '-v', 'error', '-count_frames', '-show_entries', 'stream=codec_name,codec_type,width,height,r_frame_rate,nb_read_frames,duration,pix_fmt,sample_rate,channels:format=duration,size,bit_rate', '-of', 'json', f).stdout)
v = next(s for s in p['streams'] if s['codec_type'] == 'video'); a = next(s for s in p['streams'] if s['codec_type'] == 'audio')
print('video', v['codec_name'], v['width'], 'x', v['height'], v['r_frame_rate'], v['pix_fmt'], 'frames', v['nb_read_frames'], 'duration', v['duration'])
print('audio', a['codec_name'], a['sample_rate'], 'Hz', a['channels'], 'ch', 'duration', a['duration'])
print('file', round(int(p['format']['size']) / 1e6, 2), 'MB', 'duration', p['format']['duration'], 'bitrate', round(int(p['format']['bit_rate']) / 1000), 'kbit/s')
print('sha256', hashlib.sha256(open(f, 'rb').read()).hexdigest())
r = run('ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json', '-vn', '-f', 'null', '-')
m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S); j = json.loads(m.group(0)); print('loudness', j['input_i'], 'LUFS  true peak', j['input_tp'], 'dBTP  range', j['input_lra'], 'LU')
r = run('ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vf', 'blackdetect=d=0.2:pix_th=0.06', '-an', '-f', 'null', '-')
bl = re.findall(r'black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)', r.stderr); print('black segments', len(bl), [(float(x), float(y)) for x, y, _ in bl])
r = run('ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'silencedetect=noise=-55dB:d=1.0', '-vn', '-f', 'null', '-')
print('silences over 1 s', re.findall(r'silence_start: ([\d.]+)', r.stderr), re.findall(r'silence_end: ([\d.]+)', r.stderr))
for t in (0, 1, 2, 3.5): run('ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', f, '-frames:v', '1', '-q:v', '2', f'{out}/cold_{t}.jpg')
dur = float(p['format']['duration']); ts = [i * 4.0 for i in range(int(dur // 4) + 1)]; tw, th = 480, 270; per = 20
run('ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', f"select='not(mod(n\\,96))',scale={tw}:{th}", '-vsync', 'vfr', '-q:v', '3', f'{out}/t_%04d.jpg')   # frame 0, 96, 192: one every 4 s at 24 fps
files = sorted(x for x in os.listdir(out) if x.startswith('t_')); print('contact frames', len(files))
for s in range(0, len(files), per):
    grp = files[s:s + per]; cols = 4; rows = (len(grp) + cols - 1) // cols; sh = Image.new('RGB', (cols * (tw + 4), rows * (th + 4)), 'white'); d = ImageDraw.Draw(sh)
    for i, fn in enumerate(grp):
        x, y = (i % cols) * (tw + 4), (i // cols) * (th + 4); sh.paste(Image.open(f'{out}/{fn}'), (x, y)); d.rectangle([x, y, x + 46, y + 14], fill='white'); d.text((x + 3, y + 1), f'{(s + i) * 4}', fill=(200, 0, 0))
    sh.save(f'{out}/sheet_{s // per:02d}.jpg', quality=86)
for fn in files: os.remove(f'{out}/{fn}')
print('sheets', (len(files) + per - 1) // per)
