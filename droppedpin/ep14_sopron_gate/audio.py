"""audio.py (the gate near Sopron, 19 August 1989) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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

# ------------------------------------------------ music: 84 bpm. The gate: a tense low pulse in E minor; the lock: sparse;
# the crowd and the panic: the pulse rises; the order: one held chord; the stamp: release into G major, warm and walking;
# evening and the open border: wide and calm; the closed gate: quiet, no jingle.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']
C_ = dict(b=LT(2) - 0.12, c=LT(3) - 0.12, d=LT(4) - 0.12, d2=T(4, 'lock') + 0.75, e=LT(5) - 0.12, f=LT(6) - 0.12, g=LT(7) - 0.12, st=T(7, 'stamp') + 0.05, ev=LT(10) - 0.12, i=LT(11) - 0.12, k=LT(13) - 0.12)
beat = 60 / 84; bar = 4 * beat
Em, Cm7, D, Bm, G, C, Am, Dsus = (52, 55, 59), (48, 52, 55), (50, 54, 57), (47, 50, 54), (55, 59, 62), (48, 52, 55), (45, 48, 52), (50, 55, 57)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
def section(t0):
    if t0 < C_['c']: return 'gate'
    if t0 < C_['e']: return 'lock'
    if t0 < C_['g']: return 'rise'
    if t0 < C_['st']: return 'hold'
    if t0 < C_['ev']: return 'walk'
    if t0 < C_['k']: return 'wide'
    return 'end'
# the bars run on one clock, but the release starts exactly on the stamp
starts = []; t0 = 0.0
while t0 < C_['st'] - 0.01: starts.append(t0); t0 += bar
starts = [s for s in starts if s + 0.01 < C_['st']]; t0 = C_['st']
while t0 < DUR: starts.append(t0); t0 += bar
for b, t0 in enumerate(starts):
    sec = section(t0); d = min(bar, (C_['st'] - t0) if t0 < C_['st'] else bar) + 0.4
    if sec == 'gate':
        ch = [Em, Em, C, Bm][b % 4]; add(pad([n - 12 for n in ch], d, 0.3, 0.8), t0, 0.085)
        for e in range(8):
            if t0 + e * beat / 2 < C_['st']: add(pluck(mtof(ch[pat[e]] + 12), 0.3, 11, 0.5), t0 + e * beat / 2, 0.032 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1))
        for bt in (0, 2): add(sweep(64, 42, 0.22, 15), t0 + bt * beat, 0.12)
    elif sec == 'lock':
        ch = [Am, Em][b % 2]; add(pad([n - 12 for n in ch], d, 0.5, 0.9), t0, 0.075)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.038)
    elif sec == 'rise':
        k = (t0 - C_['e']) / max(1, C_['g'] - C_['e']); ch = [Em, C, D, Bm][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], d, 0.3, 0.6), t0, 0.09 + 0.03 * k)
        for e in range(8):
            if t0 + e * beat / 2 < C_['g']: add(pluck(mtof(ch[pat[e]] + 12), 0.3, 9, 0.6), t0 + e * beat / 2, (0.035 + 0.015 * k), pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 1, 2, 3):
            if t0 + bt * beat < C_['g']: add(sweep(68, 44, 0.2, 15), t0 + bt * beat, 0.1 + 0.05 * k)
    elif sec == 'hold':
        add(pad([40, 47, 52, 54], C_['st'] - t0 + 0.6, 0.2, 0.5), t0, 0.1)
    elif sec == 'walk':
        ch = [G, D, Em, C][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], d, 0.25, 0.7), t0, 0.1)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.45, 7, 0.7), t0 + e * beat / 2, 0.042, pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(sweep(70, 46, 0.2, 15), t0 + bt * beat, 0.11)
        add(pluck(mtof(ch[0] + 24), 1.0, 3.0, 0.5), t0, 0.03)
    elif sec == 'wide':
        ch = [C, G, D, Em][b % 4]; add(pad([n - 12 for n in ch] + [ch[2], ch[0] + 12], d + 0.4, 0.6, 1.0), t0, 0.1)
        for e in (0, 2, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.03)
    else:
        ch = [G, C][b % 2]; add(pad([n - 12 for n in ch] + [ch[2]], d + 0.6, 0.5, 1.2), t0, 0.085)
        for e in (0, 4): add(pluck(mtof(ch[e % 3] + 12), 1.1, 3.2, 0.3), t0 + e * beat / 2, 0.035)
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
# frame 0: running steps, the pram wheels on the road, a crowd far behind, the flags
for i in range(10): step(0.05 + i * 0.36, 0.05 if i % 2 else 0.04)
rattle(0.0, C_['c'] - 0.1, 0.012); murmur(0.0, C_['c'], 0.02, 5); wind(0.0, C_['c'], 0.018, 17)
cut(C_['b'], 11, 0.05); pop_(T(2, 'west') - 0.05, 700, 0.04); pop_(T(2, 'shout') - 0.05, 620, 0.04)
# the lock: metal, the jaws, the drop, the new lock
cut(C_['c'], 12, 0.06); clink(C_['c'] + 0.2, 0.05); pop_(T(3, 'key') - 0.05, 560, 0.045)
tl = T(4, 'lock'); add(sweep(900, 300, 0.12, 25), tl - 0.05, 0.08); clink(tl + 0.02, 0.14); thunk(tl + 0.55, 0.12); clink(tl + 0.9, 0.08); add(sweep(400, 900, 0.06, 40), tl + 1.0, 0.05)
whoosh(C_['d2'] - 0.1, 0.9, 200, 4000, 0.07, 14); wind(C_['d2'], C_['e'], 0.03, 18); pop_(T(4, 'hundred') - 0.05, 660, 0.045)
# the crowd coming: murmur and running steps grow
cut(C_['e'], 15, 0.06); murmur(C_['e'], C_['g'] + 0.5, 0.035, 6); pop_(T(5, 'crowd') + 0.15, 620, 0.04)
n = int((C_['g'] - C_['e']) / 0.3)
for i in range(n): step(C_['e'] + 0.1 + i * 0.3, 0.02 + 0.025 * i / n)
cut(C_['f'], 16, 0.06); pop_(T(6, 'panic') - 0.05, 520, 0.04)
# the order and the turn: the guards' boots turn, then the stamp
cut(C_['g'], 18, 0.06); tt_ = T(7, 'turn'); [step(tt_ + 0.1 + i * 0.12, 0.06) for i in range(3)]
stamp(C_['st']); stamp(C_['st'] + 0.75, 0.16); stamp(C_['st'] + 1.6, 0.12)
murmur(C_['st'], C_['ev'], 0.04, 9)
for i in range(int((C_['ev'] - C_['st']) / 0.28)): step(C_['st'] + 0.2 + i * 0.28, 0.03)
cheer(LT(9) + 0.4, 0.05, 8, 2.2); whoosh(LT(8) - 0.2, 1.1, 300, 5000, 0.06, 24)
# evening, the rise, the open border
whoosh(C_['ev'] + 0.2, 1.6, 200, 3000, 0.06, 25); wind(C_['ev'], C_['k'], 0.03, 19); pop_(T(10, 'six') - 0.05, 740, 0.05)
cut(C_['i'], 26, 0.05); pop_(T(11, 'government') - 0.05, 620, 0.04); pop_(T(11, 'force') - 0.6, 700, 0.04)
whoosh(T(12, 'whole') - 0.2, 1.8, 300, 5000, 0.06, 27)
# the closed gate, the postcard: a soft stamp, no jingle
cut(C_['k'], 29, 0.06); wind(C_['k'], DUR, 0.02, 21)
pc = T(13, 'look') - 0.4; whoosh(pc - 0.05, 0.4, 300, 6000, 0.1, 31); thunk(pc + 0.42, 0.16)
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

