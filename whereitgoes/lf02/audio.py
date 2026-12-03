# Where It Goes, long-form 2 (letter to Santa): music bed and effects, timed from timing.json. Writes audio.wav (stereo, 44.1 kHz).
# New music for this film: one small theme per part, in keys, tempos and patterns long-form 1 did not use.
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
Bb = [(58, 62, 65), (55, 58, 62), (51, 55, 58), (53, 57, 60)]            # Bb Gm Eb F
A_ = [(57, 61, 64), (54, 57, 61), (50, 54, 57), (52, 56, 59)]            # A F#m D E
Cs = [(49, 52, 56), (45, 49, 52), (52, 56, 59), (47, 51, 54)]            # C#m A E B
F_ = [(53, 57, 60), (50, 53, 57), (46, 50, 53), (48, 52, 55)]            # F Dm Bb C
Eb = [(51, 55, 58), (48, 51, 55), (56, 60, 63), (58, 62, 65)]            # Eb Cm Ab Bb
Dm = [(50, 53, 57), (46, 50, 53), (53, 57, 60), (48, 52, 55)]            # Dm Bb F C (waltz)
Bm = [(59, 62, 66), (55, 59, 62), (50, 54, 57), (57, 61, 64)]            # Bm G D A
SEC = [(88, Bb, [0, 2, 1, 2, 0, 2, 1, 0], 4, False), (104, A_, [0, 1, 2, 1, 0, 2, 1, 2], 4, True), (92, Cs, [2, 0, 1, 0, 2, 1, 0, 1], 4, False),
       (98, F_, [0, 2, 0, 1, 2, 1, 0, 2], 4, False), (102, Eb, [0, 1, 2, 2, 1, 0, 1, 2], 4, True), (90, Dm, [0, 2, 1, 2, 1, 2], 3, True),
       (76, Bm, [0, 1, 2, 1, 0, 1, 2, 1], 4, True)]
