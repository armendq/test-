# Where It Goes, long-form 1: music bed and effects, timed from timing.json. Writes audio.wav (stereo, 44.1 kHz).
# New music for this film: one small theme per part (key, tempo and pattern change with the chapter), no reuse of a Short's bed.
import numpy as np, wave, json
T = json.load(open('timing.json')); SH = {s['id']: s for s in T['shots']}
SR = 44100; DUR = T['duration']; NS = int(SR * DUR)
buf = np.zeros(NS + SR)


def add(x, t0, g=1.0, dst=None):
    b = buf if dst is None else dst
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(b), i + len(x))
    if j > i: b[i:j] += g * x[:j - i]


def tt(d): return np.arange(int(SR * d)) / SR
def hann(n): return np.hanning(n)
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)


def bnoise(d, lo, hi, seed):
    n = int(SR * d); r = np.random.default_rng(seed).standard_normal(n); F = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(F, n); return x / (np.max(np.abs(x)) + 1e-9)


_PL = {}
def pluck(freq, d=0.7, dec=5.5, bright=1.0):
    key = (round(freq, 2), d, dec, bright)
    if key not in _PL:
        t = tt(d); s = np.sin(2 * np.pi * freq * t) + 0.5 * bright * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t * 8) + 0.25 * bright * np.sin(2 * np.pi * 3 * freq * t) * np.exp(-t * 14)
        _PL[key] = s * np.exp(-t * dec) * np.minimum(1, t / 0.004)
    return _PL[key]


def sweep(f0, f1, d, dec=0):
    t = tt(d); f = f0 + (f1 - f0) * t / d; ph = 2 * np.pi * np.cumsum(f) / SR; s = np.sin(ph) * hann(len(t))
    return s * np.exp(-t * dec) if dec else s


def section(t0, t1, bpm, chords, pat, meter=4, gain=1.0, pad=True, bells=False, bass=True, seed=0):
    """one part of the film: arpeggio over a chord loop, soft pad, bass on the strong beats, faded at both ends"""
    d = t1 - t0; sb = np.zeros(int(SR * d) + SR); beat = 60.0 / bpm; bar = 0; t = 0.0
    while t < d:
        ch = chords[bar % len(chords)]; lift = 1.0 + 0.12 * ((bar // len(chords)) % 2)
        steps = meter * 2
        for e in range(steps):
            n = ch[pat[e % len(pat)] % len(ch)] + 12 + (12 if e == steps - 2 and bar % 2 else 0)
            add(pluck(mtof(n)), t + e * beat / 2, 0.075 * lift * (1.15 if e % 2 == 0 else 0.75), sb)
        if bass:
            for b in ((0, 2) if meter == 4 else (0,)):
                add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t + b * beat, 0.15, sb)
        if pad:
            dd = meter * beat; tq = tt(dd); env = np.minimum(1, tq / 0.6) * np.minimum(1, (dd - tq) / 0.6)
            p = sum(np.sin(2 * np.pi * mtof(n) * tq) + 0.3 * np.sin(2 * np.pi * mtof(n + 12) * tq) for n in ch)
            add(p * env, t, 0.022, sb)
        if bells:
            for e in range(steps):
                if e % 2 == 1:
                    x = bnoise(0.05, 5000, 11000, seed * 1000 + bar * 8 + e) * np.exp(-tt(0.05) * 60); add(x, t + e * beat / 2, 0.03, sb)
        bar += 1; t += meter * beat
    n = int(SR * d); env = np.ones(len(sb)); fi = int(SR * 0.6); fo = int(SR * 1.4)
    env[:fi] = np.linspace(0, 1, fi); env[n - fo:n] = np.linspace(1, 0, fo); env[n:] = 0
    add(sb * env, t0, gain)


CH = [c[0] for c in T['chapters']] + [DUR]
D_ = [(62, 66, 69), (59, 62, 66), (55, 59, 62), (57, 61, 64)]            # D Bm G A
G_ = [(55, 59, 62), (52, 55, 59), (48, 52, 55), (50, 54, 57)]            # G Em C D
Am = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]            # Am F C G
F3 = [(53, 57, 60), (50, 53, 57), (58, 62, 65), (48, 52, 55)]            # F Dm Bb C (waltz)
Em = [(52, 55, 59), (48, 52, 55), (55, 59, 62), (50, 54, 57)]            # Em C G D
C_ = [(48, 52, 55), (57, 60, 64), (53, 57, 60), (55, 59, 62)]            # C Am F G
SEC = [(100, D_, [0, 1, 2, 1, 2, 1, 0, 1], 4, True), (96, G_, [0, 2, 1, 2, 0, 2, 1, 2], 4, False), (104, Am, [0, 1, 2, 0, 1, 2, 0, 1], 4, False),
       (100, D_, [2, 1, 0, 1, 2, 1, 0, 2], 4, True), (84, F3, [0, 1, 2, 1, 2, 1], 3, True), (96, Em, [0, 2, 1, 2, 0, 1, 2, 1], 4, False),
       (92, C_, [0, 1, 2, 1, 2, 1, 0, 2], 4, True)]
