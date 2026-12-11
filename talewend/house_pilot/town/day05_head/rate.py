"""rate.py -> the narrator rate from Whisper word times on each voice block alone (as checks.py 3), before any picture work."""
import json, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
LJ = json.load(open('lines.json')); wm = WhisperModel('small.en', device='cpu', compute_type='int8'); x, sr = sf.read('voice.wav'); tw = ts = ta = 0; per = []
for l in LJ:
    if l['who'] != 'narrator': continue
    s = x[int(l['t0'] * sr):int(l['t1'] * sr)]; a = resample_poly(np.concatenate([np.zeros(8000), s, np.zeros(8000)]), 16000, sr).astype(np.float32)
    segs, _ = wm.transcribe(a, word_timestamps=True, beam_size=5); w = [q for g in segs for q in g.words]; n = len(l['text'].split()); sp = w[-1].end - w[0].start
    e = np.sqrt(np.convolve(s ** 2, np.ones(int(0.01 * sr)) / int(0.01 * sr), 'same')); on = np.where(e > 0.012)[0]; tw += n; ts += sp; ta += (on[-1] - on[0]) / sr
    per.append((l['i'], round(n / sp, 2), ' '.join(q.word.strip() for q in w)))
print(f'Whisper per block {tw / ts:.2f} w/s over {ts:.2f} s | sound onset to offset {tw / ta:.2f}')
for p in per: print(p)
