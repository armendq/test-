"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Where It Goes 19 (the road zipper). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; LAST = TM['last']; NS = int(SR * DUR); buf = np.zeros((NS + SR * 2, 2))
Wd = TM['w']; T = lambda l, w: Wd[f'{l}:{w}']
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; buf[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
tt = lambda d: np.arange(int(SR * d)) / SR
def bnoise(d, lo, hi, seed):
    n = int(SR * d); r = np.random.default_rng(seed).standard_normal(n); F = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(F, n); return x / (np.max(np.abs(x)) + 1e-9)
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
def pluck(f, d=0.5, dec=6.0, k=6):
    t = tt(d); s = sum((0.7 ** i) * np.sin(2 * np.pi * f * i * t + i) * np.exp(-t * dec * (1 + 0.3 * i)) for i in range(1, k + 1)); return s * np.minimum(1, t / 0.003) / 2
def pad(notes, d, a=0.8, r=1.2):
    t = tt(d); s = sum(np.sin(2 * np.pi * mtof(n) * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.35 * np.sin(2 * np.pi * mtof(n) * 2.003 * t) for n in notes) / len(notes)
    return s * env(d, a, r)
# the cuts, as in film.js
C = dict(s02=T(1, 'swallows') - 0.08, s03=T(2, 'its') - 0.08, s04=T(2, 'rush') - 0.06, s05=T(3, 'move') - 0.1, s06=T(4, 'the') - 0.1, s07a=T(4, 'his') - 0.1, s07b=T(4, 'her') - 0.08, s08=T(5, 'so') - 0.1,
         s09a=T(6, 'tubes') - 0.1, s09b=T(6, 'a') - 0.06, s10a=T(7, 'now') - 0.1, s10b=T(7, 'car') - 0.08, s11a=T(8, 'each') - 0.1, s11b=T(8, 'the') - 0.1, s12a=T(9, 'before') - 0.1, s12b=T(9, 'two') - 0.08,
         s13a=T(10, 'it') - 0.1, s13b=T(10, 'over') - 0.1, s14a=T(11, 'underneath') - 0.1, s14b=T(12, 'they') - 0.08, s15=T(13, 'the') - 0.08, s16a=T(14, 'that') - 0.08, s16b=T(14, 'a') - 0.08, s17=T(15, 'the') - 0.1)
TC1 = T(6, 'right') + 0.02; TC2 = T(7, 'glances') + 0.04; VZ = 0.42; BP = 0.312
# ------------------------------------------------ music: a light daylight pluck in C major; at the mechanism (line 11) it lifts to F and G
bpm = 100; beat = 60 / bpm; bar = 4 * beat
turn = C['s14a']
prog1 = [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)]          # C Am F G
prog2 = [(41, 45, 48), (43, 47, 50), (48, 52, 55), (45, 48, 52)]          # F G C Am
END = LAST + 0.1
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = (prog1 if t0 < turn else prog2)[b % 4]
    if t0 < END: add(pad(list(ch), min(bar + 0.6, END - t0 + 0.4), 0.5, 0.8), t0, 0.05)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        if e % 2 == 0: x = np.sin(2 * np.pi * mtof(ch[0] - 12) * tt(0.25)) * env(0.25, 0.005, 0.15); add(x, te, 0.09)
        add(pluck(mtof(ch[[0, 1, 2, 1, 2, 0, 1, 2][e]] + 12), 0.35, 8.0), te, 0.045 if te < turn else 0.06, pan=0.25 if e % 2 else -0.25)
        if te >= turn and e % 4 == 2: add(bnoise(0.03, 6000, 12000, b * 8 + e) * np.exp(-tt(0.03) * 120), te, 0.025)
# ------------------------------------------------ effects
def thunk(t, g=0.3): add(sweep(150, 50, 0.2, 12), t, g); add(bnoise(0.05, 200, 2000, int(t * 100)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.12, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def tick(t, g=0.05, f=2200): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def chime(t, g=0.08): [add(np.sin(2 * np.pi * mtof(n) * tt(1.2)) * np.exp(-tt(1.2) * 4), t + i * 0.08, g) for i, n in enumerate((84, 88, 91))]
def stampfx(t, g=0.45): thunk(t, g); add(bnoise(0.12, 300, 3000, int(t * 77)) * np.exp(-tt(0.12) * 30), t, g * 0.4)
def boing(t, g=0.07, f0=250, f1=700): add(sweep(f0, f1, 0.35, 6), t, g)
def blip(t, g=0.03, f0=500, f1=1300): add(sweep(f0, f1, 0.06, 20), t, g)
def buzz(t, g=0.06): add(sweep(220, 150, 0.3, 3) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 55 * tt(0.3)))), t, g)
def engine(t, d, g=0.1, f0=70, f1=70, rattle=15, seed=1, a=0.15, r=0.3):       # engine roar with a rattle
    x = tt(d); f = f0 + (f1 - f0) * x / d; ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(ph * k + k) / k for k in range(1, 9)) * 0.5 + 0.5 * bnoise(d, 60, 700, seed)
    s *= (0.62 + 0.38 * np.sign(np.sin(2 * np.pi * rattle * x)) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * x))); add(s * env(d, a, r) * 0.5, t, g)
    add(bnoise(d, 1500, 5000, seed + 50) * env(d, a, r) * (np.abs(np.sin(2 * np.pi * rattle * 0.5 * x)) > 0.8) * 0.5, t, g * 0.35)
