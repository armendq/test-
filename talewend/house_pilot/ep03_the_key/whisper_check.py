"""whisper_check.py [model] -> prints the heard text and every difference against script.json (word level, punctuation and case ignored)"""
import sys, json, re, difflib, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else 'small.en', device='cpu', compute_type='int8')
a, sr = sf.read('voice.wav'); a = resample_poly(a, 16000, sr).astype(np.float32)
segs, _ = m.transcribe(a, word_timestamps=True, beam_size=5, vad_filter=False)
hyp = [(re.sub(r"[^a-z0-9']", '', w.word.lower()), w.start, w.end) for s in segs for w in s.words]; hyp = [h for h in hyp if h[0]]
ref = [re.sub(r"[^a-z0-9']", '', w.lower()) for l in json.load(open('script.json')) for w in l.split()]
sm = difflib.SequenceMatcher(a=ref, b=[h[0] for h in hyp], autojunk=False); bad = 0
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag != 'equal': bad += 1; print('DIFF', tag, 'script:', ref[i1:i2], 'heard:', [h[0] for h in hyp[j1:j2]], 'at', round(hyp[min(j1, len(hyp) - 1)][1], 2), 's')
print('script words', len(ref), '| heard', len(hyp), '| differences', bad)
print(' '.join(h[0] for h in hyp))