for i, (bpm, chords, pat, meter, bells) in enumerate(SEC):
    a = CH[i] - (0.9 if i else 0); b = CH[i + 1] - (0.6 if i + 1 < len(SEC) else 0)
    section(max(0, a), b, bpm, chords, pat, meter, 1.0, True, bells, True, i)

# ---------------- effects
def at(sid, j=None, u=0.0):
    s = SH[sid]
    if j is None: return s['a'] + u
    l0, l1 = s['lines'][j]; return l0 + (l1 - l0) * u
def swish(t, g=0.07, seed=1): add(bnoise(0.3, 1200, 8000, seed) * hann(int(SR * 0.3)), t, g)
def ding(t, g=0.11): add(sum(pluck(f, 1.2, 3.4) for f in (1318.5, 1975.5, 2637.0)), t, g)
def thunk(t, g=0.26): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def blip(t, f0=500, f1=900, g=0.09, d=0.07): add(sweep(f0, f1, d), t, g)
def buzz(t0, t1, g=0.05, seed=3):
    d = t1 - t0; x = bnoise(d, 180, 2600, seed) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 95 * tt(d)))); e = np.minimum(1, tt(d) / 0.1) * np.minimum(1, (d - tt(d)) / 0.15); add(x * e, t0, g)
def rumble(t0, t1, g=0.04, seed=5):
    d = t1 - t0; x = bnoise(d, 50, 380, seed) * (1 + 0.4 * np.sin(2 * np.pi * 11 * tt(d))); e = np.minimum(1, tt(d) / 0.3) * np.minimum(1, (d - tt(d)) / 0.4); add(x * e, t0, g)
def hoot(t, g=0.1):
    for k, f in enumerate((392, 330)): add(sweep(f, f * 0.96, 0.32) , t + k * 0.42, g)
def twinkle(t0, t1, n=22, g=0.045, seed=9):
    r = np.random.default_rng(seed)
    for k in range(n): add(pluck(mtof(int(r.choice([86, 88, 91, 93, 95, 98]))), 0.4, 9), t0 + (t1 - t0) * k / n, g)

for i, s in enumerate(T['shots']):
    if i == 0: continue
    if s['chapter']: swish(s['a'], 0.11, i); ding(s['a'] + 0.35, 0.1)
    else: swish(s['a'], 0.055, i)
o = SH['o1']; tcut = at('o1', 0, 0.66); buzz(tcut, tcut + 1.8, 0.05, 11); rumble(0.2, 4.2, 0.035)
blip(at('o2', 0, 0.22)); blip(at('o2', 0, 0.6), 600, 1000)
ding(at('o3', 0, 0.55), 0.1)
for u in (0.36, 0.66): blip(at('s8', 0, u), 700, 1100)
ding(at('s9', 1, 0.72), 0.12)
for k in range(3): thunk(at('s7', 1, 0.0) + 1.75 + k * 0.5, 0.12)
t2 = at('c3', 1, 0.42); buzz(t2 - 1.6, t2 + 0.3, 0.05, 13); thunk(t2 + 0.3, 0.2)
rumble(at('c4'), at('c4') + 3.4, 0.04, 6); thunk(at('c4') + 3.5, 0.2)
rumble(at('c5'), SH['c5']['b'], 0.04, 7); rumble(at('c7'), at('c7') + 4.5, 0.04, 8)
hoot(at('c8', 1, 0.45)); hoot(at('c10', 1, 0.0) - 1.2, 0.07)
a3 = at('r3', 0, 0.0)
for n in range(4): thunk(a3 + 0.4 + (n + 0.8) / 1.5, 0.24)
buzz(at('r2', 0, 0.1), at('r2', 0, 0.5), 0.035, 17); thunk(at('r2', 0, 0.9), 0.18)
twinkle(at('r6', 0, 0.05), at('r6', 0, 0.8)); ding(at('r8', 0, 0.28), 0.08); ding(at('r9', 1, 0.42), 0.1)
twinkle(at('h5', 0, 0.6), at('h5', 0, 0.9), 12, 0.04, 21); twinkle(at('h7b', 0, 0.45), at('h7b', 0, 0.8), 12, 0.04, 22)
for k in range(8): blip(at('h2', 0, 0.1) + k * 0.35, 1500, 1900, 0.03, 0.04)
buzz(at('h11', 0, 0.5), at('h11', 1, 0.2), 0.04, 23)
a2 = at('m2', 0, 0.55); buzz(a2, at('m2', 0, 0.98), 0.045, 29)
rumble(at('m3'), SH['m3']['b'], 0.04, 31)
thunk(at('m8', 1, 0.17), 0.28); ding(at('m8', 1, 0.3), 0.08)
for k, u in enumerate((0.1, 0.21, 0.32, 0.43, 0.54, 0.65, 0.76)): blip(at('f3', 0, u), 700 + 60 * k, 1000 + 60 * k, 0.06)
thunk(at('f8', 2, 0.3), 0.26); ding(at('f6', 1, 0.45), 0.09)
ding(at('f9', 0, 0.8), 0.16); twinkle(at('f9', 0, 0.8) + 0.2, at('f9', 0, 0.8) + 2.2, 10, 0.04, 41)

x = buf[:NS]; x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
st = np.stack([x, x], 1); st = (st * 32767).astype('<i2')
w = wave.open('audio.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
print('audio ok', round(NS / SR, 2), 's')
