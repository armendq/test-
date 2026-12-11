"""checks.py [file] -> the STEP 6 checks a script can run on the final encoded file. Prints one line per check. Reading the contact sheets is done by eye."""
import sys, json, re, subprocess, difflib, hashlib
import numpy as np, soundfile as sf
from PIL import Image
F = sys.argv[1] if len(sys.argv) > 1 else 'final.mp4'
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
NUM = {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '12': 'twelve'}
norm = lambda w: (lambda x: NUM.get(x, x))(re.sub(r"[^a-z0-9']", '', w.lower()))
p = json.loads(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames', '-of', 'json', F).stdout)
v = [s for s in p['streams'] if s['codec_name'] == 'h264'][0]; a = [s for s in p['streams'] if s['codec_name'] == 'aac']; dur = float(p['format']['duration']); size = int(p['format']['size'])
print(f"1. length {dur:.2f} s (40 to 50, Y17) {'PASS' if 40 <= dur <= 50 else 'FAIL'} | {v['width']}x{v['height']} | {v['r_frame_rate']} fps | {v['nb_frames']} frames | audio {'present' if a else 'MISSING'} | {size / 1e6:.1f} MB (under 60) | sha256 {hashlib.sha256(open(F, 'rb').read()).hexdigest()}")
ln = run('ffmpeg', '-hide_banner', '-i', F, '-af', 'loudnorm=I=-15:TP=-1.5:print_format=json', '-f', 'null', '-').stderr; m = json.loads(ln[ln.rindex('{'):ln.rindex('}') + 1]); print(f"2. loudness {m['input_i']} LUFS integrated (-15) | true peak {m['input_tp']} dBTP (under -1.5)")
S = json.load(open('script.json')); ref = [norm(w) for l in S for w in l['text'].split()]; words = len(ref); wps = words / dur
EP = json.load(open('voice.json')); WJ = json.load(open('words.json')); LJ = json.load(open('lines.json')); nar = [l for l in LJ if l['who'] == 'narrator']
blk = [[w for w in WJ if w['line'] == l['i']] for l in nar]; spk = sum(b[-1]['t1'] - b[0]['t0'] for b in blk); nw = sum(len(b) for b in blk); rate = nw / spk
print(f"3. words {words} (95 to 125) {'PASS' if 95 <= words <= 125 else 'FAIL'} | narrator speaking rate {rate:.2f} words a second over {spk:.2f} s of speaking (each voice block from its first to its last word, Whisper word times; sentence pauses inside a block counted, pauses between blocks and the beat not) (2.5 to 2.9) {'PASS' if 2.5 <= rate <= 2.9 else 'FAIL'} | words over the whole film {wps:.2f} (reported) | voice tempo {EP['tempo']} (1.00 to 1.05) {'PASS' if 1.0 <= EP['tempo'] <= 1.05 else 'FAIL'} | direction {EP['direction']}")
from faster_whisper import WhisperModel as _WM
from scipy.signal import resample_poly as _rp
_wm = _WM('small.en', device='cpu', compute_type='int8'); _x, _sr = sf.read('voice.wav'); _tw = 0; _ts = 0; _ta = 0; _per = []
for l in nar:
    _s = _x[int(l['t0'] * _sr):int(l['t1'] * _sr)]; _a = _rp(np.concatenate([np.zeros(8000), _s, np.zeros(8000)]), 16000, _sr).astype(np.float32); _ss, _ = _wm.transcribe(_a, word_timestamps=True, beam_size=5); _w = [w for q in _ss for w in q.words]
    _n = len(l['text'].split()); _sp = _w[-1].end - _w[0].start; _e = np.sqrt(np.convolve(_s ** 2, np.ones(int(0.01 * _sr)) / int(0.01 * _sr), 'same')); _on = np.where(_e > 0.012)[0]; _tw += _n; _ts += _sp; _ta += (_on[-1] - _on[0]) / _sr; _per.append(round(_n / _sp, 2))
_r = _tw / _ts
print(f"3. narrator rate from Whisper word times on each voice block alone (first word start to last word end): {_r:.2f} words a second over {_ts:.2f} s (2.5 to 2.9) {'PASS' if 2.5 <= _r <= 2.9 else 'FAIL'} | per block {_per} | from the voice's sound onset to offset {_tw / _ta:.2f} | the full-file Whisper figure above starts some blocks late (a first word after a long pause), so it runs high")
x, sr = sf.read('voice.wav'); win = int(0.01 * sr); e = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, 'same')); on = e > 0.012; nz = np.where(on)[0]; sil = []; i = nz[0]
while i < nz[-1]:
    if not on[i]:
        j = i
        while j < nz[-1] and not on[j]: j += 1
        if (j - i) / sr > 0.6: sil.append((round(i / sr, 2), round((j - i) / sr, 2)))
        i = j
    else: i += 1
