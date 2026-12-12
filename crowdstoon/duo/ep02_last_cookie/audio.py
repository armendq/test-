"""audio.py -> mix.wav (44.1 kHz stereo) for THE DUO episode 2. Everything is synthesized here: no sample, no voice service, no known tune.
The bed: the series' own bouncy figure (a plucked marimba line over a tuba-like bass, a shaker on the off beats) in F major, 9 bars in the
film's 18.0 s (120 bpm), so the loop is seamless. It hangs back while Pilo winds up, stops for the slow-motion leap (a low drone and a slow
heartbeat instead), goes silent for the snap, and comes back under the crumbs.
One vocal sound only: Tam's closed-mouth "mmm" (a hummed tone from a pulse train and filters, no words), lower than Pilo's in episode 1.
Every time comes from timeline.json (shared with film.js)."""
import json, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
SR = 44100; TL = json.load(open('timeline.json')); EV = TL['ev']; DUR = TL['dur']; N = int(DUR * SR); rng = np.random.default_rng(12)
L = np.zeros(N); Rr = np.zeros(N); bL = np.zeros(N); bR = np.zeros(N)
def add(x, t, g=1.0, pan=0.0, bed=False):
    i = int(t * SR)
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i] * g; A, B = (bL, bR) if bed else (L, Rr); A[i:i + len(x)] += x * (1 - max(0, pan)); B[i:i + len(x)] += x * (1 + min(0, pan))
tt = lambda d: np.arange(int(d * SR)) / SR
def env(n, a=0.003, d=0.2): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def band(x, lo, hi): b, a = butter(2, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band'); return lfilter(b, a, x)
def lowp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def noise(d): return rng.standard_normal(int(d * SR))
def glide(f0, f1, d, shape=1.0): t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; return np.sin(2 * np.pi * np.cumsum(f) / SR)
NOTE = lambda s: 349.23 * 2 ** (s / 12)            # F4 = 0
def marimba(f, d=0.35): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.03) + 0.15 * np.sin(2 * np.pi * 10 * f * t) * np.exp(-t / 0.01)) * env(len(t), 0.002, 0.11)
def tuba(f, d=0.22): t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) + 0.25 * np.sin(2 * np.pi * 3 * f * t); return lowp(x, 900) * np.minimum(1, t / 0.015) * np.exp(-t / 0.12)
def tick(f=3000, d=0.012): t = tt(0.07); return band(noise(0.07), f * 0.6, f * 1.6) * np.exp(-t / d)
def bell(f, d=0.6, dec=0.25): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.1)) * env(len(t), 0.001, dec)
def thud(f=110, d=0.08): t = tt(0.3); return np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t / 0.02))) * np.exp(-t / d) + band(noise(0.3), 150, 800) * np.exp(-t / 0.02) * 0.4
def squeak(f0, f1, d=0.16): t = tt(d); return (glide(f0, f1, d) * 0.7 + 0.3 * glide(f0 * 2.01, f1 * 2.01, d)) * np.sin(np.pi * t / d) ** 0.7
def boing(f=180, d=0.45): t = tt(d); f_ = f * (1 + 0.35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.15)); return np.sin(2 * np.pi * np.cumsum(f_) / SR) * env(len(t), 0.003, 0.18)
def whoosh(d=0.3, lo=500, hi=4000): t = tt(d); return band(noise(d), lo, hi) * np.sin(np.pi * t / d) ** 2
def clink(f=2300, d=0.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * 2.41 * f * t) + 0.3 * np.sin(2 * np.pi * 3.9 * f * t)) * env(len(t), 0.0005, 0.09) + band(noise(d), 2000, 9000) * np.exp(-t / 0.006) * 0.8
def crunch(d=0.34):     # a dry biscuit crunch: a cluster of short bright cracks over a soft body
    t = tt(d); x = band(noise(d), 700, 7000) * np.exp(-t / 0.08) * 0.5
    for k in range(14):
        i = int(rng.uniform(0, d * 0.7) * SR); c = band(noise(0.02), 1500, 9000) * np.exp(-tt(0.02) / 0.003); x[i:i + len(c)] += c[:len(x) - i] * rng.uniform(0.5, 1.2)
    return x
