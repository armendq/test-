"""checks.py [file] -> the checks of the work order point 11 that a script can run on the final encoded file (length, loudness, density, silences, cut list, black and frozen frames, caption words, Whisper, the first word, the brightness of the first 3 s). Prints one line per check."""
import sys, json, re, subprocess, difflib
import numpy as np, soundfile as sf
F = sys.argv[1] if len(sys.argv) > 1 else 'final.mp4'
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
p = json.loads(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames', '-of', 'json', F).stdout)
v = [s for s in p['streams'] if s['codec_name'] == 'h264'][0]; a = [s for s in p['streams'] if s['codec_name'] == 'aac']; dur = float(p['format']['duration']); size = int(p['format']['size'])
print(f"a. length {dur:.2f} s (95 to 125) | {v['width']}x{v['height']} | {v['r_frame_rate']} fps | {v['nb_frames']} frames | audio {'present' if a else 'MISSING'} | {size / 1e6:.1f} MB (under 60)")
ln = run('ffmpeg', '-hide_banner', '-i', F, '-af', 'loudnorm=I=-15:TP=-1.5:print_format=json', '-f', 'null', '-').stderr; m = json.loads(ln[ln.rindex('{'):ln.rindex('}') + 1]); print(f"a. loudness {m['input_i']} LUFS integrated | true peak {m['input_tp']} dBTP (under -1.5)")
words = sum(len(l.split()) for l in json.load(open('script.json'))); print(f"b. density: {words} words / {dur:.1f} s = {words / dur:.2f} words a second (3.5 to 3.8)")
x, sr = sf.read('voice.wav'); win = int(0.01 * sr); e = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, 'same')); on = e > 0.012; nz = np.where(on)[0]; sil = []; i = nz[0]
while i < nz[-1]:
    if not on[i]:
        j = i
        while j < nz[-1] and not on[j]: j += 1
        if (j - i) / sr > 0.4: sil.append((round(i / sr, 2), round((j - i) / sr, 2)))
        i = j
    else: i += 1
print('b. silences in the voice over 0.4 s (start, length):', sil, '| allowed: the one hold after line 27')
C = json.load(open('cuts.json')); cuts = C['cuts'] + [C['end']]; gaps = [(n, round(b - a, 2)) for n, a, b in zip(C['names'], cuts, cuts[1:])]
print(f"b. pictures: {len(C['names'])} shots, no end card | mean {C['end'] / len(C['names']):.2f} s | longest {max(gaps, key=lambda g: g[1])} | over 1.9 s: {[g for g in gaps if g[1] > 1.9]} | hold shot after line 27: {dict(gaps)['L27d']} s | last picture {dict(gaps)['L35d']} s, ends {C['dur'] - C['last']:.2f} s after the last word")
sc = run('ffmpeg', '-hide_banner', '-i', F, '-vf', "select='gt(scene,0.2)',showinfo", '-an', '-f', 'null', '-').stderr; st = [float(t) for t in re.findall(r'pts_time:([0-9.]+)', sc)]
miss = [n for n, t in zip(C['names'][1:], C['cuts'][1:]) if not any(abs(t - s) < 0.07 for s in st)]; longest = max(b - a for a, b in zip([0] + st, st + [dur]))
print(f"b. cuts found in the picture by scene detection: {len(st)} | list cuts the detector did not see: {miss} | longest stretch without a detected cut {longest:.2f} s")
for th in ('0.06', '0.10'):
    bd = run('ffmpeg', '-hide_banner', '-i', F, '-vf', f'blackdetect=d=0.1:pix_th={th}', '-an', '-f', 'null', '-').stderr; print(f"c. black frames (d=0.1, pix_th={th}):", re.findall(r'black_start:[0-9.]+ black_end:[0-9.]+', bd) or 0)
for arg, name in (('freezedetect', 'default'), ('freezedetect=n=-60dB:d=0.5', '-60 dB over 0.5 s'), ('freezedetect=n=-50dB:d=0.4', '-50 dB over 0.4 s')):
    fd = run('ffmpeg', '-hide_banner', '-i', F, '-vf', arg, '-an', '-f', 'null', '-').stderr; print(f"c. frozen frames ({name}):", re.findall(r'freeze_start: ?([0-9.]+)', fd) or 0)
caps = json.load(open('captions.json')); cw = [re.sub(r"[^a-z0-9']", '', w['w'].lower()) for c in caps for w in c['words']]; ref = [re.sub(r"[^a-z0-9']", '', w.lower()) for l in json.load(open('script.json')) for w in l.split()]
print(f"f. caption words {len(cw)} against script {len(ref)}:", 'all equal' if cw == ref else [o for o in difflib.SequenceMatcher(a=ref, b=cw).get_opcodes() if o[0] != 'equal'])
run('ffmpeg', '-v', 'error', '-y', '-i', F, '-ac', '1', '-ar', '16000', 'final16k.wav'); from faster_whisper import WhisperModel
wm = WhisperModel('small.en', device='cpu', compute_type='int8'); au, _ = sf.read('final16k.wav', dtype='float32'); segs, _ = wm.transcribe(au, word_timestamps=True, beam_size=5, vad_filter=False); hyp = [re.sub(r"[^a-z0-9']", '', w.word.lower()) for s in segs for w in s.words]; hyp = [h for h in hyp if h]
ops = [(t, ref[i1:i2], hyp[j1:j2]) for t, i1, i2, j1, j2 in difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False).get_opcodes() if t != 'equal']
print(f"f. Whisper small.en on the final file: heard {len(hyp)} words, script {len(ref)} | differences: {ops or 0} | Mabel heard {hyp.count('mabel')} times (script: {ref.count('mabel')})")

W0 = json.load(open('words.json'))[0]; print(f"g. first word '{W0['w']}' starts at {W0['t0']:.2f} s in the voice (rule: inside 0.15 s); first sound in the final file:", end=' ')
au2, sr2 = sf.read('final16k.wav', dtype='float32'); e2 = np.abs(au2); i0 = int(np.argmax(e2 > 0.02)); print(f"{i0 / sr2:.3f} s")
from PIL import Image
import io
lum = []
for tt_ in (0.0, 1.0, 2.0, 2.9):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(tt_), '-i', F, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    im = np.asarray(Image.open(io.BytesIO(raw)).convert('L'), dtype=float); lum.append(round(float(im.mean()), 1))
print(f"f. mean luma (0 to 255) of the frames at 0, 1, 2 and 2.9 s: {lum} (bright: each above 110; story 4's night frame 0 measured about 40)")
