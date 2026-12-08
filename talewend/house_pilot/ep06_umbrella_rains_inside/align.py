"""align.py [prefix] -> words.json: [{w, t0, t1, line}] using faster-whisper word timestamps mapped onto the script words"""
import sys, json, re, difflib
from faster_whisper import WhisperModel
pre = sys.argv[1] if len(sys.argv) > 1 else ''
lines = json.load(open(f'{pre}lines.json'))
m = WhisperModel('small.en', device='cpu', compute_type='int8')
import soundfile as sf, numpy as np
from scipy.signal import resample_poly
_a, _sr = sf.read(f'{pre}voice.wav'); _a = resample_poly(_a, 16000, _sr).astype(np.float32)
segs, _ = m.transcribe(_a, word_timestamps=True, beam_size=5, vad_filter=False)
hyp = []
for s in segs:
    for w in s.words: hyp.append((re.sub(r"[^a-z0-9']", '', w.word.lower()), w.start, w.end))
hyp = [h for h in hyp if h[0]]
ref = []
for L in lines:
    for w in L['text'].split(): ref.append(dict(w=w, key=re.sub(r"[^a-z0-9']", '', w.lower()), line=L['i']))
sm = difflib.SequenceMatcher(a=[r['key'] for r in ref], b=[h[0] for h in hyp], autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): ref[i1 + k]['t0'] = hyp[j1 + k][1]; ref[i1 + k]['t1'] = hyp[j1 + k][2]
    elif tag == 'replace' and j2 > j1:          # spread the unmatched script words over the heard span
        a, b = hyp[j1][1], hyp[j2 - 1][2]; n = i2 - i1
        for k in range(n): ref[i1 + k]['t0'] = a + (b - a) * k / n; ref[i1 + k]['t1'] = a + (b - a) * (k + 1) / n
# fill anything still missing by interpolation inside its line, then clamp to the line window
by = {L['i']: L for L in lines}
for i, r in enumerate(ref):
    if 't0' not in r:
        prev = next((ref[j]['t1'] for j in range(i - 1, -1, -1) if 't1' in ref[j]), by[r['line']]['t0'])
        nxt = next((ref[j]['t0'] for j in range(i + 1, len(ref)) if 't0' in ref[j]), by[r['line']]['t1'])
        r['t0'] = prev; r['t1'] = max(prev + 0.08, min(nxt, prev + 0.4))
miss = sum(1 for tag, *_ in sm.get_opcodes() if tag != 'equal')
for r in ref:
    L = by[r['line']]; r['t0'] = round(min(max(r['t0'], L['t0'] - 0.05), L['t1']), 3); r['t1'] = round(min(max(r['t1'], r['t0'] + 0.06), L['t1'] + 0.15), 3); del r['key']
json.dump(ref, open(f'{pre}words.json', 'w'))
print('script words', len(ref), 'heard', len(hyp), 'non-equal blocks', miss)
print(' '.join(h[0] for h in hyp))
