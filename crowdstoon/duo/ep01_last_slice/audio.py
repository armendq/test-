"""audio.py -> mix.wav (44.1 kHz stereo) for THE DUO episode 1. Everything is synthesized here: no sample, no voice service, no known tune.
The bed: our own bouncy figure (a plucked marimba line over a tuba-like bass, a shaker on the off beats) in F major, 10 bars in the film's
20.5 s (about 117 bpm), so the loop is seamless. It drops while Tam measures and stops dead for the slurp and the pop.
One vocal sound only: Pilo's closed-mouth "mmm" (a hummed tone made from a pulse train and filters, no words).
Every time comes from timeline.json (shared with film.js)."""
import json, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
SR = 44100; TL = json.load(open('timeline.json')); EV = TL['ev']; DUR = TL['dur']; N = int(DUR * SR); rng = np.random.default_rng(11)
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
# ---------------------------------------------------------------- the bed
NB = 10; BAR = DUR / NB; BEAT = BAR / 4
CH = {'F': [0, 4, 7], 'C': [-5, -1, 2], 'Dm': [-3, 0, 4], 'Bb': [-7, -3, 0]}; PROG = ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C', 'F', 'C']
MEL = [[0, None, 4, 7, None, 4, 9, 7], [2, None, -1, 2, 4, None, 2, None], [0, None, 4, 9, None, 7, 4, None], [5, 4, 2, None, 0, None, -3, None],
       [0, None, 4, 7, None, 4, 9, 7], [11, None, 9, 7, 4, None, 2, None], [5, None, 9, 5, 2, None, 0, None], [2, 4, 7, None, 11, None, 7, None],
       [0, None, 4, 7, None, 4, 9, 7], [2, None, 7, 4, -1, None, 2, None]]
for b, ch in enumerate(PROG):
    t0 = b * BAR; root = CH[ch][0]
    for k, s in enumerate(MEL[b]):
        if s is not None: add(marimba(NOTE(s + 12)), t0 + k * BEAT / 2, 0.42, pan=0.2 * (1 if k % 2 else -1), bed=True)
    for k in range(4): add(tuba(NOTE(root - 12 - (0 if k % 2 == 0 else -7))), t0 + k * BEAT, 0.75 if k % 2 == 0 else 0.5, bed=True)
    for k in range(4): add(tick(7000, 0.018), t0 + (k + 0.5) * BEAT, 0.09, pan=0.35, bed=True)
t = np.arange(N) / SR; g = np.ones(N)
def duck(a, b, lvl, fade=0.08):
    global g; g = np.minimum(g, 1 - (1 - lvl) * np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1))
duck(EV['stop'] - 0.02, TL['cuts'][2] - 0.05, 0.25, 0.05)        # Tam: one moment, please (the bed hangs back while he measures)
duck(EV['slurp0'] - 0.08, EV['land'] + 0.02, 0.0, 0.06)          # the slurp and the flight: silence under them
bL *= g; bR *= g
# ---------------------------------------------------------------- effects
# S1: the tug of war, a rubbery squeak at each turn of the pull; the last one leads back into frame 0
for k in range(12):
    ts = (0.25 + k * 0.5) / 1.45
    if ts < EV['stop'] - 0.1: add(squeak(520 + 60 * (k % 2), 760 - 80 * (k % 2), 0.14), ts - 0.05, 0.22, pan=-0.25 if k % 2 else 0.25)
add(squeak(520, 760, 0.14), DUR - 0.12, 0.22, pan=0.25)
add(bell(NOTE(24), 0.5, 0.18), EV['stop'], 0.3); add(tick(5000, 0.01), EV['stop'], 0.3)                  # the finger goes up: ding
add(whoosh(0.22, 1200, 6000), EV['rulerOut'] - 0.12, 0.25); add(thud(420, 0.03), EV['rulerOut'] + 0.05, 0.25)   # the ruler out of the pocket
for i, s in enumerate([24, 28, 31, 36]): add(bell(NOTE(s + 7), 0.5, 0.2), EV['rulerFlourish'] + 0.05 + i * 0.05, 0.13)   # the glint
add(glide(700, 260, 0.55) * np.sin(np.pi * tt(0.55) / 0.55) ** 0.5, EV['eyeRoll'], 0.11, pan=0.3)         # Pilo rolls his eyes: a slow sliding whistle down
for d in EV['drum']: add(thud(240, 0.03), d, 0.28, pan=0.3)                                                  # fingers drum the table
add(thud(380, 0.03), EV['rulerDown'], 0.35); add(tick(2600, 0.01), EV['rulerDown'], 0.25)                   # the ruler laid on the slice
for i in range(40):                                                                                          # the wheel rolls: clicks that speed up, a soft crunch
    tc = EV['cutStart'] + (EV['cutEnd'] - EV['cutStart']) * (i / 40) ** 0.8; add(tick(3800, 0.006), tc, 0.12, pan=-0.1)
