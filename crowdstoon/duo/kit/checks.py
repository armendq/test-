"""checks.py <episode folder> -> the file checks of CONCEPT.md D8 on final.mp4, one line per check, also written to checks.txt.
Reading the frames and the contact sheets is done by eye: this script writes cold_0.00.png, cold_0.50.png, cold_1.00.png, mid.png,
last_1.png (one second before the end), loop_first.png and loop_last.png into the episode folder."""
import sys, os, json, re, subprocess, hashlib
import numpy as np
from PIL import Image
D = sys.argv[1]; F = os.path.join(D, 'final.mp4'); out = []
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
def say(s): print(s); out.append(s)
TL = json.load(open(os.path.join(D, 'timeline.json')))
p = json.loads(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels,pix_fmt', '-of', 'json', F).stdout)
v = [s for s in p['streams'] if s['codec_name'] == 'h264'][0]; a = [s for s in p['streams'] if s['codec_name'] == 'aac']; dur = float(p['format']['duration']); size = int(p['format']['size'])
sha = hashlib.sha256(open(F, 'rb').read()).hexdigest()
say(f"1. length {dur:.2f} s (15 to 30) {'PASS' if 15 <= dur <= 30 else 'FAIL'} | {v['width']}x{v['height']} {'PASS' if (v['width'], v['height']) == (1080, 1920) else 'FAIL'} | {v['r_frame_rate']} fps {'PASS' if v['r_frame_rate'] == '30/1' else 'FAIL'} | {v['nb_frames']} frames | {v['pix_fmt']} | audio {'AAC ' + a[0]['sample_rate'] + ' Hz ' + str(a[0]['channels']) + ' ch PASS' if a else 'MISSING FAIL'} | {size / 1e6:.2f} MB | sha256 {sha}")
ln = run('ffmpeg', '-hide_banner', '-i', F, '-af', 'loudnorm=I=-15:TP=-1.5:print_format=json', '-f', 'null', '-').stderr; m = json.loads(ln[ln.rindex('{'):ln.rindex('}') + 1])
say(f"2. loudness {m['input_i']} LUFS integrated (-15 +/- 1) {'PASS' if abs(float(m['input_i']) + 15) <= 1 else 'FAIL'} | true peak {m['input_tp']} dBTP (under -1.5) {'PASS' if float(m['input_tp']) <= -1.5 else 'FAIL'}")
for th in ('0.06', '0.10'):
    bd = run('ffmpeg', '-hide_banner', '-i', F, '-vf', f'blackdetect=d=0.1:pix_th={th}', '-an', '-f', 'null', '-').stderr; bl = re.findall(r'black_start:[0-9.]+ black_end:[0-9.]+', bd)
    say(f"3. black frames (d=0.1, pix_th={th}): {bl or 0} {'PASS' if not bl else 'FAIL'}")
for arg, name in (('freezedetect', 'default -60 dB over 2 s'), ('freezedetect=n=-60dB:d=0.5', '-60 dB over 0.5 s'), ('freezedetect=n=-50dB:d=0.4', '-50 dB over 0.4 s')):
    fd = run('ffmpeg', '-hide_banner', '-i', F, '-vf', arg, '-an', '-f', 'null', '-').stderr; fz = re.findall(r'freeze_start: ?([0-9.]+)', fd)
    say(f"4. frozen frames ({name}): {fz or 0} {'PASS' if not fz else 'CHECK'}")
def grab(t, name): run('ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', F, '-frames:v', '1', os.path.join(D, name))
for t in (0, 0.5, 1.0): grab(t, f'cold_{t:.2f}.png')
grab(dur / 2, 'mid.png'); grab(dur - 1.0, 'last_1.png'); grab(0, 'loop_first.png'); grab(dur - 1 / 30 - 0.001, 'loop_last.png')
A = np.asarray(Image.open(os.path.join(D, 'loop_first.png')).convert('RGB'), dtype=float); B = np.asarray(Image.open(os.path.join(D, 'loop_last.png')).convert('RGB'), dtype=float); d = np.abs(A - B)
say(f"5. loop: last frame against frame 0: mean difference {d.mean():.2f} of 255 | pixels differing by more than 40: {100 * (d.max(axis=2) > 40).mean():.2f} % {'PASS' if d.mean() < 8 else 'CHECK'}")
mv = run('ffmpeg', '-v', 'error', '-i', F, '-vf', "select='lt(n\\,2)',showinfo", '-f', 'null', '-').stderr
f0 = np.asarray(Image.open(os.path.join(D, 'cold_0.00.png')).convert('L'), dtype=float); run('ffmpeg', '-v', 'error', '-y', '-ss', '0.034', '-i', F, '-frames:v', '1', os.path.join(D, 'f1.png')); f1 = np.asarray(Image.open(os.path.join(D, 'f1.png')).convert('L'), dtype=float)
say(f"6. motion at 0.0 s: frame 0 against frame 1 mean difference {np.abs(f0 - f1).mean():.2f} of 255 {'PASS' if np.abs(f0 - f1).mean() > 0.3 else 'CHECK'} | frame 0 mean brightness {f0.mean():.0f} of 255 (lit)")
W = TL.get('words', []); say(f"7. words on screen: {' '.join(W)} ({len(W)} words, 5 or fewer) {'PASS' if len(W) <= 5 else 'FAIL'} | narration: none (no voice service) | vocal sounds: {TL.get('vocals', [])} ({len(TL.get('vocals', []))}, 2 or fewer)")
cuts = TL['cuts'] + [TL['dur']]; gaps = [round(b - a, 2) for a, b in zip(cuts, cuts[1:])]
say(f"8. shots {len(TL['names'])}: lengths {gaps} | shortest {min(gaps)} s | punchline (the pop) at {TL['ev']['land']:.2f} s, inside the last 3 s (from {TL['dur'] - 3:.2f}) {'PASS' if TL['ev']['land'] >= TL['dur'] - 3 else 'FAIL'}")
say("9. frames for the eye: cold_0.00.png cold_0.50.png cold_1.00.png mid.png last_1.png loop_first.png loop_last.png")
open(os.path.join(D, 'checks.txt'), 'w').write('\n'.join(out) + '\n')