for i, (bpm, chords, pat, meter, bells) in enumerate(SEC):
    a = CH[i] - (0.9 if i else 0); b = CH[i + 1] - (0.6 if i + 1 < len(SEC) else 0)
    section(max(0, a), b, bpm, chords, pat, meter, 1.0, True, bells, True, i + 40)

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
def low(t, g=0.09): blip(t, 420, 240, g, 0.16)
buzz(0.2, 2.6, 0.03, 11); add(sweep(900, 300, 0.5), at('o1', 1, 0.45), 0.05)
blip(at('o2', 0, 0.08)); blip(at('o2', 0, 0.2), 600, 1000); blip(at('o2', 0, 0.32), 700, 1100); ding(at('o2', 0, 0.82), 0.09)
for u in (0.25, 0.45, 0.65): blip(at('o3', 0, u), 700, 1100, 0.06)
rumble(at('a1'), SH['a1']['b'], 0.03, 5); twinkle(at('a1', 0, 0.9), at('a1', 1, 0.2), 8, 0.035, 9)
for k in range(3): blip(at('a2', 0, 0.5) + k * 0.4, 600, 900, 0.05)
ding(at('a3', 0, 0.72), 0.1)
for u in (0.15, 0.4, 0.7): blip(at('a4', 2, u), 900, 1200, 0.05, 0.05)
thunk(at('a5', 0, 0.3), 0.2); ding(at('a5', 1, 0.45), 0.08)
low(at('a6', 0, 0.42)); ding(at('a6', 0, 0.72), 0.07)
thunk(at('a7', 0, 0.72), 0.26); ding(at('a7', 1, 0.7), 0.1)
thunk(at('a8', 0, 0.95), 0.2)
twinkle(at('a9', 1, 0.05), at('a9', 1, 0.5), 16, 0.04, 21); buzz(at('a9', 1, 0.6), at('a9', 1, 0.95), 0.03, 23); low(at('a9', 1, 0.88), 0.12)
low(at('m1', 0, 0.55), 0.1)
thunk(at('m2', 0, 0.65), 0.26)
for k in range(4): thunk(at('m2', 1, 0.45) + k * 0.45, 0.1)
low(at('m2', 2, 0.5), 0.1)
swish(at('m3', 0, 0.4), 0.08, 31); ding(at('m3', 1, 0.5), 0.08)
ding(at('m4', 0, 0.72), 0.08); ding(at('m4', 0, 0.86), 0.08)
buzz(at('m5', 0, 0.62), at('m5', 0, 0.8), 0.035, 33); ding(at('m5', 0, 0.9), 0.07)
for u in (0.36, 0.5, 0.72, 0.88): add(sweep(800, 300, 0.35), at('m6', 0, u), 0.05)
ding(at('m7', 0, 0.75), 0.08)
for k in range(5): swish(at('m7', 1, 0.38) + k * 0.25, 0.05, 40 + k)
low(at('m8', 0, 0.8), 0.1); blip(at('m8', 1, 0.7), 900, 1300, 0.07)
ding(at('s1', 0, 0.3), 0.07); thunk(at('s2', 0, 0.42), 0.14); thunk(at('s2', 0, 0.78), 0.14)
buzz(at('s3', 0, 0.28), at('s3', 0, 0.42), 0.03, 51); ding(at('s3', 0, 0.44), 0.1)
for k in range(20): blip(at('s4', 0, 0.1) + k * (SH['s4']['lines'][0][1] - SH['s4']['lines'][0][0]) * 0.75 / 20, 700 + k * 20, 900 + k * 20, 0.03, 0.04)
low(at('s4', 0, 1.0), 0.1)
ding(at('s5', 0, 0.3), 0.07)
for k in range(4): blip(at('s5', 1, 0.1 + k * 0.14), 600 + 80 * k, 900 + 80 * k, 0.05)
swish(at('s6', 0, 0.45), 0.08, 53); ding(at('s6', 0, 0.82), 0.07)
thunk(at('s7', 1, 0.25), 0.16); rumble(at('s8', 0, 0.35), at('s8', 0, 0.95), 0.035, 55); thunk(at('s8', 1, 0.66), 0.26)
ding(at('s9', 0, 0.3), 0.08); ding(at('s9', 1, 0.22), 0.08); ding(at('s9', 2, 0.2), 0.08)
add(sweep(800, 300, 0.4), at('s10', 0, 0.25), 0.05); ding(at('s10', 1, 0.3), 0.07)
low(at('s11', 0, 0.72), 0.09)
for u in (0.3, 0.5): blip(at('g1', 0, u), 900, 1300, 0.06)
ding(at('g2', 0, 0.12) + 0.3, 0.07); ding(at('g2', 0, 0.36) + 0.3, 0.07); low(at('g2', 0, 0.62) + 0.3); low(at('g2', 0, 0.82) + 0.3)
swish(at('g3', 0, 0.3), 0.07, 61); thunk(at('g3', 0, 0.45), 0.14)
low(at('g4', 0, 0.6)); ding(at('g4', 0, 0.82), 0.08)
ding(at('g5', 0, 0.6), 0.07)
low(at('g6', 0, 0.3)); blip(at('g6', 1, 0.4), 1500, 1900, 0.07, 0.08); thunk(at('g6', 1, 0.7), 0.16)
for k in range(5): blip(at('g7', 0, 0.04 + k * 0.03), 1200, 1500, 0.04, 0.04)
thunk(at('g7', 0, 0.55), 0.14)
rumble(at('g8', 0, 0.2), at('g8', 0, 0.9), 0.03, 63)
thunk(at('g9', 0, 0.95), 0.24); twinkle(at('g9', 0, 0.95) + 0.1, at('g9', 0, 0.95) + 1.2, 8, 0.04, 65)
low(at('g10', 0, 0.3)); ding(at('g10', 1, 0.72), 0.14)
for k in range(4): thunk(at('n1', 1, 0.1) + k * (SH['n1']['lines'][1][1] - SH['n1']['lines'][1][0]) * 0.95 / 4 + 0.25, 0.12)
ding(at('n2', 1, 0.5), 0.07); swish(at('n2', 2, 0.2), 0.08, 67)
thunk(at('n3', 0, 0.17), 0.3); ding(at('n3', 0, 0.44), 0.07)
ding(at('n4', 0, 0.1), 0.06); ding(at('n5', 0, 0.9), 0.08)
for k in range(3): add(sweep(330 - 40 * k, 250 - 40 * k, 0.22), at('n6', 1, 0.5 + k * 0.17), 0.12)
ding(at('n7', 0, 0.7), 0.07)
for u in (0.18, 0.52, 0.76): thunk(at('n7', 1, u), 0.12)
low(at('n8', 0, 0.5), 0.1)
twinkle(at('n9', 0, 0.1), at('n9', 0, 0.6), 10, 0.035, 69)
ding(at('n10', 0, 0.3), 0.07); ding(at('n10', 1, 0.5), 0.07)
low(at('n11', 0, 0.6)); ding(at('n11', 1, 0.45), 0.07)
twinkle(at('n12', 0, 0.3), at('n12', 0, 0.95), 14, 0.04, 71)
thunk(at('e1', 0, 0.75), 0.26)
low(at('e2', 0, 0.6), 0.08)
ding(at('e3', 1, 0.3), 0.1)
swish(at('e4', 0, 0.5), 0.07, 73); thunk(at('e4', 0, 0.9), 0.16); ding(at('e4', 0, 0.92), 0.16); twinkle(at('e4', 0, 0.94), at('e4', 0, 1.0) + 2.2, 12, 0.04, 75)

x = buf[:NS]; x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
st = np.stack([x, x], 1); st = (st * 32767).astype('<i2')
w = wave.open('audio.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
print('audio ok', round(NS / SR, 2), 's')
