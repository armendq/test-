"""fixwords.py -> words.json: snap the word after each real pause (0.15 s or more of silence in voice.wav) to the measured speech onset,
and the word before it to the measured speech end. Whisper ends phrase-final words 0.1 to 0.3 s early. Run after align.py (it reads words_whisper.json if present)."""
import json, os, shutil, numpy as np, soundfile as sf
if not os.path.exists('words_whisper.json'): shutil.copy('words.json', 'words_whisper.json')
W = json.load(open('words_whisper.json')); a, sr = sf.read('voice.wav'); hop = int(0.005 * sr); win = int(0.015 * sr)
env = np.array([np.sqrt(np.mean(a[i:i + win] ** 2)) for i in range(0, len(a) - win, hop)]); sp = env > 0.012
sil = []; i = 0
while i < len(sp):
    if not sp[i]:
        j = i
        while j < len(sp) and not sp[j]: j += 1
        if (j - i) * 0.005 >= 0.15: sil.append((i * 0.005, j * 0.005 + 0.0075))
        i = j
    else: i += 1
n = 0
on = np.argmax(sp) * 0.005; off = sil[-1][0]                 # first speech onset, last speech end
for s0, s1 in sil:
    if s0 < on or s0 >= off: continue
    k = next((k for k in range(1, len(W)) if W[k]['t1'] > s1 + 0.01), None)      # the first word still sounding after the pause
    if k is None or abs(W[k]['t0'] - s1) > 0.5: continue
    if abs(W[k]['t0'] - (s1 - 0.01)) > 0.02 or abs(W[k - 1]['t1'] - s0) > 0.02: n += 1
    W[k]['t0'] = round(s1 - 0.01, 3); W[k - 1]['t1'] = round(s0, 3)
W[0]['t0'] = round(max(0.0, on - 0.01), 3); W[-1]['t1'] = round(off, 3)
for k, w in enumerate(W):                                   # keep every word at least 0.06 s long and in order
    if k and w['t0'] < W[k - 1]['t0'] + 0.06: w['t0'] = round(W[k - 1]['t0'] + 0.06, 3)
    if k and W[k - 1]['t1'] > w['t0']: W[k - 1]['t1'] = w['t0']
    w['t1'] = round(max(w['t1'], w['t0'] + 0.06), 3)
json.dump(W, open('words.json', 'w')); print('pauses', len(sil) - 1, 'boundaries moved', n, 'last word ends', W[-1]['t1'])