# ---------------------------------------------------------------- the bed
NB = 9; BAR = DUR / NB; BEAT = BAR / 4
CH = {'F': [0, 4, 7], 'C': [-5, -1, 2], 'Dm': [-3, 0, 4], 'Bb': [-7, -3, 0]}; PROG = ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C', 'C']
MEL = [[0, None, 4, 7, None, 4, 9, 7], [2, None, -1, 2, 4, None, 2, None], [0, None, 4, 9, None, 7, 4, None], [5, 4, 2, None, 0, None, -3, None],
       [0, None, 4, 7, None, 4, 9, 7], [11, None, 9, 7, 4, None, 2, None], [5, None, 9, 5, 2, None, 0, None], [2, 4, 7, None, 11, None, 7, None],
       [2, None, 7, 4, -1, None, 2, None]]
for b, ch in enumerate(PROG):
    t0 = b * BAR; root = CH[ch][0]
    for k, s in enumerate(MEL[b]):
        if s is not None: add(marimba(NOTE(s + 12)), t0 + k * BEAT / 2, 0.42, pan=0.2 * (1 if k % 2 else -1), bed=True)
    for k in range(4): add(tuba(NOTE(root - 12 - (0 if k % 2 == 0 else -7))), t0 + k * BEAT, 0.75 if k % 2 == 0 else 0.5, bed=True)
    for k in range(4): add(tick(7000, 0.018), t0 + (k + 0.5) * BEAT, 0.09, pan=0.35, bed=True)
t = np.arange(N) / SR; g = np.ones(N)
def duck(a, b, lvl, fade=0.08):
    global g; g = np.minimum(g, 1 - (1 - lvl) * np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1))
