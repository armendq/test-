"""audio.py (the courthouse with two doors, Warsaw 1940 to 1942) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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

# ------------------------------------------------ music: 72 bpm, D minor, restrained. The door: a quiet pulse; the stair: sparse;
# the wall and the decree: a low drone; the door and the corridor: the pulse again; the passage: rising, then thinning at "His father stays";
# the two doors: calm and clear; today: quiet, no jingle.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']
C_ = dict(b=LT(2) - 0.12, c=LT(3) - 0.12, d=LT(4) - 0.12, d2=T(4, 'through') - 0.2, e=LT(5) - 0.12, e2=T(5, 'leaving') - 0.1, f=LT(6) - 0.12, f2=T(6, 'both') - 0.1, g=LT(7) - 0.12, g2=T(7, 'coming') - 0.18, g3=T(7, 'going') - 0.12, h=LT(8) - 0.12, stay=T(9, 'his') - 0.1, i=LT(10) - 0.12, j=LT(11) - 0.12)
beat = 60 / 72; bar = 4 * beat
Dm, Bb, Gm, A, F, C, Am = (50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52), (53, 57, 60), (48, 52, 55), (45, 48, 52)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for b in range(int(DUR / bar) + 2):
    t0 = b * bar
    if t0 > DUR: break
    if t0 < C_['d'] or C_['f'] <= t0 < C_['h']:                  # the door, the bribes, the corridor: a quiet pulse
        ch = [Dm, Dm, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.3, 0.8), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.32, 10, 0.5), t0 + e * beat / 2, 0.036 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1))
        for bt in (0, 2): add(sweep(66, 44, 0.22, 15), t0 + bt * beat, 0.13)
    elif t0 < C_['e']:                                           # a minute earlier, the flowers: sparse
        ch = [F, C][b % 2]; add(pad([n - 12 for n in ch], bar + 0.6, 0.5, 0.9), t0, 0.08)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.04)
    elif t0 < C_['f']:                                           # the wall and the decree: a low drone
        ch = [Dm, Gm, Bb, A][b % 4]; add(pad([n - 12 for n in ch] + [ch[0] - 24], bar + 0.8, 0.6, 1.0), t0, 0.11)
        for e in (0, 4): add(pluck(mtof(ch[0]), 1.0, 3.5, 0.3), t0 + e * beat / 2, 0.035)
    elif t0 < C_['stay']:                                        # the passage: rising
        ch = [Bb, C, Dm, F][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.4, 0.3, 0.6), t0, 0.1)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.4, 8, 0.6), t0 + e * beat / 2, 0.04, pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(sweep(70, 46, 0.2, 15), t0 + bt * beat, 0.12)
    elif t0 < C_['i']:                                           # his father stays: one low chord, nothing else
        add(pad([38, 45, 50], bar + 1.0, 0.5, 1.2), t0, 0.11)
    elif t0 < C_['j']:                                           # the two doors: calm, clear
        ch = [F, C, Dm, Bb][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.0), t0, 0.1)
        for e in (0, 2, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.032)
    else:                                                        # today: quiet
        ch = [Dm, Bb, F, C][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.09)
        for e in (0, 4): add(pluck(mtof(ch[e % 3] + 12), 1.1, 3.2, 0.3), t0 + e * beat / 2, 0.04)
# ------------------------------------------------ effects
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
def engine(t0, t1, g=0.05, rate=11):
    d = t1 - t0; t = tt(d); x = (np.sign(np.sin(2 * np.pi * 58 * t)) * 0.5 + np.sin(2 * np.pi * 29 * t)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * rate * t))); add(sosfilt(butter(2, 500, 'lp', fs=SR, output='sos'), x) * env(d, 0.5, 0.6), t0, g)
def crash(t, g=0.1, d=0.9, seed=1): add(bnoise(d, 200, 5000, seed) * (tt(d) / d) ** 0.4 * np.exp(-tt(d) * 3.2), t, g)
def splash(t, g=0.08, seed=2): add(bnoise(0.35, 400, 6000, seed) * np.exp(-tt(0.35) * 9), t, g)
def murmur(t0, t1, g=0.03, seed=5): d = t1 - t0; add(bnoise(d, 180, 900, seed) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * tt(d)) ** 2) * env(d, 0.3, 0.5), t0, g)
def cheer(t, g=0.09, seed=8): d = 1.6; add(bnoise(d, 500, 3200, seed) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * tt(d))) * env(d, 0.15, 1.0), t, g)
def hiss(t, d=1.3, g=0.07, seed=4): add(bnoise(d, 3000, 12000, seed) * env(d, 0.05, d * 0.7), t, g)
def meow(t, g=0.08): add(np.concatenate([sweep(650, 1150, 0.16), sweep(1150, 700, 0.28)]), t, g)
def cut(t, seed, g=0.09): whoosh(t - 0.1, 0.32, 300, 6000, g, seed)
def step(t, g=0.05): add(sweep(120, 60, 0.09, 22), t, g); add(bnoise(0.03, 300, 1500, int(t * 97)) * np.exp(-tt(0.03) * 90), t, g * 0.5)
# frame 0: her step halts, his palm comes up, the ring on the threshold, the plate on the wall
step(0.05, 0.09); step(0.32, 0.07); thunk(T(1, 'stops') - 0.02, 0.24); pop_(1.4, 660, 0.05); pop_(2.5, 740, 0.045)
murmur(0.0, C_['d'], 0.018, 5)
cut(C_['b'], 11, 0.06); cut(C_['c'], 12, 0.06); pop_(C_['c'] + 0.35, 700, 0.04)
# a minute earlier: the armband, the flowers put down
cut(C_['d'], 13, 0.07); paperflick(T(4, 'jewish') - 0.05, 0.05); pop_(T(4, 'slipping') - 0.1, 620, 0.045); pop_(T(4, 'slipping') + 0.35, 560, 0.04)
whoosh(C_['d2'], 0.9, 200, 4000, 0.08, 14)
# the walled district, the notice
cut(C_['e'], 15, 0.07); murmur(C_['e'], C_['e2'], 0.03, 6); wind(C_['e'], C_['e2'], 0.03, 17); pop_(T(5, 'four') - 0.05, 520, 0.05)
cut(C_['e2'], 16, 0.07); paperflick(C_['e2'] + 0.12, 0.09); thunk(T(5, 'death') - 0.02, 0.2)
# the door from the street: the queue, the two policemen, the note
cut(C_['f'], 18, 0.07); murmur(C_['f'], C_['f2'], 0.025, 7)
for i in range(4): step(C_['f'] + 0.25 + i * 0.42, 0.045)
pop_(T(6, 'jewish') - 0.05, 620, 0.045); pop_(T(6, 'polish') - 0.05, 560, 0.045)
cut(C_['f2'], 19, 0.07); paperflick(T(6, 'bribes') - 0.1, 0.1); pop_(C_['f2'] + 0.5, 700, 0.04)
# the corridor: steps and voices under stone, the armband on, the armband off
cut(C_['g'], 20, 0.07); murmur(C_['g'], C_['g2'], 0.03, 8)
for i in range(6): step(C_['g'] + 0.2 + i * 0.4, 0.035)
cut(C_['g2'], 21, 0.06); paperflick(T(7, 'armband') - 0.02, 0.06); cut(C_['g3'], 22, 0.06); paperflick(T(7, 'off') - 0.12, 0.06); pop_(T(7, 'off') + 0.25, 600, 0.04)
# the passage: two pairs of steps the whole way, the far door, open air, the rise
cut(C_['h'], 23, 0.09); murmur(C_['h'] + 0.6, T(8, 'and') + 0.2, 0.022, 9)
n = int((T(9, 'survives') - C_['h'] - 0.3) / 0.36)
for i in range(n): step(C_['h'] + 0.3 + i * 0.36, 0.04 if i % 2 else 0.03)
whoosh(T(8, 'and') - 0.1, 0.8, 300, 5000, 0.07, 24); wind(T(8, 'out') , C_['i'], 0.035, 19)
pop_(T(9, 'survives') - 0.05, 700, 0.04); whoosh(T(9, 'war') - 0.1, 1.2, 200, 3000, 0.06, 25, rise=False)
# the two doors from above: the two routes
cut(C_['i'], 26, 0.07); whoosh(T(10, 'border') - 0.05, 0.9, 400, 5000, 0.05, 27); pop_(T(10, 'border') + 0.85, 660, 0.04)
whoosh(T(10, 'door') - 0.05, 0.9, 400, 5000, 0.05, 28, rise=False); pop_(T(10, 'door') + 0.85, 740, 0.04); paperflick(T(10, 'so') - 0.1, 0.05)
# today, the postcard: a soft stamp, no jingle
cut(C_['j'], 29, 0.07)
pc = T(11, 'court') - 0.3; whoosh(pc - 0.05, 0.4, 300, 6000, 0.1, 31); thunk(pc + 0.42, 0.16)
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