def squeal(t, d, g=0.05, f=2700):                                               # brake squeal
    x = tt(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 31 * x)) - 250 * x / d) / SR
    add((np.sin(ph) + 0.4 * np.sin(1.5 * ph) + 0.25 * bnoise(d, 2000, 6000, int(t * 9) + 3)) * env(d, 0.03, d * 0.5), t, g)
def gravel(t, d, g=0.2, seed=21, dens=40, lo=500, hi=6500, fall=0.0):           # gravel crunch: many short grains over a low grind
    r = np.random.default_rng(seed); n = int(dens * d)
    for i in range(n):
        u = r.random(); L = 0.025 + r.random() * 0.05; add(bnoise(L, lo, hi, seed * 100 + i) * np.exp(-tt(L) * (50 + 60 * r.random())), t + u * d, g * (0.35 + 0.65 * r.random()) * (1 - fall * u), pan=(r.random() - 0.5) * 0.8)
    add(bnoise(d, 90, 500, seed + 7) * env(d, 0.05, d * 0.4) * (1 - fall * tt(d) / d), t, g * 0.5)
def whine(t, d, g=0.06, f0=180, f1=1100):                                        # the rollback: a rising whine
    x = tt(d); f = f0 * (f1 / f0) ** (x / d); ph = 2 * np.pi * np.cumsum(f) / SR
    add((np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * (0.8 + 0.2 * np.sin(2 * np.pi * 19 * x)) * env(d, 0.1, 0.15) * (0.3 + 0.7 * x / d), t, g)
def snap(t, g=0.2): add(bnoise(0.02, 2500, 11000, int(t * 31)) * np.exp(-tt(0.02) * 230), t, g); tick(t, g * 0.5, 3400)
def chalk(t, d, g=0.035, seed=31): add(bnoise(d, 2500, 9000, seed) * env(d, 0.02, 0.05) * (np.abs(np.sin(2 * np.pi * 4.5 * tt(d))) > 0.35), t, g)
def swish(t, d=0.22, g=0.05, seed=3): add(bnoise(d, 1500, 8000, seed) * np.hanning(int(SR * d)), t, g)
def winch(t, d, g=0.07, seed=5):                                                 # winch: motor hum and ratchet clicks
    x = tt(d); s = sum(np.sin(2 * np.pi * 62 * k * x) / k for k in range(1, 7)) * 0.4 + 0.3 * np.sin(2 * np.pi * 410 * x + 3 * np.sin(2 * np.pi * 7 * x))
    add(s * env(d, 0.15, 0.3) * 0.5, t, g); [add(bnoise(0.012, 1800, 7000, seed * 50 + i) * np.exp(-tt(0.012) * 300), t + i / 13.0, g * 1.1) for i in range(int(d * 13))]
    [add(np.sin(2 * np.pi * (1900 + 400 * (i % 3)) * tt(0.08)) * np.exp(-tt(0.08) * 60), t + 0.2 + i * 0.37, g * 0.5) for i in range(int(d / 0.37))]
def marbles(t, d, g=0.06, seed=9, dens=60):                                      # glass marbles clattering on pavement
    r = np.random.default_rng(seed)
    for i in range(int(dens * d)):
        u = r.random() ** 0.8; f = 2300 + r.random() * 3200; L = 0.05 + r.random() * 0.07
        add((np.sin(2 * np.pi * f * tt(L)) + 0.5 * np.sin(2 * np.pi * f * 1.51 * tt(L))) * np.exp(-tt(L) * (55 + 50 * r.random())), t + u * d, g * (0.4 + 0.6 * r.random()), pan=(r.random() - 0.5))
def cut(t, g=0.09, seed=1): whoosh(t - 0.1, 0.3, 300, 6000, g, seed)
def motor(t, d, g=0.08, f=46, seed=1, a=0.3, r=0.4):                          # the zipper's low diesel hum
    x = tt(d); ph = 2 * np.pi * f * x; s = sum(np.sin(ph * k + k) / k for k in range(1, 7)) * 0.55 + 0.45 * bnoise(d, 40, 320, seed)
    add(s * (0.8 + 0.2 * np.sin(2 * np.pi * 6.5 * x)) * env(d, a, r), t, g)
def clunk(t, g=0.16, f0=120, seed=1):                                           # a 1,500 lb block lifting or landing: a low knock with a steel ring
    add(sweep(f0, f0 * 0.5, 0.18, 14), t, g); add(bnoise(0.04, 300, 2500, seed) * np.exp(-tt(0.04) * 80), t, g * 0.5)
    add(sum(np.sin(2 * np.pi * fr * tt(0.4)) * np.exp(-tt(0.4) * (10 + i * 4)) / (i + 1) for i, fr in enumerate((620, 1410, 2290))), t + 0.005, g * 0.12)
def honkfx(t, g=0.07, f=400, d=0.32):                                          # a small car horn: two detuned square-ish tones
    x = tt(d); s = np.tanh(3 * (np.sin(2 * np.pi * f * x) + np.sin(2 * np.pi * f * 1.26 * x))) * env(d, 0.01, 0.05); add(s, t, g)
def whirr(t, d, g=0.05, f=180, seed=3):                                         # the conveyor: a geared whirr with roller ticks
    x = tt(d); s = (np.sin(2 * np.pi * f * x + 2 * np.sin(2 * np.pi * 23 * x)) * 0.6 + 0.4 * bnoise(d, 500, 2500, seed)) * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 9 * x)))
    add(s * env(d, 0.2, 0.3), t, g); [tick(t + 0.1 + i * 0.11, g * 0.4, 1300 + 200 * (i % 3)) for i in range(int(d / 0.11) - 1)]
