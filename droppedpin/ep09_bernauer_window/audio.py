"""audio.py (the ship in the dike, 1953) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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

# ------------------------------------------------ music: 76 bpm, C minor. The storm: a drone, a heartbeat, wind and rain; the night and the breach;
# the order and the refusal, a tight pulse; the swing builds to the slam and breaks into E-flat major; the cut-away calm; weeks later bright.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']
C_ = dict(open=0, polder=LT(2) - 0.12, storm=LT(3) - 0.12, bags=LT(4) - 0.12, barges=LT(5) - 0.12, dealer=LT(6) - 0.12, mayor=LT(7) - 0.12, refuse=LT(8) - 0.12, rowb=LT(9) - 0.12, hero=LT(10) - 0.15, mech=LT(13) - 0.12, crane=LT(14) - 0.12, end=LT(15) - 0.12)
SWING0 = T(10, 'throttle') + 0.15; SLAM = T(11, 'gate') + 0.2; BRK = T(3, 'breaks') - 0.15
beat = 60 / 76; bar = 4 * beat
Cm, Ab, Fm, G, Eb, Bb, Gm, Cmaj = (48, 51, 55), (44, 48, 51), (41, 44, 48), (43, 47, 50), (51, 55, 58), (46, 50, 53), (43, 46, 50), (48, 52, 55)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for b in range(int(DUR / bar) + 2):
    t0 = b * bar
    if t0 > DUR: break
    if t0 < C_['barges']:                                   # storm and night: drone and heartbeat
        ch = [Cm, Cm, Ab, G][b % 4]; add(pad([n - 12 for n in ch], bar + 0.8, 0.6, 1.0), t0, 0.1)
        for bt in (0, 1.5, 2): add(sweep(68, 44, 0.24, 15), t0 + bt * beat, 0.22)
    elif t0 < C_['hero']:                                   # the order: a tight pulse
        ch = [Cm, Fm, Ab, G][b % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.4, 0.8), t0, 0.08)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.3, 11, 0.6), t0 + e * beat / 2, 0.04 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(sweep(68, 44, 0.2, 16), t0 + bt * beat, 0.15)
    elif t0 < SLAM - 0.2:                                   # the swing: rising
        ch = [Ab, Bb, G, G][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.4, 0.3, 0.6), t0, 0.1)
        for e in range(16): add(pluck(mtof(ch[pat[e % 8]] + 12), 0.2, 14, 0.7), t0 + e * beat / 4, 0.035 + 0.02 * (e % 4 == 0))
    elif t0 < C_['crane']:                                  # after the slam: E-flat major, held, then the calm cut-away
        ch = [Eb, Bb, Cm, Bb][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.0), t0, 0.1)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.035)
    else:                                                   # weeks later, the postcard: bright
        ch = [Eb, Ab, Cm, Bb][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.09)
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
# the storm: wind, sleet, the river; the roar of the gap whenever it is open
wind(0.0, C_['crane'], 0.05, 17); rain(0.0, C_['crane'], 0.03, 13)
roar(0.0, C_['storm'], 0.06, 9); blip(0.9, 500, 800, 0.07); blip(2.0, 600, 900, 0.05); blip(2.8, 700, 1000, 0.05)
whoosh(C_['polder'] - 0.1, 0.4, 300, 6000, 0.1, 6); rumble(C_['polder'] + 0.3, C_['storm'], 0.05, 4)
whoosh(C_['storm'] - 0.1, 0.35, 300, 6000, 0.1, 7)
for i in range(4): crash(C_['storm'] + 0.3 + i * 0.95, 0.06, 1.0, 40 + i)
crash(BRK, 0.16, 1.6, 50); rumble(BRK, C_['barges'], 0.12, 5); roar(BRK, C_['barges'], 0.08, 10)
whoosh(C_['bags'] - 0.1, 0.35, 300, 6000, 0.1, 11)
for i in range(6): splash(C_['bags'] + 0.2 + i * 0.45, 0.07, 60 + i)
# across the river: the boats, the dealer, the mayor's order, the refusal
whoosh(C_['barges'] - 0.1, 0.35, 300, 6000, 0.1, 12); roar(C_['barges'], C_['hero'], 0.025, 14)
whoosh(C_['dealer'] - 0.1, 0.3, 300, 6000, 0.08, 15)
whoosh(C_['mayor'] - 0.1, 0.3, 300, 6000, 0.08, 16); stp = T(7, 'name') - 0.1; thunk(stp + 0.1, 0.34); paperflick(stp, 0.1)
whoosh(C_['refuse'] - 0.1, 0.3, 300, 6000, 0.08, 18); blip(T(8, 'refuses'), 420, 300, 0.07); blip(T(8, 'smaller') - 0.1, 700, 1000, 0.06)
whoosh(C_['rowb'] - 0.1, 0.3, 300, 6000, 0.08, 19); engine(C_['rowb'] + 0.4, SWING0, 0.04)
for i in range(3): squeak(C_['rowb'] + 0.6 + i * 0.7, 0.02)
# the swing: the engine opens up, the hull swings over the roar, the slam, the thud across the river
whoosh(C_['hero'] - 0.1, 0.35, 300, 6000, 0.1, 20); roar(C_['hero'], SLAM + 0.3, 0.07, 21); engine(SWING0 - 0.1, SLAM + 0.2, 0.08, 15)
whoosh(SWING0 + 0.2, SLAM - SWING0 - 0.15, 150, 3000, 0.12, 22)
thunk(SLAM - 0.02, 0.5); crash(SLAM, 0.18, 1.4, 70); rumble(SLAM, SLAM + 1.6, 0.14, 6); splash(SLAM + 0.05, 0.14, 71)
thunk(T(12, 'thud') - 0.05, 0.18)
# the cut-away: a paper card, the bags settle one by one
whoosh(C_['mech'] - 0.1, 0.35, 300, 6000, 0.1, 24); paperflick(C_['mech'] + 0.05, 0.12)
s0, s1 = T(13, 'now') - 0.2, C_['crane'] - 0.3
for i in range(12): pop_(s0 + (s1 - s0) * i / 12, 330 * 2 ** ((i % 8) / 12), 0.05)
# weeks later: the crane's chains, then the postcard
whoosh(C_['crane'] - 0.1, 0.4, 300, 6000, 0.1, 26); engine(C_['crane'] + 0.2, C_['end'], 0.03, 7)
for i in range(5): squeak(C_['crane'] + 0.5 + i * 0.6, 0.025)
whoosh(C_['end'] - 0.1, 0.35, 300, 6000, 0.1, 30)
pc = T(15, 'boat') - 0.45; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 31); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1244.5); ding(pc + 0.68, 0.09, 1661.2)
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