duck(EV['narrow'] - 0.05, EV['launch'] + 0.05, 0.35, 0.1)          # the wind-up: the bed hangs back
duck(EV['launch'] + 0.3, EV['crunch'] + 0.5, 0.0, 0.25)            # the slow-motion leap and the snap: no bed
bL *= g; bR *= g
# ---------------------------------------------------------------- effects
for i, s in enumerate(EV['fingerStep']): add(tick(2600 + 300 * (i % 2), 0.008), s - 0.02, 0.32, pan=0.3); add(thud(330, 0.015), s - 0.02, 0.12, pan=0.3)   # Pilo's finger steps
for i, s in enumerate([24, 28, 31, 36]): add(bell(NOTE(s + 7), 0.5, 0.2), EV['glint'] + 0.05 + i * 0.05, 0.14, pan=-0.3)   # the glint on the ruler
for a in (3.7, 4.05): add(tick(4200, 0.006), a + 0.08, 0.14, pan=-0.3)                                                      # Tam's finger taps the air
x = tt(1.9); add(np.sin(2 * np.pi * 73.4 * x) * np.minimum(1, x / 0.3) * np.minimum(1, (1.9 - x) / 0.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 2 * x)), EV['narrow'], 0.28)   # tension: a low throb
add(glide(1300, 620, 0.22) * np.exp(-tt(0.22) / 0.08), EV['sweat'] + 0.5, 0.16, pan=0.2)                                       # the sweat drop
add(squeak(300, 420, 0.2), EV['crouch'], 0.12, pan=0.25)                                                                      # he crouches
for k in range(9): add(squeak(620 + 80 * (k % 2), 520 - 60 * (k % 2), 0.07), EV['wiggle0'] + k * (EV['wiggle1'] - EV['wiggle0']) / 9, 0.11, pan=0.25)   # the wiggle
add(bell(NOTE(31), 0.4, 0.12), EV['wiggle1'], 0.16)                                                                           # eyes wide: go
add(boing(140, 0.45), EV['launch'], 0.45, pan=0.15); add(whoosh(0.5, 400, 3500), EV['launch'] - 0.05, 0.4)                     # THE LEAP
add(thud(420, 0.025), EV['press1'], 0.5, pan=-0.25); add(boing(330, 0.35), EV['press1'] + 0.01, 0.3, pan=-0.2)                # Tam's one finger: tok, the ruler twangs
add(glide(500, 1600, 0.4, 0.6) * np.sin(np.pi * tt(0.4) / 0.4), EV['press1'] + 0.02, 0.22)                                   # the cookie flips up
add(thud(380, 0.02), EV['settle'], 0.25, pan=-0.2)                                                                            # the ruler falls back
# the slow-motion stretch: a low drone, a slow heartbeat, a soft air rush
d = EV['snap0'] - EV['slow0']; x = tt(d); dr = (np.sin(2 * np.pi * 55 * x) + 0.5 * np.sin(2 * np.pi * 82.4 * x)) * np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.05)
add(dr, EV['slow0'], 0.11); add(lowp(noise(d), 500) * np.minimum(1, x / 0.8) * np.minimum(1, (d - x) / 0.05), EV['slow0'], 0.12)
hb = EV['slow0'] + 0.3
while hb < EV['snap0'] - 0.4: add(thud(60, 0.06), hb, 0.45); add(thud(55, 0.05), hb + 0.22, 0.3); hb += 1.05
d = EV['snap0'] - EV['drift0']; add(glide(950, 520, d, 1.2) * np.sin(np.pi * tt(d) / d) ** 0.5, EV['drift0'], 0.1, pan=-0.2)   # the cookie drifts toward Tam
# THE SNAP: silence, then the plate clink and Tam's chomp together, then the crunch
add(whoosh(0.28, 900, 6000), EV['snap0'], 0.25)
add(clink(2300, 0.6), EV['land'], 0.6, pan=0.3); add(thud(170, 0.04), EV['land'], 0.45, pan=-0.3)
add(crunch(0.36), EV['crunch'], 0.95, pan=-0.2)
add(boing(220, 0.35), EV['lift0'], 0.3, pan=0.25); add(bell(NOTE(36), 0.3, 0.06), EV['bite'] - 0.1, 0.18, pan=0.25)            # Pilo pops up, eyes pop
for k in range(14): add(tick(rng.uniform(3500, 7000), 0.004), EV['crunch'] + 0.35 + rng.uniform(0, 0.8), 0.12, pan=0.3)        # crumbs land on his hair
# the one vocal sound: Tam's contented "mmm", a hummed tone (pulse train at a gliding pitch through a nasal filter)
d = EV['mmm1'] - EV['mmm0']; x = tt(d); f0 = 140 + 35 * np.sin(np.pi * x / d * 1.2) * (x / d < 0.8) - 18 * (x / d) + 2.5 * np.sin(2 * np.pi * 5 * x)
ph = np.cumsum(f0) / SR; pulse = sum(np.sin(2 * np.pi * h * ph) / h ** 1.1 for h in range(1, 16))
hum = lowp(band(pulse, 100, 2000), 950) + 0.6 * band(pulse, 180, 280); hum *= np.minimum(1, x / 0.06) * np.minimum(1, (d - x) / 0.18)
add(hum / np.abs(hum).max(), EV['mmm0'], 0.42, pan=-0.2)
for k in range(2): add(thud(140, 0.05), EV['crunch'] + 0.75 + k * 0.2, 0.25, pan=-0.2)                                          # Tam pats his vest
add(squeak(380, 300, 0.12), EV['lift'], 0.1, pan=0.25)                                                                        # Pilo's glare
add(whoosh(0.4, 600, 3000), EV['reset0'], 0.15); add(clink(2000, 0.4), EV['reset1'] - 0.08, 0.25, pan=0.25)                    # the plate goes back down
# ---------------------------------------------------------------- mix
BED = 0.3; outL = bL * BED + L * 0.62; outR = bR * BED + Rr * 0.62
out = np.stack([outL, outR], 1); pk = np.abs(out).max(); out = out / pk * 0.92
sf.write('mix.wav', out.astype('float32'), SR)
print(f'mix.wav {DUR} s | {NB} bars of {BAR:.3f} s ({240 / BAR:.1f} bpm) | peak before normalizing {pk:.2f}')
