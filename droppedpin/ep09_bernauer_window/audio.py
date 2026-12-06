"""audio.py (the window on Bernauer Strasse, 1961) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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

# ------------------------------------------------ music: 84 bpm, D minor. The tug: a tense pulse; the weeks before: a low drone; the Sunday: the pulse returns
# and tightens; the crossing rises to the fall and breaks into F major; the bricks and the Wall: calm; the postcard: bright.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']
C_ = dict(door=LT(3) - 0.12, brick=LT(4) - 0.12, neigh=LT(5) - 0.12, sunday=LT(6) - 0.12, net=LT(7) - 0.12, cat=LT(8) - 0.12, sill=LT(9) - 0.12, hero=LT(10) - 0.12, nxt=LT(14) - 0.12, mech=LT(15) - 0.12, end=LT(16) - 0.12)
TF = T(13, 'falls') - 0.05; GAS = T(12, 'tear') - 0.1; WIN = LT(11) + 0.1
beat = 60 / 84; bar = 4 * beat
Dm, Bb, Gm, A, F, C, Am = (50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52), (53, 57, 60), (48, 52, 55), (45, 48, 52)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for b in range(int(DUR / bar) + 2):
    t0 = b * bar
    if t0 > DUR: break
    if t0 < C_['door']:                                     # the tug of war and the cut-away: tense pulse
        ch = [Dm, Dm, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.3, 0.8), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.3, 11, 0.6), t0 + e * beat / 2, 0.045 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(sweep(68, 44, 0.2, 16), t0 + bt * beat, 0.16)
    elif t0 < C_['sunday']:                                 # six weeks earlier: a low drone, slow notes
        ch = [Dm, Gm, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.8, 0.6, 1.0), t0, 0.1)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.04)
        for bt in (0, 2): add(sweep(68, 44, 0.24, 15), t0 + bt * beat, 0.14)
    elif t0 < C_['hero']:                                   # the Sunday: the pulse is back
        ch = [Dm, Gm, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.4, 0.8), t0, 0.085)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.3, 11, 0.6), t0 + e * beat / 2, 0.04 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(sweep(68, 44, 0.2, 16), t0 + bt * beat, 0.15)
    elif t0 < TF + 0.3:                                     # the crossing: rising
        ch = [Bb, C, A, A][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.4, 0.3, 0.6), t0, 0.1)
        for e in range(16): add(pluck(mtof(ch[pat[e % 8]] + 12), 0.2, 14, 0.7), t0 + e * beat / 4, 0.035 + 0.02 * (e % 4 == 0))
        for bt in range(4): add(sweep(72, 46, 0.18, 16), t0 + bt * beat, 0.17)
    elif t0 < C_['end']:                                    # in the net: F major, held; then the bricks and the Wall, calm
        ch = [F, C, Dm, Bb][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.0), t0, 0.1)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.035)
    else:                                                   # the postcard: bright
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
# frame 0: the crowd, the pull; then the swing round into the cut-away
murmur(0.0, C_['door'], 0.03, 5); blip(0.9, 500, 800, 0.07); blip(2.0, 600, 900, 0.05); blip(2.9, 700, 1000, 0.05)
for i in range(6): squeak(0.35 + i * 0.62, 0.018)
whoosh(LT(2) - 0.15, 1.7, 200, 5000, 0.13, 6); paperflick(LT(2) + 1.55, 0.1); blip(T(2, 'seventy-seven'), 700, 1000, 0.06); pop_(T(2, 'east') - 0.15, 660, 0.07); pop_(T(2, 'west') - 0.15, 880, 0.07)
# six weeks earlier: the hammer on the door, the bricks, a neighbour into a net
cut(C_['door'], 11)
for h in (T(3, 'front') - 0.1, T(3, 'nailed') - 0.05, T(3, 'shut')): thunk(h, 0.3); thunk(h - 0.18, 0.12)
cut(C_['brick'], 12)
for i in range(5): pop_(C_['brick'] + 0.3 + i * (T(4, 'bricked') + 0.3 - C_['brick']) / 5, 220 + 30 * i, 0.07)
whoosh(T(4, 'she') - 0.3, 0.6, 300, 5000, 0.07, 13)
cut(C_['neigh'], 14); td = T(5, 'leaving') + 0.1; whoosh(td, 0.5, 400, 4000, 0.09, 15, rise=False); thunk(td + 0.55, 0.22)
# the Sunday: police at the windows; the firemen and the net; the cat; the sill
cut(C_['sunday'], 16)
for i in range(5): thunk(C_['sunday'] + 0.45 + i * 0.32, 0.16)
murmur(C_['sunday'], C_['hero'], 0.028, 7)
cut(C_['net'], 17)
for i in range(6): thunk(C_['net'] + 0.2 + i * 0.22, 0.07)
squeak(T(7, 'hold') + 0.05, 0.03)
cut(C_['cat'], 18); tc = T(8, 'throws') + 0.12; meow(tc + 0.1, 0.07); whoosh(tc, 1.5, 500, 5000, 0.05, 19, rise=False); thunk(tc + 1.68, 0.1); blip(T(8, 'cat'), 700, 1000, 0.05)
cut(C_['sill'], 20)
for i in range(4): add(sweep(68, 44, 0.24, 15), T(9, 'freezes') - 0.1 + i * 0.55, 0.3)
# the crossing: the door, boots, out through the window, the pull, the gas, the fall, the net
cut(C_['hero'], 21); crash(C_['hero'] + 0.2, 0.14, 0.7, 30); thunk(C_['hero'] + 0.2, 0.4)
for i in range(7): thunk(C_['hero'] + 0.45 + i * 0.2, 0.09)
whoosh(WIN - 0.5, 1.3, 200, 6000, 0.14, 22); murmur(WIN, TF, 0.05, 9)
for i in range(5): squeak(T(11, 'pull') + i * 0.5, 0.025)
thunk(GAS + 0.45, 0.2); hiss(GAS + 0.45, 1.6, 0.07, 4)
whoosh(TF, 0.5, 300, 5000, 0.14, 23, rise=False); thunk(TF + 0.5, 0.36); splash(TF + 0.5, 0.05, 31); cheer(TF + 0.75, 0.1, 8); ding(TF + 0.8, 0.1, 1396.9); ding(TF + 1.0, 0.07, 1760)
# the next day: bricks; then the houses come down and the fronts stay
cut(C_['nxt'], 24)
for i in range(11): pop_(C_['nxt'] + 0.3 + i * 0.27, 220 + 25 * (i % 6), 0.06)
cut(C_['mech'], 25); d0 = T(15, 'when') - 0.1; rumble(d0, T(15, 'down') + 0.9, 0.16, 6); crash(d0 + 0.2, 0.12, 1.4, 33); crash(d0 + 0.8, 0.1, 1.2, 34)
for i in range(7): pop_(T(15, 'stayed') + i * (T(15, 'wall') + 0.2 - T(15, 'stayed')) / 7, 520 + 40 * i, 0.04)
# the postcard
cut(C_['end'], 30, 0.1)
pc = T(16, 'was') - 0.3; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 31); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1396.9); ding(pc + 0.68, 0.09, 1760)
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