add(band(noise(EV['cutEnd'] - EV['cutStart']), 900, 4000) * 0.12, EV['cutStart'], 0.5)
add(squeak(240, 520, 0.55), EV['apart'], 0.16)                                                               # the cheese stretches
add(boing(300, 0.3), EV['lift'], 0.16)
for k in range(4): add(thud(95, 0.05), EV['walk0'] + 0.21 + k * (EV['walk1'] - EV['walk0']) / 4, 0.4, pan=-0.35)   # Tam's steps backward
add(squeak(260, 760, EV['walk1'] - EV['walk0']) * np.linspace(0.6, 1, int((EV['walk1'] - EV['walk0']) * SR)), EV['walk0'], 0.1, pan=-0.2)   # the string keeps stretching
for tg in (EV['tug1'], EV['tug2']): add(boing(150, 0.5), tg, 0.42, pan=-0.2); add(whoosh(0.12, 600, 2400), tg - 0.05, 0.1)             # the string will not break
add(bell(NOTE(31), 0.6, 0.2), EV['idea'], 0.24); add(bell(NOTE(36), 0.6, 0.2), EV['idea'] + 0.07, 0.18)  # an idea
add(thud(160, 0.04), EV['popOwn'], 0.4); add(band(noise(0.18), 300, 1600) * np.exp(-tt(0.18) / 0.05), EV['popOwn'] + 0.03, 0.3)   # his own half: chomp
d = EV['drag1'] - EV['slurp0'] + 0.15; sl = band(noise(d), 1200, 7000) * 0.5 + glide(300, 1900, d, 1.6) * 0.35; sl *= np.minimum(1, tt(d) / 0.05) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * tt(d)) ** 2)
add(sl, EV['slurp0'], 0.42)                                                                                  # THE SLURP: a long rising noodle slurp
for k in range(6): add(squeak(900, 700, 0.09), EV['drag0'] + 0.1 + k * 0.22, 0.12, pan=-0.3)                   # Tam's shoes skid
add(whoosh(0.35, 800, 5000), EV['release'], 0.3)                                                             # the half leaves his fingers
x = tt(0.25); pop = np.sin(2 * np.pi * (520 + 900 * np.exp(-x / 0.02)) * x) * np.exp(-x / 0.05) + band(noise(0.25), 1000, 6000) * np.exp(-x / 0.01) * 0.6
add(pop, EV['land'], 0.75); add(boing(110, 0.5), EV['land'] + 0.06, 0.35)                                    # POP, the cheeks balloon
for k in range(int((EV['gulp'] - EV['land'] - 0.3) / 0.33)): add(band(noise(0.12), 250, 1400) * np.exp(-tt(0.12) / 0.04), EV['land'] + 0.35 + k * 0.33, 0.22, pan=0.2)   # munch
# the one vocal sound: Pilo's contented "mmm", a hummed tone (pulse train at a gliding pitch through a nasal filter)
d = EV['mmm1'] - EV['mmm0']; x = tt(d); f0 = 190 + 45 * np.sin(np.pi * x / d * 1.2) * (x / d < 0.8) - 25 * (x / d) + 3 * np.sin(2 * np.pi * 5.5 * x)
ph = np.cumsum(f0) / SR; pulse = sum(np.sin(2 * np.pi * h * ph) / h ** 1.1 for h in range(1, 14))
hum = lowp(band(pulse, 120, 2200), 1100) + 0.6 * band(pulse, 220, 320); hum *= np.minimum(1, x / 0.06) * np.minimum(1, (d - x) / 0.18)
add(hum / np.abs(hum).max(), EV['mmm0'], 0.42, pan=0.15)
for k in range(2): add(thud(140, 0.05), EV['pat'] + k * 0.2, 0.3, pan=0.2)                                     # he pats his belly
for k in range(3): add(tick(5200, 0.005), EV['twitch'] + k * 0.16, 0.16, pan=-0.3)                             # Tam's eye twitches
add(glide(260, 120, 0.3) * np.exp(-tt(0.3) / 0.12), EV['gulp'], 0.4)                                            # gulp
# ---------------------------------------------------------------- mix
BED = 0.3; outL = bL * BED + L * 0.62; outR = bR * BED + Rr * 0.62
out = np.stack([outL, outR], 1); pk = np.abs(out).max(); out = out / pk * 0.92
sf.write('mix.wav', out.astype('float32'), SR)
print(f'mix.wav {DUR} s | {NB} bars of {BAR:.3f} s ({240 / BAR:.1f} bpm) | peak before normalizing {pk:.2f}')
