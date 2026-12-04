"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Where It Goes 18 (the runaway truck and the gravel trap). All sound is synthesized here."""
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
C = dict(s02=T(1, 'mountain') + 0.06, s03=T(2, 'a') - 0.07, s04=T(2, 'if') - 0.02, s05=T(3, 'gravel') - 0.16, s06=T(4, 'the') - 0.19, s07a=T(4, 'a') - 0.05, s07b=T(4, 'and') - 0.06, s08=T(5, 'so') - 0.14,
         s09a=T(6, 'smooth') - 0.1, s09b=T(6, 'the') - 0.12, s10=T(6, 'stop') + 0.28, s11=T(7, 'rolls') - 0.19, s12=T(7, 'all') - 0.08, s13a=T(8, 'now') - 0.1, s13b=T(8, 'wheels') - 0.12, s14=T(8, 'and'), s15a=T(9, 'it') - 0.16, s15b=T(9, 'and') - 0.06,
         s16a=T(10, 'the') - 0.13, s16b=T(10, 'crushed') - 0.18, s17=T(11, 'round') - 0.11, s17b=T(11, 'it') - 0.09, s18a=T(12, 'in') - 0.13, s18b=T(12, 'slowed') - 0.08, s19a=T(13, 'engineers') - 0.16, s19b=T(13, 'rolling') + 0.06, s19c=T(13, 'times') + 0.3,
         s20a=T(14, 'getting') - 0.1, s20b=T(14, 'stuck') - 0.17, s21a=T(15, 'the') - 0.13, s21b=T(15, 'californias') - 0.1, s21c=T(15, 'would') - 0.14)