print(f"4. first sound of the voice at {nz[0] / sr:.3f} s (inside 0.15) {'PASS' if nz[0] / sr <= 0.15 else 'FAIL'} | speech gaps over 0.6 s (start, length): {sil} | allowed: the beat after the line of the day (1.5 s or more)")
big = next(l for l in LJ if S[l['i'] - 1].get('big')); nxt = next(l for l in LJ if l['i'] == big['i'] + 1); bt = [g for g in sil if abs(g[0] - big['t1']) < 0.5]
print(f"4. the line of the day ends {big['t1']:.2f} s, the voice returns {nxt['t0']:.2f} s: silence {nxt['t0'] - big['t1']:.2f} s by the script times, measured {bt} (1.5 s) {'PASS' if bt and bt[0][1] >= 1.5 else 'CHECK'}")
sp = []
for a, b in zip(LJ, LJ[1:]):
    e0 = int(a['t1'] * sr); e1 = int(b['t0'] * sr); sp.append(round((e1 - e0) / sr, 2))
print(f"4. pauses between voice blocks by the line times: {sp} | sentence pauses inside blocks set to {EP.get('sentence')} s (0.3 to 0.5)")
C = json.load(open('cuts.json')); cuts = C['cuts'] + [C['dur']]; gaps = [(n, round(b - a, 2)) for n, a, b in zip(C['names'], cuts, cuts[1:])]; mean = C['dur'] / len(C['names'])
short = [g for g in gaps if g[1] < 2.0]
print(f"5. pictures: {len(C['names'])} shots (8 to 13) {'PASS' if 8 <= len(C['names']) <= 13 else 'FAIL'} | mean {mean:.2f} s (3.5 to 5) {'PASS' if 3.5 <= mean <= 5 else 'FAIL'} | longest {max(gaps, key=lambda g: g[1])} | shortest {min(gaps, key=lambda g: g[1])} | under 2.0 s: {short or 'none'} {'PASS' if not short else 'FAIL'}")
sc = run('ffmpeg', '-hide_banner', '-i', F, '-vf', "select='gt(scene,0.2)',showinfo", '-an', '-f', 'null', '-').stderr; st = [float(t) for t in re.findall(r'pts_time:([0-9.]+)', sc)]
miss = [n for n, t in zip(C['names'][1:], C['cuts'][1:]) if not any(abs(t - s) < 0.07 for s in st)]; print(f"5. cuts seen by scene detection: {len(st)} | list cuts the detector did not see: {miss}")
for th in ('0.06', '0.10'):
    bd = run('ffmpeg', '-hide_banner', '-i', F, '-vf', f'blackdetect=d=0.1:pix_th={th}', '-an', '-f', 'null', '-').stderr; print(f"6. black frames (d=0.1, pix_th={th}):", re.findall(r'black_start:[0-9.]+ black_end:[0-9.]+', bd) or 0)
for arg, name in (('freezedetect', 'default'), ('freezedetect=n=-60dB:d=0.5', '-60 dB over 0.5 s'), ('freezedetect=n=-50dB:d=0.4', '-50 dB over 0.4 s')):
    fd = run('ffmpeg', '-hide_banner', '-i', F, '-vf', arg, '-an', '-f', 'null', '-').stderr; print(f"6. frozen frames ({name}):", re.findall(r'freeze_start: ?([0-9.]+)', fd) or 0)
