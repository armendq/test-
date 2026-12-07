"""audio.py (the train that did not stop at As, 1951) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']; LAST = L[-1]['t1']
W = TM['w']; T = lambda l, w, f=0.5: W.get(f'{l}:{w}', LT(l) + f * (LE(l) - LT(l)))      # a word time; a reworded line falls back to a fraction of the line (as film.js does)
def add(x, t0, g=1.0, pan=0.0, to=None):
    b = buf if to is None else to; i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(b), i + len(x))
    if j > i: b[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; b[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
tt = lambda d: np.arange(int(SR * d)) / SR
def bnoise(d, lo, hi, seed):
    n = int(SR * d); r = np.random.default_rng(seed).standard_normal(n); F = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(F, n); return x / (np.max(np.abs(x)) + 1e-9)
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
def pluck(f, d=0.6, dec=6.0, bright=1.0):
    t = tt(d); s = np.sin(2 * np.pi * f * t) + 0.5 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 8) + 0.25 * bright * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)
    return s * np.exp(-t * dec) * np.minimum(1, t / 0.004)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def pad(notes, d, a=0.6, r=0.8): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.35 * np.sin(2 * np.pi * mtof(n + 12) * t + 1) + 0.2 * np.sin(2 * np.pi * mtof(n) * 1.004 * t) for n in notes) * env(d, a, r) / len(notes)
# three more building blocks for this film: a low thump with an instant attack, a short noise burst, a set of damped partials (wood, metal, a bell)
def boom(f0, f1, d, dec=14.0): t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 25); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec) * np.minimum(1, t / 0.002) * np.minimum(1, (d - t) / 0.02)
def burst(d, lo, hi, dec, seed, a=0.002): t = tt(d); return bnoise(d, lo, hi, seed) * np.exp(-t * dec) * np.minimum(1, t / a) * np.minimum(1, (d - t) / 0.008)
def ring(parts, d): t = tt(d); return sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t * k) for i, (f, a, k) in enumerate(parts)) * np.minimum(1, t / 0.0015) * np.minimum(1, (d - t) / 0.01)
def stack(*xs):
    y = np.zeros(max(len(x) for x in xs))
    for x in xs: y[:len(x)] += x
    return y

# ------------------------------------------------ cues: the cuts of film.js (line starts and single words), the hit on the pole, the brakes, the halt, the postcard
C_ = dict(two=LT(2) - 0.12, inside=T(2, 'most', 0.54) - 0.1, station=LT(3) - 0.12, xray=LT(4) - 0.12, hero=LT(5) - 0.12, run=LT(7) - 0.12, asked=LT(8) - 0.12, selb=T(8, 'days', 0.43) - 0.1,
          split=LT(9) - 0.12, mech=LT(10) - 0.12, sw=LT(11) - 0.12, doc=T(11, 'doctor', 0.72) - 0.3, end=LT(12) - 0.12)
TB = max(C_['hero'] + 1.2, T(6, 'breaks', 0.18))                 # the engine goes through the pole
TS = max(TB + 0.5, T(6, 'stops', 0.43)); TH = max(TS + 1.0, C_['run'] - 0.1)      # the brakes go on; the train stands, just before the cut to the meadow
PC = T(12, 'kidnapped', 0.62) - 0.3; TF = T(12, 'choose', 0.85)   # the postcard starts to fall; the last word
TT_ = np.arange(len(buf)) / SR

# ------------------------------------------------ music: 84 bpm, D minor. The train: a tense pulse on the same grid as the exhaust beats; inside the car: a low chord;
# the station: sixteenths, rising; the handbrakes: a heartbeat; the barrier: one held fifth; then nothing until the meadow. Days later: F major, warm; the split: falling
# notes; the trick and the switch: a plucked, curious figure (D dorian); the border post: a held chord; the postcard: bright.
beat = 60 / 84; bar = 4 * beat
Dm, Bb, Gm, A, F, C, G = (50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52), (53, 57, 60), (48, 52, 55), (43, 47, 50)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
def music(a, b, fn, fi=0.12, fo=0.35, grid=None):
    """Bars of one section, played into their own buffer and faded in at a and out after b. grid=None: the bars sit on the grid of the train (from 0); otherwise the first bar starts at grid."""
    g0 = 0.0 if grid is None else grid; m = np.zeros_like(buf); k0 = int((a - g0) / bar)
    for k in range(k0, int((b + fo - g0) / bar) + 1): fn(g0 + k * bar, k - k0, m)
    buf[:] += m * ((np.clip((TT_ - a) / fi, 0, 1) if a > 0 else 1.0) * np.clip((b + fo - TT_) / fo, 0, 1))[:, None]
def heart(t, g, m):             # lub-dub: a low drum with enough above 150 Hz to be heard on a phone
    add(stack(boom(105, 52, 0.2, 16), 0.5 * boom(210, 104, 0.14, 24), 0.45 * burst(0.09, 120, 520, 38, 71)), t, g, to=m); add(stack(boom(92, 48, 0.16, 20), 0.5 * boom(184, 96, 0.12, 28), 0.4 * burst(0.07, 120, 520, 45, 72)), t + 0.24, g * 0.6, to=m)
def m_chase(t0, j, m):          # frame 0 and the two men closer: the pulse, already running
    ch = [Dm, Dm, Bb, A][j % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.3, 0.8), t0, 0.085, to=m)
    for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.3, 11, 0.6), t0 + e * beat / 2, 0.042 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1), to=m)
    for bt in (0, 2): add(sweep(68, 44, 0.2, 16), t0 + bt * beat, 0.15, to=m)
def m_inside(t0, j, m):         # inside the car: the low chord and slow notes
    ch = [Dm, Dm, Bb, A][j % 4]; add(pad([n - 12 for n in ch], bar + 0.8, 0.5, 1.0), t0, 0.09, to=m)
    for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.035, to=m)
def m_station(t0, j, m):        # it does not stop: sixteenths, rising
    ch = [Bb, C, Dm, A][j % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.4, 0.3, 0.6), t0, 0.09, to=m)
    for e in range(16): add(pluck(mtof(ch[pat[e % 8]] + 12), 0.2, 14, 0.7), t0 + e * beat / 4, 0.03 + 0.02 * (e % 4 == 0), pan=0.25 * (1 if e % 2 else -1), to=m)
    for bt in range(4): add(sweep(72, 46, 0.18, 16), t0 + bt * beat, 0.15, to=m)
def m_xray(t0, j, m):           # hands near the handbrakes: a heartbeat under the train
    ch = [Dm, Gm, A, A][j % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.4, 0.8), t0, 0.085, to=m)
    for bt in range(4): heart(t0 + bt * beat, 0.17, m)
    for e in (1, 3, 5, 7): add(pluck(mtof(ch[pat[e]] + 12), 0.25, 13, 0.6), t0 + e * beat / 2, 0.03, pan=0.3 * (1 if e % 4 == 1 else -1), to=m)
def m_barrier(t0, j, m): add(pad([45, 52], bar + 0.6, 0.5, 0.8), t0, 0.06, to=m)           # the barrier ahead: the music thins to one held fifth
def m_asked(t0, j, m): add(pad([50, 57], bar + 0.9, 0.9, 1.0), t0, 0.045, to=m)             # nobody had asked: one soft open fifth
def m_selb(t0, j, m):           # days later: warm
    ch = [F, C, Dm, Bb][j % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.0), t0, 0.09, to=m); add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t0, 0.08, to=m)
    for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.04, to=m)
def m_split(t0, j, m):          # 77 go home, about 30 stay: gentle, falling notes, no triumph
    ch = [Dm, Bb, Gm, A][j % 4]; add(pad([n - 12 for n in ch] + [ch[1]], bar + 0.8, 0.6, 1.0), t0, 0.085, to=m)
    for e, n in ((0, 2), (3, 1), (6, 0)): add(pluck(mtof(ch[n] + 12), 1.0, 3.6, 0.35), t0 + e * beat / 2, 0.04, to=m)
RIFF = ([(0, 62), (2, 65), (3, 69), (5, 71), (6, 69)], [(0, 67), (2, 71), (3, 74), (5, 76), (6, 74)])
def m_mech(t0, j, m):           # the trick: curious, plucked
    ch = [Dm, G][j % 2]; add(pad([n - 12 for n in ch], bar + 0.4, 0.4, 0.8), t0, 0.045, to=m)
    for e, n in RIFF[j % 2]: add(pluck(mtof(n), 0.22, 16, 0.8), t0 + e * beat / 2, 0.05, pan=0.25 * (1 if e % 2 else -1), to=m)
    for bt in (0, 2): add(pluck(mtof(ch[0]), 0.5, 7, 0.3), t0 + bt * beat, 0.07, to=m)
def m_switch(t0, j, m):         # the switch and the signal: the same figure, moving up
    ch = [Bb, C, Dm, Dm][j % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.4, 0.8), t0, 0.05, to=m)
    for e, k in ((0, 0), (2, 1), (3, 2), (5, 3), (6, 2)): add(pluck(mtof((ch + (ch[0] + 12,))[k] + 12), 0.22, 16, 0.8), t0 + e * beat / 2, 0.05, pan=0.25 * (1 if e % 2 else -1), to=m)
    for bt in (0, 2): add(pluck(mtof(ch[0]), 0.5, 7, 0.3), t0 + bt * beat, 0.07, to=m); add(sweep(68, 44, 0.2, 16), t0 + bt * beat, 0.08, to=m)
def m_end(t0, j, m):            # the border post, the rails gone: a held chord
    ch = [Dm, Bb][j % 2]; add(pad([n - 12 for n in ch], bar + 0.8, 0.6, 1.0), t0, 0.085, to=m)
    for e in (0, 4): add(pluck(mtof(ch[2] + 12), 1.0, 3.6, 0.35), t0 + e * beat / 2, 0.035, to=m)
def m_post(t0, j, m):           # the postcard: bright
    ch = [F, Bb][j % 2]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.12, 1.2), t0, 0.08, to=m); add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t0, 0.1, to=m)
    for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.8, 4.5), t0 + e * beat / 2, 0.04, pan=0.25 * (1 if e % 2 else -1), to=m)
music(0.0, C_['inside'], m_chase, fo=0.08); music(C_['inside'], C_['station'], m_inside, 0.06, 0.12); music(C_['station'], C_['xray'], m_station, 0.06, 0.2)
music(C_['xray'], C_['hero'], m_xray, 0.1, 0.3); music(C_['hero'], TB, m_barrier, 0.3, 0.05)
music(C_['asked'], C_['selb'], m_asked, 0.3, 0.5, grid=C_['asked']); music(C_['selb'], C_['split'], m_selb, 0.05, 0.5, grid=C_['selb']); music(C_['split'], C_['mech'], m_split, 0.05, 0.5, grid=C_['split'])
music(C_['mech'], C_['sw'], m_mech, 0.03, 0.3, grid=C_['mech']); music(C_['sw'], C_['end'], m_switch, 0.03, 0.4, grid=C_['sw']); music(C_['end'], PC + 0.36, m_end, 0.05, 0.3, grid=C_['end'])
music(PC + 0.36, TF, m_post, 0.02, 0.35, grid=PC + 0.36)

# ------------------------------------------------ the train: four exhaust beats to a wheel turn (eight to a beat of the music), rail joints in pairs, wind.
# Outside it is heard as it is; inside the car (from 2:most to line 3) dull and low; at 6:stops it slows and stands at TH.
chf = np.zeros_like(buf); clk = np.zeros_like(buf); wnd = np.zeros_like(buf); step = beat / 8; ACC = (1.0, 0.5, 0.72, 0.5)
def chuff(d, seed): t = tt(d); return (bnoise(d, 160, 1400, seed) + 0.2 * bnoise(d, 1400, 5000, seed + 1) + 0.4 * bnoise(d, 55, 190, seed + 2)) * np.exp(-t * 3.4 / d) * np.minimum(1, t / 0.005)
def clack(seed): return stack(0.9 * boom(250, 140, 0.07, 46), 0.55 * burst(0.03, 1200, 5200, 130, seed), 0.22 * ring([(1730, 1, 75), (2610, 0.6, 95)], 0.06))
CH = [[chuff(0.086, 100 + 10 * a + s) for s in range(3)] for a in range(4)]; CK = [clack(200 + s) for s in range(4)]
slow = lambda t: 1.0 if t < TS else max(0.22, (1 - (t - TS) / (TH - TS)) ** 0.7)
t = 0.0; k = 0
while t < TH:
    s = slow(t)
    if s == 1.0: add(CH[k % 4][(k // 4) % 3], t, 0.2 * ACC[k % 4], pan=0.12 * (-1) ** k, to=chf); t = (k + 1) * step
    else: add(chuff(min(0.3, 0.086 / s), 300 + k), t, 0.2 * ACC[k % 4] * (0.45 + 0.55 * s), pan=0.12 * (-1) ** k, to=chf); t += step / s
    k += 1
t = 0.0; k = 0
while t < TH:
    s = slow(t)
    for o, g, pn in ((0.0, 0.15, -0.35), (0.5, 0.09, 0.4)):          # the axles of this car, then of the next one
        add(CK[k % 4], t + o * beat / s, g, pn, to=clk); add(CK[(k + 1) % 4], t + o * beat / s + 0.085 / s, g * 0.85, pn, to=clk)
    t += beat / s; k += 1
d = TH + 0.5; add(bnoise(d, 280, 2200, 17) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.37 * tt(d) + 1) ** 2), 0.0, 0.04, to=wnd)
ins = sosfilt(butter(2, 700, 'lp', fs=SR, output='sos'), 0.6 * chf + 1.4 * clk, axis=0); d = C_['station'] - C_['inside'] + 0.3
add(bnoise(d, 32, 150, 3) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.9 * tt(d))), C_['inside'] - 0.1, 0.07, to=ins)
inn = np.clip((TT_ - C_['inside']) / 0.04, 0, 1) * np.clip((C_['station'] - TT_) / 0.04, 0, 1)
GX = [(0, 1.0), (C_['two'], 1.0), (C_['two'] + 0.05, 0.92), (C_['station'] - 0.01, 0.7), (C_['station'] + 0.45, 1.3), (C_['station'] + 1.0, 0.8), (C_['xray'] - 0.75, 0.8), (C_['xray'] - 0.12, 1.25),
      (C_['xray'] + 0.05, 0.55), (C_['hero'] - 0.05, 0.55), (C_['hero'] + 0.1, 0.75), (TB, 1.4), (TB + 0.5, 1.1), (TS, 1.0), (TH, 0.5), (TH + 0.06, 0.0)]
gx = np.interp(TT_, [p[0] for p in GX], [p[1] for p in GX])
buf[:] += (chf + clk + wnd) * (gx * (1 - inn))[:, None] + ins * inn[:, None]

# ------------------------------------------------ effects
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.1, 3.6) for k in (1, 1.5, 2)) * env(1.1, 0.004, 0.3), t, g)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def paperflick(t, g=0.12): add(bnoise(0.16, 1800, 9000, int(t * 13)) * np.exp(-tt(0.16) * 22) * np.minimum(1, tt(0.16) / 0.01), t, g)
def pop_(t, f=880, g=0.06): add(pluck(f, 0.18, 22, 0.4), t, g)
def wind(t0, t1, g=0.05, seed=17):      # three bands that rise and fall on their own, so the wind moves
    d = t1 - t0; t = tt(d); add(sum(a * bnoise(d, lo, hi, seed + i) * (0.35 + 0.65 * np.sin(2 * np.pi * f * t + 1 + 2 * i) ** 2) for i, (lo, hi, a, f) in enumerate(((250, 600, 1.0, 0.31), (600, 1100, 0.8, 0.43), (1100, 2600, 0.3, 0.57)))) * env(d, 0.4, 0.7), t0, g)
def cut(t, seed, g=0.09): whoosh(t - 0.1, 0.32, 300, 6000, g, seed)
def woodcrack(t, g, seed, n=1):         # wood breaking: the snap, the body of the pole, then the fibres going one after another
    add(burst(0.08, 450, 7000, 60, seed), t, g); add(ring([(390, 1, 36), (910, 0.7, 48), (1540, 0.5, 62), (2470, 0.3, 80)], 0.13), t, 0.6 * g)
    for i in range(n): add(burst(0.05, 800, 6000, 80, seed + 1 + i), t + 0.032 * (i + 1) + 0.01 * i * i, g * 0.6 * 0.7 ** i, pan=0.4 * (-1) ** i)
def tick(t, g, seed, pan=0.0):          # one splinter landing
    f = 650 + 1500 * np.random.default_rng(seed).random(); add(stack(ring([(f, 1, 95), (f * 2.31, 0.5, 140)], 0.05), 0.5 * burst(0.015, 2500, 9000, 220, seed)), t, g, pan)
def bell(t, g, pan=0.0, f=880.0): add(ring([(f, 1, 6), (f * 2.0, 0.5, 8), (f * 2.76, 0.4, 10), (f * 4.07, 0.25, 14), (f * 5.4, 0.12, 20)], 0.7) * env(0.7, 0.002, 0.2), t, g, pan)
def whistle(t0, d, g, hold=1.0, f=(698.5, 880.0), seed=40, pan=0.0):
    """A steam whistle: two flute-like tones (no reed, few overtones) with breath around each tone and steam above. The pitch comes up with the steam and sags at the end. hold: the level after the first half second."""
    t = tt(d); wob = np.cumsum(np.random.default_rng(seed).standard_normal(len(t))); wob = wob / (np.abs(wob).max() + 1e-9)
    bend = (1 - 0.07 * np.exp(-t / 0.05) - 0.035 * np.clip((t - (d - 0.3)) / 0.3, 0, 1)) * (1 + 0.004 * np.sin(2 * np.pi * 5.3 * t) + 0.004 * wob); x = 0
    for i, fq in enumerate(f):
        ph = 2 * np.pi * np.cumsum(fq * bend) / SR
        x = x + (1.0 - 0.25 * i) * (np.sin(ph) + 0.22 * np.sin(2 * ph + 1) + 0.07 * np.sin(3 * ph + 2)) + 0.8 * bnoise(d, fq * 0.9, fq * 1.1, seed + 1 + i) * (0.7 + 0.3 * np.sin(2 * np.pi * 19 * t + i))
    x = x + 0.45 * bnoise(d, 2200, 9000, seed + 5) * (1 + 1.5 * np.exp(-t / 0.09))
    e = np.minimum(1, t / 0.07) * np.minimum(1, (d - t) / 0.25) * (hold + (1 - hold) * np.clip(1 - (t - 0.45) / 0.35, 0, 1)); add(x * e / 2.6, t0, g, pan)
def squeal(t0, d, g, seed=50):          # brake blocks on the tyres: one high tone with a second, untuned one, uneven, sinking as the train stands; grinding underneath
    t = tt(d); u = t / d; wob = np.cumsum(np.random.default_rng(seed).standard_normal(len(t))); wob = wob / (np.abs(wob).max() + 1e-9)
    ph = 2 * np.pi * np.cumsum(2380 * (1 - 0.09 * u ** 2) * (1 + 0.005 * np.sin(2 * np.pi * 8.5 * t) + 0.012 * wob)) / SR
    x = np.sin(ph) + 0.5 * np.sin(1.34 * ph + 1) + 0.25 * np.sin(2 * ph + 2) + 0.3 * bnoise(d, 1700, 5200, seed)
    add(x * (0.55 + 0.45 * np.sin(2 * np.pi * 2.7 * t + 0.6) ** 2) * (0.5 + 0.9 * u) * env(d, 0.18, 0.1) / 1.6, t0, g, pan=-0.15)
    add(bnoise(d, 90, 420, seed + 1) * (0.4 + 0.6 * u) * env(d, 0.2, 0.12), t0, g * 1.2)
def steam(t0, d, g, seed=60):           # the long hiss of a standing engine
    t = tt(d); e = np.minimum(1, t / 0.3) * np.exp(-np.maximum(0, t - 0.3) * 1.7) * np.minimum(1, (d - t) / 0.4); add((bnoise(d, 1400, 10000, seed) + 0.5 * bnoise(d, 350, 1400, seed + 1)) * e, t0, g, pan=-0.1)
def bird(t, kind, g=0.03, pan=0.0):
    if kind == 0:
        for i in range(3): add(sweep(3100 + 150 * i, 4300 + 150 * i, 0.07), t + 0.11 * i, g, pan)
    elif kind == 1: add(sweep(4100, 3500, 0.13), t, g, pan); add(sweep(3000, 2600, 0.18), t + 0.16, g * 0.9, pan)
    else:
        for i in range(6): add(sweep(4700, 5400, 0.04), t + 0.055 * i, g * 0.8, pan)
def boot(t, g, far, seed, pan=0.0):     # a boot on gravel: the heel, then the stones giving way; duller with distance
    hi = 5200 - 3400 * far; add(burst(0.075, 450, hi, 42, seed, 0.004), t, g, pan); add(burst(0.05, 1400, hi + 1200, 55, seed + 1, 0.004), t + 0.028, 0.5 * g, pan); add(boom(115, 65, 0.06, 45), t, 0.5 * g * (1 - far), pan)
def metal(t, g, parts, d=0.22, low=(150, 80), pan=0.0): add(stack(ring(parts, d), 0.8 * boom(low[0], low[1], 0.1, 40), 0.5 * burst(0.012, 2000, 8000, 300, int(t * 10))), t, g, pan)
def airhiss(t0, d, g, seed=70): t = tt(d); add((bnoise(d, 2200, 10000, seed) * np.exp(-t * 1.6) + 0.5 * bnoise(d, 700, 2200, seed + 1) * np.exp(-t * 4)) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.3), t0, g)
VALVE = [(196, 1, 30), (523, 0.6, 40), (1187, 0.45, 55), (2140, 0.3, 70), (3310, 0.15, 90)]; LEVER = [(310, 1, 35), (790, 0.8, 30), (1460, 0.6, 40), (2390, 0.4, 55), (3650, 0.25, 70)]; BLADE = [(1250, 0.8, 60), (2900, 1, 80), (4300, 0.5, 100)]

# frame 0 (line 1): the hit, at 0.0 and with no fade: a low thump and the pole cracking, splinters; the train is already running (above)
add(stack(boom(125, 48, 0.32, 12), 0.45 * boom(250, 96, 0.2, 20), 0.6 * burst(0.12, 70, 420, 30, 1)), 0.0, 0.36); woodcrack(0.0, 0.21, 2, 2)
for i in range(5): tick(0.07 + 0.09 * i * (1 + 0.12 * i), 0.05 * 0.8 ** i, 10 + i, pan=0.5 * (-1) ** i)
# line 3: the last station. The bell on the platform, the engine coming past, the whistle in the pause after "It does not stop.", the last car whipping away
st = C_['station']
for i in range(4): bell(st - 0.05 + 0.29 * i, 0.1 * 0.7 ** i, pan=0.35)
whoosh(st - 0.4, 0.85, 220, 3600, 0.13, 6); whoosh(st + 0.45, 0.7, 220, 3000, 0.07, 7, rise=False)
whistle(T(3, 'runs', 0.4) - 0.6, 0.95, 0.09, hold=0.5)
whoosh(C_['xray'] - 0.8, 0.82, 250, 5000, 0.14, 8)
# line 5: the barrier ahead: a long whistle, starting in the pause before the line (the exhaust beats swell with GX)
whistle(LT(5) - 0.33, 1.9, 0.09, hold=0.45, seed=44)
# line 6: through the pole at 6:breaks; brakes from 6:stops; the train stands at TH: the buffers close up, a long hiss of steam
add(stack(boom(140, 42, 0.45, 9), 0.45 * boom(280, 90, 0.25, 16), 0.7 * burst(0.2, 60, 500, 18, 2)), TB, 0.42); woodcrack(TB, 0.4, 20, 2); rs = np.random.default_rng(6)
for i in range(18): q = rs.random() ** 1.2; tick(TB + 0.1 + 1.05 * q, 0.075 * (1 - 0.6 * q), 30 + i, pan=float(rs.uniform(-0.7, 0.7)))      # the splinters come down, the last ones in the pause after "through"
squeal(TS, TH - TS + 0.05, 0.035); metal(TH, 0.13, LEVER, low=(120, 60)); metal(TH + 0.13, 0.08, VALVE, low=(110, 58), pan=0.3); steam(TH - 0.45, 3.0, 0.09)
# line 7 and the first sentence of line 8: the meadow. Air, birds; four men land on the gravel and run back along the track, their boots fading away
d = C_['selb'] - C_['run'] + 0.3; add(bnoise(d, 300, 1600, 23) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * tt(d)) ** 2) * env(d, 0.6, 0.4), C_['run'], 0.012)
t = C_['run'] + 0.5; k = 0
while t < C_['selb'] - 0.35: bird(t, k % 3, 0.04 if k % 2 else 0.05, pan=0.55 * (-1) ** k); t += 0.8 + 0.27 * (k % 3); k += 1
RUN = LT(8) + 1.3
for n, d0 in enumerate((0.0, 0.34, 0.18, 0.7)):
    tl = C_['run'] + d0 + 0.4; pn = 0.3 - 0.2 * n; gn = 1.0 if n < 2 else 0.55; add(boom(105, 55, 0.11, 30), tl, 0.13 * gn, pn); boot(tl, 0.12 * gn, 0, 400 + n, pn)
    t = tl + 0.2; k = 0
    while t < RUN: far = (t - tl) / (RUN - tl); boot(t, 0.14 * gn * (1 - far) ** 1.1, far, 500 + 37 * n + k, pn * (1 - far)); t += 0.196 * (1 + 0.05 * (n - 1.5)); k += 1
# line 8, 8:days: days later, Selb. Line 9: the two counters
cut(C_['selb'], 11, 0.06); cut(C_['split'], 12, 0.045); pop_(LT(9) + 0.12, 523.3, 0.04); pop_(T(9, 'about', 0.42), 440, 0.04)
# line 10: the trick. At 10:shut the cock closes: a metal clunk, and the air in the pipe hisses away; the three emergency handles are crossed out, the three handbrakes stay
cut(C_['mech'], 13, 0.07); tv = T(10, 'shut', 0.37) + 0.3; metal(tv, 0.2, VALVE); airhiss(tv + 0.04, 2.0, 0.06)
TTH = max(tv + 0.5, T(10, 'that', 0.66)); TON = max(TTH + 0.6, LE(10) - 1.2)
for i in range(3): pop_(TTH + 0.05 + 0.2 * i, 392 - 40 * i, 0.045); pop_(TON + 0.1 * i, 1046.5 + 130 * i, 0.025)
# line 11: coal wagons roll through; the lever goes over and the blade closes on the rail near 11:switch; the doctor's signal at 11:doctor, answered from the cab just before 11:today
cut(C_['sw'], 14, 0.05)
for i in range(3): add(CK[i], C_['sw'] + 0.35 + 0.55 * i, 0.035, -0.3 + 0.3 * i); add(CK[i + 1], C_['sw'] + 0.44 + 0.55 * i, 0.03, -0.3 + 0.3 * i)
sw = T(11, 'switch', 0.44); metal(sw - 0.66, 0.11, LEVER, pan=-0.2); metal(sw - 0.08, 0.1, BLADE, d=0.09, low=(200, 110), pan=0.2)
cut(C_['doc'], 15, 0.04); td = T(11, 'doctor', 0.72); add(pluck(880.0, 0.5, 7, 0.3), td, 0.05); add(pluck(1174.7, 0.8, 5, 0.3) * env(0.8, 0.004, 0.2), td + 0.26, 0.045)
add((pluck(587.3, 0.8, 5, 0.3) + 0.6 * pluck(1174.7, 0.8, 5, 0.3)) * env(0.8, 0.004, 0.2), T(11, 'today', 0.9) - 0.1, 0.05)
# line 12: the border post, the rails torn up: wind to the end. The newspaper strip; the postcard falls from PC and lands: a paper thump and a small bright chord;
# a short bright chord under the last word, a small bell for the subscribe line. Nothing rings on after DUR - 0.2.
cut(C_['end'], 16, 0.05); wind(C_['end'] - 0.1, DUR, 0.04, 19); paperflick(C_['end'] + 0.35, 0.06)
whoosh(PC - 0.02, 0.34, 300, 6000, 0.1, 31); add(stack(boom(150, 60, 0.16, 22), 0.4 * burst(0.05, 250, 2000, 60, 32)), PC + 0.33, 0.3); paperflick(PC + 0.33, 0.05)
add(sum(pluck(f, 0.9, 5.0) for f in (1396.9, 1760.0, 2093.0)) * env(0.9, 0.004, 0.25), PC + 0.36, 0.04)
for i, n in enumerate((41, 53, 57, 60, 65, 69, 72, 77)): add(pluck(mtof(n), 1.6, 3.4) * env(1.6, 0.004, 0.5), TF + 0.12 + 0.012 * i, 0.05 if i else 0.08, pan=0.3 * (-1) ** i if i else 0.0)
ding(LAST + 0.05, 0.04, 2093)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.15)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
# ------------------------------------------------ mix: duck the bed under the voice
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 4.0) / rv
mix = bd + vo[:, None]; mix *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.15)[:, None]; mix *= 0.87 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
db = lambda x: round(float(20 * np.log10(np.abs(x).max())), 2)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2), '| peak dBFS: bed', db(bed), 'mix', db(mix))