S0 = T(6, 'first') + 0.44; S1 = T(6, 'stop') + 0.03; RB0 = T(7, 'rolls') - 0.04; G0 = T(8, 'wheels') - 0.22; G1 = T(8, 'stones') + 0.92
# ------------------------------------------------ music: a light daylight pluck in C major; at the mechanism (line 10) it lifts to F and G
bpm = 100; beat = 60 / bpm; bar = 4 * beat
turn = T(10, 'the') - 0.1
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
# lines 1 and 2: the mountain road, the truck, the wheelbarrow
tick(0.05, 0.05, 1800); engine(0.0, C['s02'], 0.11, 62, 74, 15, 1, a=0.03); squeal(0.25, 1.2, 0.035); gravel(0.05, 1.6, 0.12, 21, 45)
cut(C['s02'], 0.09, 2); engine(C['s02'], C['s03'] - C['s02'], 0.05, 60, 70, 14, 2); [swish(C['s02'] + 0.15 + i * 0.84, 0.25, 0.05, 30 + i) for i in range(3)]; [gravel(C['s02'] + 0.35 + i * 0.84, 0.3, 0.1, 40 + i, 40) for i in range(3)]
boing(T(1, 'gravel') - 0.05, 0.04, 400, 800)
cut(C['s03'], 0.1, 3); engine(C['s03'], C['s04'] - C['s03'], 0.13, 66, 84, 16, 3); squeal(T(2, 'no') - 0.1, 1.1, 0.05, 2900); stampfx(T(2, 'no') - 0.08, 0.3)
cut(C['s04'], 0.09, 4); engine(C['s04'], C['s05'] - C['s04'], 0.04, 60, 68, 14, 4); tick(C['s04'] + 0.06, 0.05, 1700); chime(C['s04'] + 0.08, 0.04); buzz(T(2, 'nothing') - 0.08, 0.06)
# line 3: the skeptic
cut(C['s05'], 0.09, 5); engine(C['s05'], C['s06'] - C['s05'], 0.03, 58, 64, 14, 5); stampfx(T(3, 'itll') - 0.08, 0.25)
# line 4: the two lanes
cut(C['s06'], 0.1, 6); tick(T(4, 'crew') - 0.05, 0.05, 1500); tick(T(4, 'builds') - 0.02, 0.05, 1800)
cut(C['s07a'], 0.09, 7); [swish(C['s07a'] + 0.1 + i * 0.35, 0.28, 0.06, 50 + i) for i in range(4)]; tick(T(4, 'smooth') - 0.05, 0.04, 1600); chime(T(4, 'uphill'), 0.03)
cut(C['s07b'], 0.09, 8); [gravel(C['s07b'] + 0.1 + i * 0.4, 0.3, 0.1, 60 + i, 45) for i in range(4)]; tick(T(4, 'bed') - 0.05, 0.04, 1900)
# line 5: the question
cut(C['s08'], 0.09, 9); tick(T(5, 'why') - 0.1, 0.05, 1500); stampfx(T(5, 'why') - 0.08, 0.2); boing(T(5, 'ruin') - 0.1, 0.05, 300, 500); engine(C['s08'] + 0.6, C['s09a'] - C['s08'] - 0.6, 0.035, 58, 72, 14, 6, a=1.2)
# line 6: the smooth lane
cut(C['s09a'], 0.1, 10); engine(C['s09a'], S0 - C['s09a'] + 0.2, 0.13, 70, 88, 16, 7, a=0.2); squeal(C['s09a'] + 0.5, 0.8, 0.03); tick(C['s09a'] + 0.05, 0.05, 2000)
cut(C['s09b'], 0.09, 11); engine(S0, S1 - S0 + 0.2, 0.1, 84, 46, 13, 8, a=0.05, r=0.5); [tick(tk, 0.06, f) for tk, f in ((S0 + 0.85, 2000), (T(6, 'truck') - 0.08, 1700), (S1, 1400))]; [blip(C['s09b'] + 0.3 + i * 0.22, 0.02, 600 + i * 60, 1300 + i * 80) for i in range(5)]
cut(C['s10'], 0.09, 12); thunk(S1 + 0.02, 0.3); add(bnoise(0.6, 600, 3000, 14) * np.exp(-tt(0.6) * 5), S1 + 0.1, 0.03); chime(C['s10'] + 0.1, 0.04); chalk(C['s10'] + 0.15, T(7, 'no') - C['s10'] - 0.15, 0.04, 36); stampfx(T(7, 'no') - 0.05, 0.25)
# line 7: the rollback
cut(C['s11'], 0.09, 13); add(sweep(500, 180, 0.22, 4), C['s11'] + 0.05, 0.07); snap(RB0 + 0.06, 0.22); whine(RB0, C['s13a'] - RB0 - 0.1, 0.07); stampfx(RB0, 0.25)
engine(RB0 + 0.2, C['s13a'] - RB0 - 0.3, 0.06, 50, 95, 17, 9, a=0.8, r=0.15); cut(C['s12'], 0.1, 14); boing(C['s12'] + 0.35, 0.07, 700, 250); whoosh(C['s13a'] - 0.6, 0.6, 200, 5000, 0.14, 15)
# line 8: the gravel
cut(C['s13a'], 0.1, 16); engine(C['s13a'], G0 - C['s13a'] + 0.2, 0.13, 70, 88, 16, 10, a=0.1); squeal(C['s13a'] + 0.3, 0.7, 0.03); tick(C['s13a'] + 0.05, 0.05, 2000)
cut(C['s13b'], 0.09, 17); gravel(G0, G1 - G0, 0.3, 71, 75, fall=0.75); engine(G0, G1 - G0 + 0.1, 0.07, 80, 40, 12, 11, a=0.03, r=0.8); [tick(tk, 0.06, f) for tk, f in ((G0 + 0.3, 2000), (T(8, 'sink') + 0.35, 1700), (G1, 1400))]
cut(C['s14'], 0.09, 18); tick(T(8, 'drag') - 0.05, 0.04, 1600); thunk(G1, 0.35); gravel(G1 + 0.05, 0.9, 0.06, 72, 14, fall=0.9)
# line 9: it stops, it stays
cut(C['s15a'], 0.09, 19); chime(T(9, 'stops') + 0.25, 0.05); add(bnoise(0.7, 500, 2500, 24) * np.exp(-tt(0.7) * 4), C['s15a'] + 0.1, 0.03)
cut(C['s15b'], 0.09, 20); tick(C['s15b'] + 0.1, 0.05, 1500); buzz(C['s15b'] + 0.12, 0.04); chime(T(9, 'stays') - 0.1, 0.06); [boing(C['s15b'] + 0.25 + i * 0.4, 0.035, 160, 110) for i in range(3)]; tick(T(9, 'stays') - 0.1, 0.04, 1700)
# line 10: the freeze, then under the wheel: crushed stone locks
add(sweep(1800, 200, 0.35, 3), C['s16a'], 0.07); add(pad([36, 43], C['s16b'] - C['s16a'], 0.15, 0.3), C['s16a'], 0.05); whoosh(C['s16a'] + 0.3, C['s16b'] - C['s16a'] - 0.3, 200, 4000, 0.1, 21); gravel(C['s16a'], 0.25, 0.2, 73, 60)
lk = T(10, 'locks') - 0.06
cut(C['s16b'], 0.1, 22); gravel(C['s16b'] + 0.05, lk - C['s16b'] - 0.05, 0.08, 74, 30, lo=900, hi=5000)
[add(bnoise(0.03, 700, 5000, 800 + i) * np.exp(-tt(0.03) * 110), lk + i * 0.022, 0.16 - i * 0.012, pan=(i % 3 - 1) * 0.4) for i in range(9)]; stampfx(lk + 0.2, 0.42)
add(sum(np.sin(2 * np.pi * f * tt(0.9)) * np.exp(-tt(0.9) * (6 + i * 2)) / (i + 1) for i, f in enumerate((330, 792, 1320, 1980))), lk + 0.2, 0.06); tick(lk, 0.05, 1700)
[thunk(lk + 0.2 + i * 0.29, 0.2 * 0.6 ** i) for i in range(3)]; chime(T(10, 'holds') - 0.05, 0.05)
# line 11: round stone rolls aside, the wheel digs in
whoosh(C['s17'] - 0.05, 0.55, 300, 6000, 0.13, 23); [blip(T(11, 'barely') - 0.1 + i * 0.12, 0.022, 700 - i * 30, 420 - i * 20) for i in range(9)]; add(sweep(900, 500, 0.3, 4), T(11, 'locks') + 0.1, 0.03)
r0 = T(11, 'rolls') - 0.12
cut(C['s17b'], 0.09, 24); tick(r0 + 0.06, 0.05, 1700); marbles(r0, 1.5, 0.04, 31, 40); add(bnoise(1.6, 80, 400, 26) * env(1.6, 0.2, 0.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * tt(1.6))), r0 + 0.1, 0.09)
add(sweep(260, 70, T(11, 'dig') + 0.35 - r0 - 0.15, 0.6, 0.7), r0 + 0.15, 0.1); gravel(r0 + 0.3, 1.3, 0.12, 75, 35, fall=0.5); thunk(T(11, 'dig') + 0.33, 0.4)
# line 12: the Pennsylvania test lanes
PT0 = C['s18a'] + 0.15
cut(C['s18a'], 0.1, 25); engine(C['s18a'], 1.2, 0.07, 64, 76, 15, 12, a=0.05, r=0.6); gravel(PT0, 2.3, 0.2, 76, 55, fall=0.8); gravel(PT0, 3.3, 0.08, 77, 30, lo=900, hi=5000, fall=0.6)
tick(C['s18a'] + 0.12, 0.04, 1500); tick(T(12, 'pennsylvania') + 0.2, 0.04, 1800); thunk(PT0 + 2.3, 0.25)
cut(C['s18b'], 0.09, 26); chime(T(12, 'slowed') - 0.05, 0.05); chime(T(12, 'harder') - 0.05, 0.06); thunk(PT0 + 3.3, 0.18)
# line 13: rolling resistance as effort
cut(C['s19a'], 0.09, 27); d19 = C['s19b'] - C['s19a']; add(bnoise(d19, 150, 900, 27) * env(d19, 0.1, 0.2) * (0.75 + 0.25 * np.sin(2 * np.pi * 9 * tt(d19))), C['s19a'], 0.035); [tick(C['s19a'] + 0.1 + i * 0.16, 0.02, 900) for i in range(int(d19 / 0.16))]
[add(np.sin(2 * np.pi * f * tt(0.22)) * np.hanning(int(SR * 0.22)), C['s19a'] + 0.35 + i * 0.26, 0.03) for i, f in enumerate((1568, 1976, 1760))]; stampfx(C['s19a'] + 0.1, 0.18)
cut(C['s19b'], 0.09, 28); gravel(C['s19b'], C['s19c'] - C['s19b'], 0.12, 78, 26, fall=0.3); [boing(C['s19b'] + 0.2 + i * 0.45, 0.04, 170, 120) for i in range(3)]; stampfx(C['s19b'] + 0.1, 0.18)
tk = T(13, 'twenty-five') - 0.06; [tick(tk + i * 0.03, 0.035, 2400 + 40 * i) for i in range(9)]; stampfx(tk + 0.28, 0.36); chime(tk + 0.3, 0.05)
cut(C['s19c'], 0.09, 29); tick(C['s19c'] + 0.25, 0.05, 1600); tick(C['s19c'] + 0.4, 0.04, 1900); add(bnoise(0.5, 500, 2500, 34) * np.exp(-tt(0.5) * 5), C['s19c'] + 0.6, 0.03)
# line 14: the tow truck
cut(C['s20a'], 0.1, 30); winch(C['s20a'] + 0.1, C['s21a'] - C['s20a'] - 0.3, 0.07, 5); gravel(C['s20a'] + 0.3, 3.2, 0.06, 79, 12); engine(C['s20a'], 1.6, 0.04, 80, 84, 18, 13, a=0.1, r=0.5)
stampfx(T(14, 'truck') - 0.05, 0.22); cut(C['s20b'], 0.09, 31); stampfx(T(14, 'stuck') - 0.06, 0.32); blip(T(14, 'design') - 0.05, 0.03, 500, 300)
# line 15: marbles
cut(C['s21a'], 0.09, 32); d21 = C['s21b'] - C['s21a']; add(bnoise(d21, 300, 1800, 35) * env(d21, 0.1, 0.2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.7 * tt(d21)))), C['s21a'], 0.04); marbles(C['s21a'] + 0.2, d21 - 0.2, 0.012, 32, 14)
whoosh(C['s21b'] - 0.08, 0.3, 300, 6000, 0.09, 33); thunk(C['s21b'] + 0.3, 0.26); tick(C['s21b'] + 0.3, 0.04, 1500)
p0 = T(15, 'would') - 0.05; swish(T(15, 'marbles') - 0.03, 0.3, 0.07, 36); marbles(p0 + 0.25, LAST - p0 + 0.1, 0.075, 33, 75); add(sweep(1400, 500, 0.3, 3), T(15, 'marbles') + 0.38, 0.06); thunk(T(15, 'marbles') + 0.7, 0.3)
# the end: route circle, stamp, then NEXT
[tick(LAST + 0.06 + i * 0.009, 0.02, 2400 + 20 * i) for i in range(48)]; stampfx(LAST + 0.48, 0.6); chime(LAST + 0.5, 0.06)
for i, nn in enumerate((72, 76, 79, 84)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 0.5 + i * 0.09, 0.07)
add(pad([48, 52, 55, 60], 1.7, 0.1, 1.0), LAST + 0.45, 0.1); tick(LAST + 1.62, 0.06); chime(LAST + 1.65, 0.04)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max()
thr, ceil = 0.40, 0.50; a = np.abs(mix); over = a > thr                     # soft peak limiter: a few voice plosives stood 4 dB over the rest and pushed loudnorm out of its linear mode
mix[over] = np.sign(mix[over]) * (thr + (ceil - thr) * np.tanh((a[over] - thr) / (ceil - thr))); sf.write('mix.wav', mix, SR)
print('limited samples', round(100 * over.mean(), 3), '%')
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