caps = json.load(open('captions.json')); cw = [norm(w) for c in caps for w in c['w'].split()]; hid = [c['w'] for c in caps if c['hide']]; vis = [c for c in caps if not c['hide']]; mn = min(c['t1'] - c['t0'] for c in vis); mx = max(len(c['w'].split()) for c in caps)
print(f"7. caption words {len(cw)} against script {len(ref)}:", 'all equal' if cw == ref else [o for o in difflib.SequenceMatcher(a=ref, b=cw).get_opcodes() if o[0] != 'equal'], f"| {len(caps)} captions of 1 to {mx} words, shortest on screen {mn:.2f} s (0.6) {'PASS' if mn >= 0.6 - 1e-6 and mx <= 2 else 'FAIL'} | shown as the one large line instead of captions:", ' '.join(hid), f"({sum(len(h.split()) for h in hid)} words, 6 or fewer)")
run('ffmpeg', '-v', 'error', '-y', '-i', F, '-ac', '1', '-ar', '16000', 'final16k.wav'); from faster_whisper import WhisperModel
wm = WhisperModel('small.en', device='cpu', compute_type='int8'); au, _ = sf.read('final16k.wav', dtype='float32'); segs, _ = wm.transcribe(au, word_timestamps=True, beam_size=5, vad_filter=False); hw = [(norm(w.word), w.start, w.end) for s in segs for w in s.words]; hw = [h for h in hw if h[0]]
hyp = [h[0] for h in hw]
ops = [(t, ref[i1:i2], hyp[j1:j2]) for t, i1, i2, j1, j2 in difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False).get_opcodes() if t != 'equal']
print(f"8. Whisper small.en on the final file: heard {len(hyp)} words, script {len(ref)} | differences: {ops or 0}")
pk = next(h for h in hw if h[0] == 'heads'); ci = next(i for i in range(len(hyp) - 3) if hyp[i:i + 4] == ['the', 'dog', 'has', 'spoken'])
print(f"8. first word '{hw[0][0]}' starts at {hw[0][1]:.2f} s | the law line ('Everything must be carried on heads.') ends at {pk[2]:.2f} s (by 4.0) {'PASS' if pk[2] <= 4.0 else 'FAIL'} | chorus heard: {' '.join(hyp[ci:ci + 4])} at {hw[ci][1]:.2f} s")
fa, fsr = sf.read('final16k.wav'); EV = C['ev']
def lvl(a, b): s = fa[int(a * fsr):int(b * fsr)]; return 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9)
print(f"9. the two knocks: {EV['knock1']:.2f} s {lvl(EV['knock1'], EV['knock1'] + 0.06):.1f} dB and {EV['knock2']:.2f} s {lvl(EV['knock2'], EV['knock2'] + 0.06):.1f} dB | just before them {lvl(EV['knock1'] - 0.12, EV['knock1'] - 0.02):.1f} dB | between them {lvl(EV['knock1'] + 0.15, EV['knock2'] - 0.03):.1f} dB")
for t, n in ((0, 'first'), (dur - 1 / 30 - 0.001, 'last')): run('ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', F, '-frames:v', '1', f'loop_{n}.png')
A = np.asarray(Image.open('loop_first.png').convert('RGB'), dtype=float); B = np.asarray(Image.open('loop_last.png').convert('RGB'), dtype=float); d = np.abs(A - B)
print(f"10. loop: the last frame against frame 0: mean difference {d.mean():.2f} of 255 | pixels differing by more than 40: {100 * (d.max(axis=2) > 40).mean():.2f} %")
laws = json.load(open('../laws.json'))['laws']; law = laws[-1]; post = open('POST.md').read(); sc = ' '.join(l['text'] for l in S)
print(f"11. law book: LAW {law['n']} '{law['text']}' source {law['source']} credit '{law['credit']}' | bulletin line carries the law: {law['text'] in S[0]['text']} | POST.md carries the sign: {('LAW %d / %s / %s' % (law['n'], ' '.join(law['sign']), law['credit'])) in post} | chorus says the comments: {'The comments have spoken.' in sc} | 'dog has spoken' in the script: {'dog has spoken' in sc.lower()} | source '{law['source']}' {law.get('platform', '')} {law.get('handle', '')} | 'comments have spoken' in the script: {'comments have spoken' in sc.lower()} | laws in force: {sum(1 for l in laws if l['in_force'])}")
sc_l = sc.lower(); old = [w for w in ('stick', 'bulb', 'lightbulb', 'monitor', 'lizard', 'egg', 'crack', 'law 1', 'law 2', 'law 3', 'law 4', 'law one', 'law two', 'law three', 'law four', 'laws in force', 'pocket') if w in sc_l]
print(f"12. one law per film (Y17): earlier-law words in the narration: {old or 'none'} {'PASS' if not old else 'FAIL'} | 'Law 6 is yours.' in the script: {'Law 6 is yours.' in sc} | laws on the pole: today's only (buildTown([LAW]) in film.js: {'buildTown([LAW])' in open('film.js').read()})")