def flap(t, g=0.12, seed=5):                                                    # a plastic tube slapped flat and springing back
    add(bnoise(0.05, 400, 4000, seed) * np.exp(-tt(0.05) * 60), t, g); add(sweep(320, 140, 0.25, 9) * (1 + 0.5 * np.sin(2 * np.pi * 24 * tt(0.25))), t + 0.05, g * 0.6)
def scrape(t, d=0.55, g=0.18, seed=7):                                          # the car body glancing along steel
    x = tt(d); add(bnoise(d, 1200, 7000, seed) * env(d, 0.01, 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 37 * x)), t, g)
    add(np.sin(2 * np.pi * (2400 - 900 * x / d) * x) * env(d, 0.01, 0.35), t, g * 0.25)
    [add(bnoise(0.008, 3000, 12000, seed * 30 + i) * np.exp(-tt(0.008) * 400), t + 0.02 + i * 0.027, g * 0.5, pan=(i % 5 - 2) * 0.2) for i in range(18)]
def glowfx(t, g=0.05): [add(np.sin(2 * np.pi * mtof(n) * tt(0.9)) * np.exp(-tt(0.9) * 3.5) * np.minimum(1, tt(0.9) / 0.05), t + i * 0.05, g) for i, n in enumerate((79, 84, 88, 91))]
def cut(t, g=0.09, seed=1): whoosh(t - 0.1, 0.3, 300, 6000, g, seed)
for i, k in enumerate(['s02', 's03', 's04', 's05', 's06', 's07a', 's07b', 's08', 's09a', 's09b', 's10a', 's10b', 's11a', 's11b', 's12a', 's12b', 's13a', 's13b', 's14a', 's14b', 's15', 's16a', 's16b', 's17']): cut(C[k], 0.085, 40 + i)
# lines 1 to 3 on the bridge: the zipper hums, a block clunks up and down about every 0.74 s (one block per BP of travel)
motor(0.0, C['s06'] + 0.2, 0.09, 46, 1, a=0.03, r=0.5); tick(0.04, 0.05, 1800)
for n in range(int(C['s06'] * VZ / BP)): tb = n * BP / VZ + 0.31; clunk(tb, 0.07 if C['s03'] < tb < C['s05'] else 0.11, 120, 100 + n); clunk(tb + 0.37, 0.06, 95, 200 + n)
clunk(T(1, 'concrete') - 0.02, 0.2, 140, 7); boing(T(1, 'concrete'), 0.04, 300, 700)
for th, f in ((T(2, 'golden') - 0.05, 410), (T(2, 'gate') + 0.02, 360), (T(2, 'bridge') - 0.05, 455), (T(2, 'golden') + 0.2, 330), (T(2, 'bridge') + 0.35, 390)): honkfx(th, 0.06, f)
add(sweep(600, 900, 0.3, 4), T(2, 'behind') - 0.1, 0.04); honkfx(C['s04'] + 0.5, 0.035, 300, 0.25)
[swish(C['s05'] + 0.05 + i * 0.12, 0.12, 0.05, 60 + i) for i in range(4)]; stampfx(T(3, 'plastic') - 0.08, 0.22); add(np.sin(2 * np.pi * 900 * tt(0.08)) * np.exp(-tt(0.08) * 40), T(3, 'just') - 0.05, 0.04)
# line 4, 5: the test deck
tick(T(4, 'crew') - 0.05, 0.05, 1500); tick(T(4, 'both') - 0.05, 0.05, 1800)
flap(C['s07a'] + 0.62, 0.08, 61); add(sweep(400, 200, 0.12, 20), C['s07a'] + 0.62, 0.06); tick(T(4, 'yellow') - 0.05, 0.04, 1600)
[clunk(C['s07b'] + 0.12 + i * 0.35, 0.05, 160, 300 + i) for i in range(5)]; tick(T(4, 'steel') - 0.05, 0.04, 1900); boing(T(4, 'concrete') - 0.05, 0.04, 500, 900)
tick(T(5, 'why') - 0.1, 0.05, 1500); stampfx(T(5, 'why') - 0.08, 0.2); boing(T(5, 'build') - 0.1, 0.05, 300, 500); chime(T(5, 'move') - 0.05, 0.03)
# line 6: the drift over the tubes
engine(C['s09a'], TC1 - C['s09a'] + 1.2, 0.05, 58, 64, 12, 7, a=0.4, r=0.6); add(np.sin(2 * np.pi * 220 * tt(0.6)) * np.exp(-tt(0.6) * 3) * 0.5, C['s09a'] + 0.3, 0.02)
for i, dt in enumerate((-0.25, -0.05, 0.12, 0.3)): flap(TC1 + dt, 0.11, 70 + i)
[boing(TC1 + 0.5 + i * 0.13, 0.03, 260, 420) for i in range(3)]; tick(T(6, 'them') - 0.05, 0.06, 2000); buzz(T(6, 'them'), 0.05); tick(T(6, 'over') - 0.05, 0.04, 1500)
# line 7: the glance off the wall
engine(C['s10a'], TC2 - C['s10a'] + 1.5, 0.05, 58, 66, 12, 8, a=0.3, r=0.8); scrape(TC2, 0.6, 0.2, 9); clunk(TC2, 0.12, 110, 9)
tick(T(7, 'off') - 0.05, 0.06, 2000); chime(T(7, 'off') - 0.03, 0.05); tick(T(7, 'away') - 0.08, 0.04, 1500); tick(T(7, 'away') + 0.02, 0.04, 1800)
# line 8: the push, the thousands
d11 = C['s11b'] - C['s11a']; add(bnoise(d11, 150, 700, 81) * env(d11, 0.2, 0.3) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * tt(d11))), C['s11a'], 0.03); stampfx(T(8, 'fifteen') - 0.05, 0.22)
[boing(C['s11a'] + 0.4 + i * 0.6, 0.025, 160, 120) for i in range(3)]; whoosh(C['s11b'], 1.4, 200, 4000, 0.08, 82); stampfx(T(8, 'thousands') - 0.05, 0.24)
# line 9: dawn; the zipper rolls onto the end of the wall
add(pad([60, 64, 67, 72], 1.4, 0.3, 0.8), C['s12a'], 0.05); stampfx(T(9, 'rush') - 0.1, 0.2); motor(C['s12a'], C['s15'] + 3.0 - C['s12a'], 0.075, 44, 2, a=0.8, r=0.6)
clunk(T(9, 'onto'), 0.24, 130, 12); add(sweep(500, 260, 0.25, 6), T(9, 'onto') + 0.05, 0.04)
# line 10: the move: blocks clunk up and down; the ruler
for n in range(int((C['s14a'] - C['s13a']) * VZ / BP) + 1): tb = C['s13a'] + 0.2 + n * BP / VZ; clunk(tb, 0.08, 120, 400 + n); clunk(tb + 0.37, 0.06, 95, 500 + n)
add(sweep(900, 1300, 0.25, 6), T(10, 'about') - 0.3, 0.04); tick(T(10, 'about') - 0.05, 0.05, 1600)
# lines 11 and 12: the conveyor (schematic)
whirr(C['s14a'], C['s15'] - C['s14a'], 0.05, 170, 3); [tick(T(11, 'wheels') - 0.1 + i * 0.05, 0.05, 2200 - 100 * i) for i in range(6)]; clunk(T(11, 'grab') + 0.1, 0.12, 150, 21); tick(T(11, 't-shaped') - 0.05, 0.05, 1700)
add(sweep(300, 900, 0.5, 2), C['s14b'] + 0.1, 0.03); clunk(T(12, 'lift') + 0.05, 0.18, 140, 22); add(sweep(250, 600, 1.5, 0.3), T(12, 'swing'), 0.035); tick(T(12, 's-shaped') - 0.05, 0.04, 1600); clunk(T(12, 'down') + 0.05, 0.22, 110, 23)
# line 13: the pins glow, the wall follows
glowfx(T(13, 'pinned') - 0.1, 0.05); [clunk(T(13, 'so') + i * 0.18, 0.05 * 0.85 ** i, 140, 600 + i) for i in range(8)]; stampfx(T(13, 'whole') - 0.1, 0.18)
# line 14: the extra lane
engine(C['s16a'], C['s17'] - C['s16a'], 0.04, 70, 80, 14, 14, a=0.2, r=0.4); honkfx(T(14, 'drive') - 0.1, 0.05, 520, 0.18); honkfx(T(14, 'drive') + 0.12, 0.05, 520, 0.18); stampfx(T(14, 'extra') - 0.08, 0.2)
whoosh(C['s16b'], 1.3, 200, 5000, 0.07, 90); [honkfx(C['s16b'] + 0.3 + i * 0.4, 0.02, 360 + 40 * i, 0.15) for i in range(3)]
# line 15: the loop shot; the skeptic strains, nothing moves
motor(C['s17'], LAST - C['s17'] + 0.4, 0.08, 46, 3, a=0.05, r=0.35); [clunk(C['s17'] + 0.31 + n * BP / VZ, 0.09, 120, 700 + n) for n in range(4)]
d17 = LAST - C['s17']; add(bnoise(d17, 150, 700, 91) * env(d17, 0.2, 0.2) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * tt(d17))), C['s17'], 0.02)
# the end: route circle, stamp, then NEXT
[tick(LAST + 0.06 + i * 0.008, 0.02, 2400 + 20 * i) for i in range(48)]; stampfx(LAST + 0.38, 0.6); chime(LAST + 0.4, 0.06)
for i, nn in enumerate((72, 76, 79, 84)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 0.4 + i * 0.09, 0.07)
add(pad([48, 52, 55, 60], 1.8, 0.1, 1.0), LAST + 0.35, 0.1); tick(LAST + 1.8, 0.06); chime(LAST + 1.83, 0.04)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.68 * np.clip(sm * 3, 0, 1)      # the bed ducks about 10 dB under the voice
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max()
thr, ceil = 0.40, 0.50; a = np.abs(mix); over = a > thr                     # soft peak limiter: a few voice plosives stood 4 dB over the rest and pushed loudnorm out of its linear mode
mix[over] = np.sign(mix[over]) * (thr + (ceil - thr) * np.tanh((a[over] - thr) / (ceil - thr))); sf.write('mix.wav', mix, SR)
print('limited samples', round(100 * over.mean(), 3), '%')
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
