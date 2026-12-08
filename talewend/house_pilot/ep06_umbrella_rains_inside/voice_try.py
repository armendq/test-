"""voice_try.py: speaks alternative delivery directions for single lines (voice.json "try": {"10": ["[..] text", ..]}) and prints length and heard words, so the pick is measured. Uses the cache of voice_run.py."""
import sys, json, re, numpy as np, soundfile as sf
src = open('voice_run.py').read().split("if len(sys.argv) > 1 and sys.argv[1] == 'test':")[0]; sys.argv = ['voice_run.py']; exec(src)
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8'); norm = lambda s: re.sub(r"[^a-z0-9' ]", '', s.lower()).split()
TRY = json.load(open('try.json'))
for n, alts in TRY.items():
    n = int(n)
    for k, text in enumerate([EP['say'].get(str(n), LINES[n - 1])] + alts):
        assert ' '.join(re.sub(r'\[[^\]]*\]', ' ', text).split()) == LINES[n - 1], text
        x = decode(raw(text, settings(n)), float(EP['tempo'])); nz = np.where(np.abs(x) > 0.008)[0]; x = x[max(0, nz[0] - 200): nz[-1] + 1500]; x, cut = cap_inner(x, float(EP['inner']))
        a = resample_poly(x / np.abs(x).max() * 0.9, 16000, SR).astype(np.float32); segs, _ = m.transcribe(a, beam_size=5); heard = norm(' '.join(s.text for s in segs)); ok = heard == norm(LINES[n - 1])
        print(f'line {n:2d} alt {k} {len(x) / SR:5.2f} s {len(LINES[n - 1].split()) / (len(x) / SR):.2f} w/s cut {cut:.2f} words {"ok " if ok else "DIFF " + " ".join(heard)} | {text[:60]}')
print('credits', tts.credits())
