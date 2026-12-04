"""audio.py -> bed.wav (drone, room tone and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here.
Rules of beats.txt: no music bed under chapters 2 to 4 beyond a low drone; wind, a train, a few steps; silence at line 42 and after line 49;
no church bell; a soft warm theme only in chapter 6."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
L = {l['i']: l for l in TM['lines']}; W = TM['w']; T = lambda l, w: W[f'{l}:{w}']; L0 = lambda n: L[n]['t0']; L1 = lambda n: L[n]['t1']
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
def pluck(f, d=0.9, dec=4.0, bright=0.5):
    t = tt(d); s = np.sin(2 * np.pi * f * t) + 0.5 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 8) + 0.25 * bright * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)
    return s * np.exp(-t * dec) * np.minimum(1, t / 0.006)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def pad(notes, d, a=1.5, r=2.0):
    t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.3 * np.sin(2 * np.pi * mtof(n + 12) * t + 1) + 0.25 * np.sin(2 * np.pi * mtof(n) * 1.003 * t) for n in notes) * env(d, a, r) / len(notes)
def thump(d=0.35, f0=90, f1=42): t = tt(d); f = f0 + (f1 - f0) * (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)

# shot starts as in film.js (the same expressions)
CH = {1: L0(9) - 0.95, 2: L0(16) - 1.75, 3: L0(32) - 1.5, 4: L0(40) - 1.9, 5: L0(50) - 1.3, 6: L0(58) - 1.9}
S31, S32, S37 = L0(42) - 0.4, L0(43) - 0.8, L0(49) - 0.4
# ---------------- the drone: D and A, slow beating. Level by section. Silent on the black frame of line 42 and under the four names.
def drone(t0, t1, g, notes=(38, 45), a=2.0, r=2.5):
    d = t1 - t0; x = pad(list(notes), d, min(a, d / 3), min(r, d / 3)); lfo = 0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * tt(d)); add(x * lfo, t0, g, 0.15); add(np.roll(x, 900) * lfo, t0, g, -0.15)
drone(0, L0(5) - 0.4, 0.085, (38, 45, 50)); drone(L0(5) - 1.0, CH[1] + 0.5, 0.07, (38, 45))                       # cold open
drone(CH[1] - 0.5, CH[2] + 0.5, 0.045, (41, 48))                                                                      # chapter 1: lighter
drone(CH[2] - 0.5, S31 + 0.3, 0.06, (38, 45), r=0.9)                                                                  # chapters 2 to 4, to the black frame
drone(L0(43) - 0.3, S37 + 0.6, 0.055, (38, 45), a=1.2, r=1.2)                                                            # the crossing to Lyon
drone(CH[5] - 0.3, CH[6] + 0.5, 0.05, (41, 48))                                                                       # chapter 5
# cold open: a slow low pulse, two boot steps when the boots step back
for k in range(int((L0(5) - 0.5) / 1.6)): add(thump(0.4, 70, 40), 0.3 + k * 1.6, 0.10 if k % 2 == 0 else 0.06)
for dt in (0.0, 0.55): add(thump(0.18, 150, 60) + 0.25 * bnoise(0.18, 200, 1500, 5) * np.exp(-tt(0.18) * 30), T(4, 'soldiers') + 0.35 + dt, 0.12, -0.3)
# the title: one low swell
add(pad([38, 45, 53, 57], 3.6, 1.2, 1.8), L1(8) + 0.15, 0.11)
# chapter 1: sparse plucks over the history (no people under pressure here)
beat = 60 / 72
for b in range(int((CH[2] - CH[1] - 3) / (2 * beat))):
    t0 = CH[1] + 1.2 + b * 2 * beat; ch = [(50, 57, 62), (48, 55, 60), (46, 53, 58), (45, 52, 57)][b % 4]
    add(pluck(mtof(ch[b % 3] + 12), 1.6, 2.6, 0.4), t0, 0.035, 0.3 if b % 2 else -0.3)
    if b % 2 == 0: add(pluck(mtof(ch[0] - 12), 2.0, 2.0, 0.2), t0, 0.05)
# wind: the outdoor scenes of chapters 2 to 4 (map table shots stay near silent)
def wind(t0, t1, g, seed):
    d = t1 - t0; x = bnoise(d, 120, 900, seed) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.19 * tt(d) + seed)) * env(d, min(1.2, d / 3), min(1.2, d / 3)); add(x, t0, g, 0.25); add(np.roll(x, 5000), t0, g, -0.25)
wind(L0(26) - 0.4, L0(30) - 0.5, 0.03, 3); wind(L0(22) - 0.4, L0(25) - 0.4, 0.012, 4); wind(L0(38) - 0.3, L0(40) - 1.9, 0.02, 6); wind(CH[4], S31, 0.014, 7); wind(L0(43) - 0.2, L0(47) - 0.5, 0.014, 8)
# a few soft steps among the trees (lines 27 and 28), none at the crossing
for k in range(7): add(bnoise(0.09, 300, 2500, 20 + k) * np.exp(-tt(0.09) * 40), L0(27) + 0.2 + k * 0.62 + 0.07 * (k % 2), 0.035, 0.4 * (-1) ** k)
# the car: a low hum (lines 26 and 35)
def hum(t0, t1, g): d = t1 - t0; t = tt(d); add((np.sin(2 * np.pi * 62 * t) + 0.5 * np.sin(2 * np.pi * 124 * t + 0.4) + 0.3 * bnoise(d, 60, 300, 9)) * env(d, 0.5, 0.8) * (0.85 + 0.15 * np.sin(2 * np.pi * 7 * t)), t0, g)
hum(L0(26) - 0.6, T(26, 'river') + 0.5, 0.03); hum(L0(35) - 0.4, L0(36) - 0.4, 0.03)
# the train: soft chuffs (line 37) and wheel clicks in the compartment (lines 37, 47 and 48)
def chuffs(t0, t1, g, rate=3.4):
    for k in range(int((t1 - t0) * rate)): add(bnoise(0.16, 150, 1400, 40 + k % 5) * np.exp(-tt(0.16) * 22), t0 + k / rate, g * (1.0 if k % 4 == 0 else 0.6), 0.2)
def clicks(t0, t1, g):
    k = 0; t = t0
    while t < t1: add(thump(0.07, 180, 90), t, g); add(thump(0.07, 170, 85), t + 0.16, g * 0.8); t += 0.92; k += 1
chuffs(L0(37) - 0.4, T(37, 'morez') - 0.2, 0.04); clicks(T(37, 'morez') - 0.2, L0(38) - 0.4, 0.06); clicks(L0(47) - 0.4, T(48, 'lyon') + 0.6, 0.05)
# stamps: one soft thud each
for t0 in (T(7, 'mention') - 0.1, T(28, 'sent') - 0.1, T(38, 'full') - 0.1, T(55, 'righteous') - 0.15, T(57, 'one') - 0.1, T(57, 'other') - 0.1): add(thump(0.3, 110, 45), t0 + 0.05, 0.16)
# chapter 5: single low piano-like notes
for b, n in enumerate([50, 53, 48, 50, 45, 50, 53, 48, 46, 45, 50, 48, 45, 43]): add(pluck(mtof(n), 3.0, 1.4, 0.3), CH[5] + 1.5 + b * 4.0, 0.045, 0.2 if b % 2 else -0.2)
# chapter 6: a soft warm theme in D major, pad and slow plucks
t6 = CH[6] + 0.3; bar = 4 * 60 / 66; PROG = [(50, 54, 57), (43, 47, 50), (47, 50, 54), (45, 49, 52)]
nb = int((DUR - t6) / bar) + 1
for b in range(nb):
    t0 = t6 + b * bar; ch = PROG[b % 4]
    if t0 > DUR - 1: break
    add(pad([n for n in ch], bar + 1.2, 1.0, 1.4), t0, 0.06, 0.1); add(pad([ch[0] - 12], bar + 1.0, 0.8, 1.2), t0, 0.07)
    for e, k in enumerate((0, 2, 1, 2)): add(pluck(mtof(ch[k] + 12), 1.8, 2.2, 0.5), t0 + e * bar / 4, 0.04, 0.35 * (1 if e % 2 else -1))
    if b % 2 == 1: add(pluck(mtof(ch[2] + 24), 2.2, 1.8, 0.4), t0 + bar * 0.625, 0.03)
# the postcard: a paper flip and a small bell-like note
tp = T(62, 'refused') - 0.1; add(bnoise(0.3, 800, 6000, 77) * np.hanning(int(SR * 0.3)), tp, 0.05); add(pluck(mtof(86), 1.6, 3.0, 0.3), tp + 0.45, 0.05); add(pluck(mtof(81), 1.8, 2.6, 0.3), tp + 0.62, 0.04)

bed = buf[:NS]
# hard silences: the black frame of line 42 with its 2 seconds after, and the four names after line 49
def hush(t0, t1, f=0.5):
    i0, i1 = int(t0 * SR), int(t1 * SR); n = int(f * SR); g = np.ones(NS); g[i0:i1] = 0; g[max(0, i0 - n):i0] = np.linspace(1, 0, min(n, i0)); g[i1:i1 + n] = np.linspace(0, 1, n)[:max(0, min(n, NS - i1))]; bed[:] *= g[:, None]
hush(S31 + 0.3, L0(43) - 0.25, 0.4); hush(S37 + 0.6, CH[5] - 0.3, 0.8)
fo = int(1.2 * SR); bed[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write('bed.wav', bed, SR)
# mix: voice over the bed, the bed ducked while the voice speaks (as engine/narrate.py)
v, vsr = sf.read('voice.wav'); s = resample_poly(v, SR, vsr); vo = np.zeros(NS); n = min(NS, len(s)); vo[:n] = s[:n]
win = int(0.03 * SR); e2 = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e2 > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.5 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5; rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= 0.11 / max(rv, 1e-6)
mix = bd + vo[:, None]; pk = np.abs(mix).max(); mix *= 0.95 / max(1e-6, pk)
sf.write('mix.wav', mix, SR); rb = np.sqrt(np.mean(bd[m] ** 2)); print('mix ok', round(NS / SR, 3), 's | voice rms', 0.11, '| bed rms under voice', round(float(rb), 4), '| peak before norm', round(float(pk), 3))
