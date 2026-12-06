"""audio.py (the false epidemic, 1941 to 1944) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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

# ------------------------------------------------ music: 84 bpm, D minor. The plea and the needle: a tense pulse; six days later: lighter;
# the secret: a low drone; the valley: rising; the commission: the pulse again; the test tube: calm and clear; the postcard: bright.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']
C_ = dict(two=LT(2) - 0.12, inject=LT(3) - 0.12, six=LT(4) - 0.12, home=LT(5) - 0.12, secret=LT(6) - 0.12, vill=LT(7) - 0.12, lab=T(7, 'german') - 0.15, hero=LT(8) - 0.12, arrive=LT(10) - 0.12, inspect=LT(11) - 0.12, pos=LT(12) - 0.12, mech=LT(13) - 0.12, end=LT(14) - 0.12)
beat = 60 / 84; bar = 4 * beat
Dm, Bb, Gm, A, F, C, Am = (50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52), (53, 57, 60), (48, 52, 55), (45, 48, 52)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for b in range(int(DUR / bar) + 2):
    t0 = b * bar
    if t0 > DUR: break
    if t0 < C_['six'] or C_['arrive'] <= t0 < C_['mech']:        # the plea and the needle; later the commission: tense pulse
        ch = [Dm, Dm, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.3, 0.8), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.3, 11, 0.6), t0 + e * beat / 2, 0.045 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(sweep(68, 44, 0.2, 16), t0 + bt * beat, 0.16)
    elif t0 < C_['secret']:                                      # six days later, the man stays home: lighter
        ch = [F, C, Dm, Bb][b % 4]; add(pad([n - 12 for n in ch], bar + 0.6, 0.5, 0.9), t0, 0.085)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.5, 7, 0.5), t0 + e * beat / 2, 0.04, pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(sweep(68, 44, 0.22, 15), t0 + bt * beat, 0.12)
    elif t0 < C_['hero']:                                        # the secret and the injections: a low drone, slow notes
        ch = [Dm, Gm, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.8, 0.6, 1.0), t0, 0.1)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.04)
        for bt in (0, 2): add(sweep(68, 44, 0.24, 15), t0 + bt * beat, 0.14)
    elif t0 < C_['arrive']:                                      # the valley: rising
        ch = [Bb, C, Dm, F][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.4, 0.3, 0.6), t0, 0.1)
        for e in range(16): add(pluck(mtof(ch[pat[e % 8]] + 12), 0.2, 14, 0.7), t0 + e * beat / 4, 0.03 + 0.02 * (e % 4 == 0))
        for bt in range(4): add(sweep(72, 46, 0.18, 16), t0 + bt * beat, 0.15)
    elif t0 < C_['end']:                                         # inside the test tube: calm, clear
        ch = [F, C, Dm, Bb][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.0), t0, 0.1)
        for e in (0, 2, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.035)
    else:                                                        # the postcard: bright
        ch = [F, Bb, Dm, C][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.8, 4.5), t0 + e * beat / 2, 0.05, pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t0 + bt * beat, 0.12)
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
# frame 0: the plea, the doctor's hand, the traveler at the window
for i in range(4): squeak(0.2 + i * 0.7, 0.02)
blip(0.45, 500, 800, 0.07); pop_(1.6, 880, 0.06); thunk(T(1, 'mutilate') - 0.05, 0.28)
cut(C_['two'], 11); pop_(T(2, 'leave') - 0.2, 660, 0.06); pop_(T(2, 'anything') - 0.15, 740, 0.06); ding(T(2, 'stay') - 0.05, 0.07, 1760)
cut(C_['inject'], 12); whoosh(C_['inject'] + 0.1, 0.5, 400, 5000, 0.06, 13, rise=False); squeak(T(3, 'dead') - 0.05, 0.04); blip(T(3, 'dead') - 0.15, 700, 1000, 0.05)
# six days later: fine, then the test
cut(C_['six'], 14); ding(T(4, 'fine'), 0.09, 1396.9); whoosh(T(4, 'but') - 0.2, 0.5, 300, 5000, 0.07, 15)
for i in range(4): pop_(T(4, 'blood') + i * 0.22, 440 - 40 * i, 0.06)
thunk(T(4, 'typhus') - 0.02, 0.26)
# the cottage: boots up the path, the notice, boots away
cut(C_['home'], 16); see = T(5, 'typhus') - 0.2
for i in range(6): thunk(C_['home'] + 0.2 + i * (see - C_['home'] - 0.2) / 6, 0.08)
blip(see, 900, 500, 0.08, 0.12); thunk(see + 0.3, 0.18)
for i in range(5): thunk(T(5, 'spared') + i * 0.24, 0.07)
# the secret: tubes turning, one after another
cut(C_['secret'], 17)
for i in range(3): pop_(T(6, 'start') - 0.1 + i * 0.45 + 0.25, 520 + 60 * i, 0.06)
blip(T(6, 'not') - 0.1, 600, 500, 0.05, 0.1)
cut(C_['vill'], 18); squeak(T(7, 'villagers'), 0.035); murmur(C_['vill'], C_['lab'], 0.03, 5)
cut(C_['lab'], 19); thunk(T(7, 'confirm') + 0.05, 0.34); paperflick(T(7, 'confirm') + 0.1, 0.1)
# the valley: out of the window, rings one by one, the seasons, the truck that stops and backs away
cut(C_['hero'], 20, 0.11); whoosh(C_['hero'] + 0.3, 1.6, 200, 5000, 0.12, 21); wind(C_['hero'] + 1.0, C_['arrive'], 0.045, 17)
for i in range(3): pop_(C_['hero'] + 0.2 + i * 0.16, 620 + 50 * i, 0.05)
tA = C_['hero'] + 1.5
for v in range(1, 6): pop_(tA + 0.2 * v, 500 + 45 * v, 0.055)
whoosh(T(8, 'fewer') - 0.2, 0.7, 500, 7000, 0.06, 22); whoosh(T(8, 'like') - 0.15, 0.7, 300, 4000, 0.06, 23, rise=False)
for v in range(6, 12): pop_(LT(9) - 0.1 + 0.14 * (v - 6), 520 + 40 * (v - 6), 0.055)
engine(LT(9) - 0.5, T(9, 'the') - 0.1, 0.045, 11); squeak(T(9, 'the') - 0.2, 0.05); engine(T(9, 'keep') - 0.15, C_['arrive'] + 0.3, 0.04, 15)
# 1944: the commission
cut(C_['arrive'], 24); engine(C_['arrive'] - 0.2, T(10, 'inspectors') + 0.05, 0.05, 10); wind(C_['arrive'], C_['pos'], 0.04, 19)
for i in range(3): thunk(T(10, 'inspectors') + 0.15 + i * 0.1, 0.14)
cut(C_['inspect'], 25)
for i in range(4): thunk(C_['inspect'] + 0.1 + i * 0.2, 0.07)
squeak(T(11, 'draw') - 0.05, 0.035)
for i in range(6): thunk(T(11, 'leave') - 0.2 + i * 0.2, 0.08)
cut(C_['pos'], 26); thunk(T(12, 'typhus') - 0.1, 0.34); paperflick(T(12, 'typhus') - 0.05, 0.1); ding(T(12, 'typhus') + 0.3, 0.08, 1396.9)
# inside the test tube
cut(C_['mech'], 27, 0.1); whoosh(C_['mech'] + 0.1, 1.3, 200, 3000, 0.1, 28); splash(T(13, 'it') + 0.3, 0.07, 31)
for i in range(8): pop_(T(13, 'it') + 0.45 + i * 0.11, 900 + 60 * (i % 4), 0.035)
for i in range(6): pop_(T(13, 'stick') - 0.2 + i * 0.16, 400 - 25 * i, 0.05)
thunk(T(13, 'bacterium') + 0.4, 0.22); whoosh(T(13, 'shot') - 0.55, 0.7, 300, 5000, 0.08, 29)
for i in range(6): pop_(T(13, 'made') + i * 0.07, 800 + 70 * i, 0.04)
# the postcard
cut(C_['end'], 30, 0.1)
for i in range(4): thunk(C_['end'] + 0.05 + i * 0.2, 0.06)
pc = T(14, 'was') - 0.3; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 31); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1396.9); ding(pc + 0.68, 0.09, 1760)
LAST = TM['lines'][-1]['t1']; ding(LAST + 0.05, 0.07, 2093)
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

