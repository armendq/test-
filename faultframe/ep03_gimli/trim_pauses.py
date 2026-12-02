"""trim_pauses.py <episode dir> <raw dir> [inner=0.22] [between=0.16]
Shortens silences inside each narrated line to `inner` seconds and sets the gap between lines to `between`
(0.2 s before lines 12 and 15). Only silent runs are shortened: 0.11 s of the silence is kept on each side, so no word is cut.
Reads <raw dir>/voice.wav and lines.json (the untouched take), writes <episode dir>/voice.wav and lines.json."""
import sys, os, json, numpy as np, soundfile as sf
ep, raw = sys.argv[1], sys.argv[2]; INNER = float(sys.argv[3]) if len(sys.argv) > 3 else 0.22; BETWEEN = float(sys.argv[4]) if len(sys.argv) > 4 else 0.16
a, sr = sf.read(os.path.join(raw, 'voice.wav')); L = json.load(open(os.path.join(raw, 'lines.json')))
peak = np.abs(a).max(); win = int(0.01 * sr)
def rms(x): return np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode='same'))
out = [np.zeros(int(0.12 * sr))]; t = 0.12; new = []; report = []
for i, l in enumerate(L):
    x = a[int(l['t0'] * sr): int(l['t1'] * sr)].copy(); e = rms(x); q = e < 0.02 * peak
    keep = np.ones(len(x), bool); runs = []; j = 0
    while j < len(q):
        if q[j]:
            k = j
            while k < len(q) and q[k]: k += 1
            d = (k - j) / sr
            if j > int(0.05 * sr) and k < len(q) - int(0.05 * sr) and d > INNER + 0.02:      # inside the line only
                m = int(INNER / 2 * sr); keep[j + m: k - m] = False; runs.append((round(l['t0'] + j / sr, 2), round(d, 2)))
            j = k
        else: j += 1
    y = x[keep]
    # 4 ms fades at every splice point (all inside silence)
    idx = np.where(np.diff(keep.astype(int)) != 0)[0]
    pos = np.cumsum(keep) - 1
    for s in idx[::2]:
        p = pos[s]; f = int(0.004 * sr)
        if p - f > 0 and p + f < len(y): y[p - f:p] *= np.linspace(1, 0, f); y[p:p + f] *= np.linspace(0, 1, f)
    new.append(dict(l, t0=round(t, 3), t1=round(t + len(y) / sr, 3))); out.append(y); t += len(y) / sr
    report.append((l['i'], runs, round((len(x) - len(y)) / sr, 2)))
    if i + 1 < len(L):
        p = 0.2 if l['i'] + 1 in (12, 15) else BETWEEN; out.append(np.zeros(int(p * sr))); t += p
out.append(np.zeros(int(1.3 * sr))); v = np.concatenate(out)
sf.write(os.path.join(ep, 'voice.wav'), v, sr); json.dump(new, open(os.path.join(ep, 'lines.json'), 'w'), indent=1)
for r in report: print('line', r[0], 'silences shortened', r[1], 'saved', r[2], 's')
print('raw last word end', L[-1]['t1'], '-> trimmed', new[-1]['t1'], '| voice.wav', round(len(v) / sr, 2), 's')
