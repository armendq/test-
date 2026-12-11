"""audio.py (the farmer who hauled bombers into Canada, Pembina, winter 1940) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
W = TM['w']; T = lambda l, w: W[f'{l}:{w}']
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; buf[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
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

# ------------------------------------------------ music: 84 bpm, G major, light pizzicato plucks and a soft pad; dry wit, winter air.
# The stop: two dry stabs; the stakes: low pad; the gust: a rising whoosh; the wide: light plucks; the haul (hero): walking plucks with hooves;
# the three dollars: a small clink; the lift-off: the engines swell; Washington: one dry chord; the last line: a sly two-note pluck; the postcard: soft.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']
C_ = dict(b=LT(2) - 0.12, c=LT(3) - 0.12, a4=LT(4) - 0.12, d=LT(5) - 0.12, t6=LT(6) - 0.12, e=LT(7) - 0.12, f=LT(8) - 0.12, g=LT(10) - 0.12, o11=LT(11) - 0.12, l12=LT(12) - 0.2, m13=LT(13) - 0.12, h=LT(15) - 0.25)
beat = 60 / 84; bar = 4 * beat
G_, D_, Em, C4, Am = (43, 47, 50), (50, 54, 57), (52, 55, 59), (48, 52, 55), (45, 48, 52)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
def section(t0):
    if t0 < C_['b']: return 'stop'
    if t0 < C_['d']: return 'stakes'
    if t0 < C_['e']: return 'wide'
    if t0 < C_['f']: return 'haul'
    if t0 < C_['g']: return 'pay'
    if t0 < C_['h']: return 'dry'
    return 'end'
t0 = 0.0; b = 0
while t0 < DUR:
    sec = section(t0); d = bar + 0.4
    if sec == 'stop':
        add(pad([31, 38], d, 0.1, 0.8), t0, 0.05)
        for e in (0, 1): add(pluck(mtof([55, 54][e] + 12), 0.5, 7.0, 0.9), t0 + 0.05 + e * beat * 0.6, 0.045)
    elif sec == 'stakes':
        ch = [Em, C4][b % 2]; add(pad([n - 12 for n in ch], d, 0.4, 0.8), t0, 0.07)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.8, 5.0, 0.4), t0 + e * beat / 2, 0.026)
    elif sec == 'wide':
        ch = [G_, D_][b % 2]; add(pad([n - 12 for n in ch], d, 0.4, 0.8), t0, 0.07)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.4, 7.5, 0.6), t0 + e * beat / 2, 0.03 * (1.15 if e % 2 == 0 else 0.75), pan=0.25 * (1 if e % 2 else -1))
    elif sec == 'haul':
        ch = [G_, C4, D_, G_][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], d, 0.3, 0.8), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + (12 if e % 2 else 0)), 0.45, 6.5, 0.7), t0 + e * beat / 2, 0.04, pan=0.2 * (1 if e % 2 else -1))
        add(pluck(mtof(ch[0] + 24), 1.2, 2.8, 0.5), t0, 0.03)
    elif sec == 'pay':
        ch = [C4, D_][b % 2]; add(pad([n - 12 for n in ch], d, 0.3, 0.8), t0, 0.08)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.4, 7, 0.6), t0 + e * beat / 2, 0.032)
    elif sec == 'dry':
        add(pad([40, 47, 52], d, 0.3, 0.9), t0, 0.06)
        for e in (0, 4): add(pluck(mtof([64, 62][e // 4]), 0.9, 4.0, 0.3), t0 + e * beat / 2, 0.026)
    else:
        add(pad([31, 43, 50], d + 0.6, 0.4, 1.2), t0, 0.07)
    t0 += bar; b += 1
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.2, 3.6) for k in (1, 1.5, 2)), t, g)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def pop_(t, f=880, g=0.06): add(pluck(f, 0.18, 22, 0.4), t, g)
def wind(t0, t1, g=0.05, seed=17): d = t1 - t0; add(bnoise(d, 250, 1100, seed) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.31 * tt(d) + 1) ** 2) * env(d, 0.4, 0.7), t0, g)
def engine(t0, t1, g=0.05, rate=21.0, seed=5, swell=0.0):       # an idling radial: a low drone with a prop beat, optional swell to take-off
    d = t1 - t0; n = bnoise(d, 40, 420, seed); x = tt(d); r = rate * (1 + swell * (x / d) ** 1.5)
    beatm = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(r) / SR) ** 2; hum = np.sin(2 * np.pi * 62 * (1 + swell * 0.6 * (x / d) ** 1.5) * x)
    add((0.7 * n * beatm + 0.3 * hum) * env(d, 0.3, 0.4) * (1 + swell * 1.2 * (x / d)), t0, g)
def hoof(t, g=0.05): add(sweep(110, 55, 0.08, 26), t, g); add(bnoise(0.05, 900, 5000, int(t * 77)) * np.exp(-tt(0.05) * 60), t, g * 0.6)
def creak(t, g=0.07): add(sweep(180, 420, 0.7, shape=0.6) * (1 + 0.6 * np.sin(2 * np.pi * 31 * tt(0.7))), t, g)
def clink(t, g=0.1): add(sum(pluck(f, 0.5, 9, 1.0) for f in (2350, 3120, 4410)), t, g)
def cut(t, seed, g=0.09): whoosh(t - 0.1, 0.32, 300, 6000, g, seed)
def crowd(t0, t1, g=0.02, seed=7): d = t1 - t0; add(bnoise(d, 180, 900, seed) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * tt(d)) ** 2) * env(d, 0.3, 0.5), t0, g)
# ------------------------------------------------ effects
wind(0.0, DUR, 0.03, 18)
engine(0.0, C_['e'], 0.06, seed=5); engine(C_['e'], C_['f'], 0.04, seed=6); engine(C_['f'], C_['g'], 0.05, seed=8, swell=0.4); engine(C_['g'], C_['o11'], 0.09, seed=9, swell=1.0)
engine(C_['m13'], C_['h'], 0.04, seed=12); engine(C_['h'], DUR, 0.06, seed=10)
add(pluck(mtof(43), 0.4, 9, 1.0), 0.02, 0.05)
for k_, sd in (('b', 11), ('c', 12), ('a4', 19), ('d', 14), ('t6', 20), ('e', 15), ('f', 16), ('g', 17), ('o11', 21), ('l12', 22), ('m13', 23), ('h', 18)): cut(C_[k_], sd, 0.035)
whoosh(LT(3) + 0.2, 2.2, 400, 5000, 0.06, 13)
whoosh(T(4, 'weather') - 0.7, 1.0, 300, 6000, 0.1, 24); wind(T(4, 'weather') - 0.2, C_['d'], 0.06, 25)
crowd(C_['d'], C_['t6'] + 0.5, 0.025, 7); pop_(T(5, 'few') - 0.03, 760, 0.035)
add(bnoise(0.25, 2000, 9000, 26) * env(0.25, 0.02, 0.15), T(6, 'hands') - 0.1, 0.03); pop_(T(6, 'canadian') + 0.1, 700, 0.025)
creak(C_['e'] + 0.6, 0.05); creak(C_['e'] + 2.4, 0.04)
hs = C_['e'] + 0.7; i = 0
while hs < C_['f'] - 0.2: hoof(hs, 0.045 if i % 2 else 0.035); hs += 0.31; i += 1
clink(T(9, 'three') + 0.05, 0.06)
pop_(T(11, 'one') + 0.02, 620, 0.04); pop_(T(11, 'accident') - 0.05, 830, 0.035)
ta, tb = LT(12) + 0.3, T(12, 'thirty-three') + 0.25
for n in range(33): x_ = (n + 0.5) / 33; add(bnoise(0.06, 1500, 7000, 40 + n) * np.exp(-tt(0.06) * 50), ta + (tb - ta) * x_, 0.018)
pop_(T(13, 'air') - 0.1, 520, 0.04)
hs = LT(14) - 0.6; i = 0
while hs < T(14, 'ground') + 0.2: hoof(hs, 0.04 if i % 2 else 0.03); hs += 0.31; i += 1
pop_(T(14, 'ground') + 0.12, 990, 0.035)
pc = T(15, 'wind') - 0.15; whoosh(pc - 0.05, 0.4, 300, 6000, 0.09, 31); thunk(pc + 0.42, 0.14)
LAST = TM['lines'][-1]['t1']; pop_(LAST + 0.05, 880, 0.035)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
# ------------------------------------------------ mix: duck the bed under the voice
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
