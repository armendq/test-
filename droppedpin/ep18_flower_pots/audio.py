"""audio.py (the sisters at the flower pots, Haskell Free Library, late September 2018) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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

# ------------------------------------------------ music: 76 bpm, D major, a warm nylon pluck and a soft pad, late-afternoon feel.
# The stop: held, two low notes; the faces: sparse; his words: a low drone; her question: a rising pad; the hug and the watch (hero): warm, the watch ticks;
# the signs: one dry chord; November: light plucks indoors; the mechanism: walking plucks; the postcard: soft, no jingle.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']
C_ = dict(b=LT(2) - 0.12, c=LT(3) - 0.12, d=LT(4) - 0.12, e=LT(5) - 0.12, f=LT(6) - 0.12, g=LT(8) - 0.25, h=LT(11) - 0.12, i=LT(12) - 0.12, j=LT(13) - 0.12, k=LT(15) - 0.12)
beat = 60 / 76; bar = 4 * beat
D, A, Bm, G, Em, Fs = (50, 54, 57), (45, 49, 52), (47, 50, 54), (43, 47, 50), (52, 55, 59), (42, 46, 49)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
def section(t0):
    if t0 < C_['d']: return 'stop'
    if t0 < C_['e']: return 'wide'
    if t0 < C_['g']: return 'words'
    if t0 < C_['h']: return 'warm'
    if t0 < C_['i']: return 'sign'
    if t0 < C_['j']: return 'nov'
    if t0 < C_['k']: return 'mech'
    return 'end'
t0 = 0.0; b = 0
while t0 < DUR:
    sec = section(t0); d = bar + 0.4
    if sec == 'stop':
        add(pad([38, 45], d, 0.2, 0.8), t0, 0.07)
        for e in (0, 4): add(pluck(mtof([50, 49][b % 2] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.03)
    elif sec == 'wide':
        ch = [D, A, Bm, G][b % 4]; add(pad([n - 12 for n in ch], d, 0.4, 0.8), t0, 0.08)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.5, 6.5, 0.6), t0 + e * beat / 2, 0.032 * (1.15 if e % 2 == 0 else 0.75), pan=0.25 * (1 if e % 2 else -1))
    elif sec == 'words':
        ch = [Bm, G, Em, A][b % 4]; add(pad([n - 12 for n in ch], d, 0.6, 0.9), t0, 0.07)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.026)
    elif sec == 'warm':
        ch = [D, G, D, A][b % 4]; add(pad([n - 12 for n in ch] + [ch[2], ch[0] + 12], d, 0.25, 0.8), t0, 0.095)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.5, 6, 0.7), t0 + e * beat / 2, 0.036, pan=0.25 * (1 if e % 2 else -1))
        add(pluck(mtof(ch[0] + 24), 1.2, 2.8, 0.5), t0, 0.03)
    elif sec == 'sign':
        ch = [Em, Fs][b % 2]; add(pad([n - 12 for n in ch], d, 0.4, 0.9), t0, 0.07)
        for e in (0, 4): add(pluck(mtof(ch[e % 3] + 12), 1.0, 3.5, 0.3), t0 + e * beat / 2, 0.028)
    elif sec == 'nov':
        ch = [G, D, A, D][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], d, 0.4, 0.8), t0, 0.075)
        for e in (0, 2, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.8, 4.5, 0.4), t0 + e * beat / 2, 0.026)
    elif sec == 'mech':
        ch = [D, Bm, G, A][b % 4]; add(pad([n - 12 for n in ch], d, 0.4, 0.8), t0, 0.07)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.35, 8, 0.6), t0 + e * beat / 2, 0.028, pan=0.2 * (1 if e % 2 else -1))
    else:
        ch = [D, G][b % 2]; add(pad([n - 12 for n in ch] + [ch[2]], d + 0.6, 0.5, 1.2), t0, 0.08)
        for e in (0, 4): add(pluck(mtof(ch[e % 3] + 12), 1.1, 3.2, 0.3), t0 + e * beat / 2, 0.03)
    t0 += bar; b += 1
def blip(t, f0=600, f1=1000, g=0.12, d=0.07, pan=0): add(sweep(f0, f1, d), t, g, pan)
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.2, 3.6) for k in (1, 1.5, 2)), t, g)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def paperflick(t, g=0.12): add(bnoise(0.16, 1800, 9000, int(t * 13)) * np.exp(-tt(0.16) * 22) * np.minimum(1, tt(0.16) / 0.01), t, g)
def squeak(t, g=0.05): add(sweep(900, 1400, 0.25, shape=0.7) * (1 + 0.5 * np.sin(2 * np.pi * 40 * tt(0.25))), t, g)
def pop_(t, f=880, g=0.06): add(pluck(f, 0.18, 22, 0.4), t, g)
def rumble(t0, t1, g=0.08, seed=3): d = t1 - t0; add(bnoise(d, 28, 140, seed) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * tt(d))) * env(d, 0.4, 0.6), t0, g)
def roar(t0, t1, g=0.05, seed=9): d = t1 - t0; add(bnoise(d, 120, 2200, seed) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.4 * tt(d))) * env(d, 0.4, 0.6), t0, g)
def rain(t0, t1, g=0.035, seed=13): d = t1 - t0; add(bnoise(d, 2500, 11000, seed) * (0.8 + 0.2 * np.sin(2 * np.pi * 1.3 * tt(d))) * env(d, 0.3, 0.6), t0, g)
def wind(t0, t1, g=0.05, seed=17): d = t1 - t0; add(bnoise(d, 250, 1100, seed) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.31 * tt(d) + 1) ** 2) * env(d, 0.4, 0.7), t0, g)
# ------------------------------------------------ effects
def murmur(t0, t1, g=0.03, seed=5): d = t1 - t0; add(bnoise(d, 180, 900, seed) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * tt(d)) ** 2) * env(d, 0.3, 0.5), t0, g)
def cheer(t, g=0.09, seed=8, d=1.6): add(bnoise(d, 500, 3200, seed) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * tt(d))) * env(d, 0.15, 1.0), t, g)
def cut(t, seed, g=0.09): whoosh(t - 0.1, 0.32, 300, 6000, g, seed)
def step(t, g=0.05): add(sweep(120, 60, 0.09, 22), t, g); add(bnoise(0.03, 300, 1500, int(t * 97)) * np.exp(-tt(0.03) * 90), t, g * 0.5)
def clink(t, g=0.1): add(sum(pluck(f, 0.5, 9, 1.0) for f in (2350, 3120, 4410)), t, g)
def rattle(t0, t1, g=0.02, seed=31): d = t1 - t0; add(bnoise(d, 1500, 6000, seed) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 13 * tt(d)))) * env(d, 0.1, 0.3), t0, g)
def stamp(t, g=0.28): add(sweep(160, 70, 0.12, 30), t, g); add(bnoise(0.05, 400, 3000, int(t * 31)) * np.exp(-tt(0.05) * 70), t, g * 0.6)
# ------------------------------------------------ effects
def surf(t0, t1, g=0.05, seed=41): d = t1 - t0; add(bnoise(d, 90, 1400, seed) * (0.45 + 0.55 * np.sin(2 * np.pi * 0.11 * tt(d) + 0.7) ** 2) * env(d, 0.6, 0.8), t0, g)
def gull(t, g=0.03): [add(sweep(1700 - 200 * i, 1100 - 150 * i, 0.16, 10), t + i * 0.22, g) for i in range(2)]
def spray(t0, t1, g=0.06): d = t1 - t0; add(bnoise(d, 2500, 11000, 77) * env(d, 0.04, 0.12), t0, g)
def torch(t0, t1, g=0.09): d = t1 - t0; add(bnoise(d, 200, 2600, 88) * (0.75 + 0.25 * np.sin(2 * np.pi * 9 * tt(d))) * env(d, 0.12, 0.3), t0, g); [add(bnoise(0.02, 2000, 8000, 90 + i) * np.exp(-tt(0.02) * 150), t0 + 0.1 + i * 0.13, g * 0.7) for i in range(int(d / 0.13))]
def creak(t, g=0.07): add(sweep(180, 420, 0.7, shape=0.6) * (1 + 0.6 * np.sin(2 * np.pi * 31 * tt(0.7))), t, g)
def birds(t, g=0.018): [add(sweep(3200 + 300 * i, 4200 - 200 * i, 0.08, 18), t + i * 0.12, g) for i in range(3)]
def cardoor(t, g=0.16): thunk(t, g); add(bnoise(0.08, 600, 3000, 55) * np.exp(-tt(0.08) * 40), t + 0.02, g * 0.4)
def tick(t, g=0.05): add(bnoise(0.012, 3000, 9000, int(t * 50)) * np.exp(-tt(0.012) * 400), t, g)
def roomtone(t0, t1, g=0.012, seed=61): d = t1 - t0; add(bnoise(d, 80, 600, seed) * env(d, 0.2, 0.3), t0, g)
wind(0.0, C_['h'], 0.025, 18); murmur(0.0, C_['h'], 0.01, 5); birds(2.2); birds(12.5); birds(30.5, 0.014)
cardoor(0.0, 0.12); step(0.15, 0.04); step(0.5, 0.035); step(0.85, 0.04)
cut(C_['b'], 11, 0.035); cut(C_['c'], 12, 0.035); pop_(T(3, 'pots') - 0.03, 700, 0.03)
cut(C_['d'], 13, 0.05); cut(C_['e'], 14, 0.035); cut(C_['f'], 15, 0.035)
cut(C_['g'], 16, 0.04); ding(T(8, 'hug') - 0.05, 0.05)
tw = T(9, 'watch'); [tick(tw - 1.6 + i * 1.0, 0.05) for i in range(5)]; pop_(tw + 0.05, 880, 0.03)
whoosh(T(10, 'watches') - 0.3, 2.4, 200, 5000, 0.05, 17)
cut(C_['h'], 18, 0.04); ts = T(11, 'signs'); paperflick(ts - 0.2, 0.13); thunk(ts - 0.05, 0.06)
cut(C_['i'], 20, 0.04); roomtone(C_['i'], C_['j'], 0.02); murmur(C_['i'] + 0.3, C_['j'], 0.02, 7); pop_(T(12, 'missed') - 0.05, 620, 0.04)
cut(C_['j'], 21, 0.045); wind(C_['j'], C_['k'], 0.02, 19); [step(T(14, 'walk') - 0.3 + i * 0.3, 0.03) for i in range(4)]; [step(T(14, 'walked') - 0.1 + i * 0.3, 0.03) for i in range(4)]
pop_(T(14, 'entrance') - 0.05, 760, 0.035)
cut(C_['k'], 22, 0.04); wind(C_['k'], DUR, 0.02, 23)
pc = T(15, 'trusted') - 0.2; whoosh(pc - 0.05, 0.4, 300, 6000, 0.09, 31); thunk(pc + 0.42, 0.14)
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

