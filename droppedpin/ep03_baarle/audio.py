"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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
# ------------------------------------------------ music: 104 bpm, D major. A quirky shop, a stubborn line, a quiet house, a patchwork, the door.
beat = 60 / 104; bar = 4 * beat
D, G, A, Bm, Em, Fs = (62, 66, 69), (55, 59, 62), (57, 61, 64), (59, 62, 66), (52, 55, 59), (54, 58, 61)
nb = int(DUR / bar) + 2
def section(t):
    return 0 if t < 10.3 else (1 if t < 27.8 else (2 if t < 39.45 else (3 if t < 51.0 else 4)))
prog0 = [D, D, G, A]; prog1 = [D, Bm, G, A]; prog2 = [Bm, G, Em, Fs]; prog3 = [D, A, Bm, G]; prog4 = [G, A, D, D]
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for b in range(nb):
    t0 = b * bar
    if t0 > DUR: break
    sc = section(t0 + 0.01); ch = [prog0, prog1, prog2, prog3, prog4][sc][b % 4]
    if sc in (0, 1):                              # pizzicato walk, a bass on 1 and 3, off-beat hats
        for e in range(8):
            if sc == 0 and e in (3, 7): continue
            add(pluck(mtof(ch[pat[e]] + 12), 0.35, 11, 0.8), t0 + e * beat / 2, 0.06 * (1.15 if e % 2 == 0 else 0.8), pan=0.3 * (1 if e % 2 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 0.7, 5.0, 0.3), t0 + bt * beat, 0.14)
        for e in range(8):
            if e % 2 == 1: add(bnoise(0.04, 5000, 11000, b * 8 + e) * np.exp(-tt(0.04) * 70), t0 + e * beat / 2, 0.02)
        add(pad([n - 12 for n in ch], bar + 0.3, 0.3, 0.6), t0, 0.04)
    if sc == 2:                                   # 1995: slower, a held pad and a soft clock
        add(pad([n - 12 for n in ch], bar + 0.6, 0.8, 1.0), t0, 0.09)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3]), 1.1, 3.2, 0.25), t0 + e * beat / 2, 0.06)
        for bt in range(4): add(np.sin(2 * np.pi * 2400 * tt(0.01)) * np.hanning(int(SR * 0.01)), t0 + bt * beat, 0.025)
    if sc == 3:                                   # the patchwork: bright plucks, a march on the bass
        add(pad(ch, bar + 0.4, 0.4, 0.8), t0, 0.06)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.6, 6.0), t0 + e * beat / 2, 0.06, pan=0.25 * (1 if e % 2 else -1))
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.5, 6.0, 0.3), t0 + bt * beat, 0.12 if bt % 2 == 0 else 0.08)
    if sc == 4:                                   # the door and the postcard: open and warm
        add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.8, 4.5), t0 + e * beat / 2, 0.055, pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t0 + bt * beat, 0.12)
# ------------------------------------------------ effects
def blip(t, f0=600, f1=1000, g=0.12, d=0.07, pan=0): add(sweep(f0, f1, d), t, g, pan)
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.2, 3.6) for k in (1, 1.5, 2)), t, g)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def step(t, g=0.1): add(sweep(110, 70, 0.09, 22), t, g); add(bnoise(0.03, 300, 1500, int(t * 31)) * np.exp(-tt(0.03) * 90), t, g * 0.3)
def paperflick(t, g=0.12): add(bnoise(0.16, 1800, 9000, int(t * 13)) * np.exp(-tt(0.16) * 22) * np.minimum(1, tt(0.16) / 0.01), t, g)
def shopbell(t, g=0.1): ding(t, g, 2093); ding(t + 0.11, g * 0.8, 2637)
def squeak(t, g=0.05): add(sweep(900, 1400, 0.25, shape=0.7) * (1 + 0.5 * np.sin(2 * np.pi * 40 * tt(0.25))), t, g)
def pop_(t, f=880, g=0.06): add(pluck(f, 0.18, 22, 0.4), t, g)
# frame 0: a tape twang and a shake of the head
add(sweep(220, 160, 0.4, 6) * (1 + 0.6 * np.sin(2 * np.pi * 18 * tt(0.4))), 0.02, 0.12); blip(0.9, 700, 500, 0.06, 0.08); blip(1.15, 500, 700, 0.06, 0.08)
# the pin drops on the shop
add(sweep(1500, 520, 0.55, shape=1.6), 3.62, 0.05); thunk(4.2, 0.34); ding(4.22, 0.12)
blip(T(2, 'march') - 0.05, 500, 900, 0.1, 0.09); add(bnoise(0.6, 80, 500, 3) * env(0.6, 0.2, 0.3), T(2, 'shut') - 0.1, 0.12)
blip(T(2, 'belgium') - 0.05, 600, 500, 0.1, 0.1); blip(T(2, 'netherlands') - 0.05, 700, 1100, 0.1); blip(T(2, 'through') - 0.1, 900, 1300, 0.09)
# her line
blip(T(3, 'belgium') - 0.1, 600, 1000, 0.08); ding(T(3, 'belgium'), 0.08, 1568)
# the tape, the half, the baby clothes
squeak(13.4, 0.05); thunk(T(4, 'half') - 0.05, 0.2); ding(T(4, 'baby') - 0.05, 0.08, 1760); blip(T(4, 'dutch') - 0.15, 700, 1100, 0.08)
# Dutch law, the closed sign, solidarity
paperflick(T(5, 'dutch') - 0.12); ding(T(5, 'open') - 0.05, 0.1, 1318.5); thunk(T(5, 'closed') - 0.05, 0.3); squeak(T(5, 'closed') + 0.05, 0.04)
blip(T(5, 'anyway') - 0.1, 500, 400, 0.08); ding(T(5, 'solidarity'), 0.08, 1174.7)
# the mayor's letter, one customer
paperflick(T(6, 'mayor') - 0.15); blip(T(6, 'belgian') - 0.05, 600, 900, 0.08); shopbell(T(6, 'one') - 0.05, 0.1)
for i in range(3): step(T(6, 'one') + i * 0.3, 0.07)
blip(T(6, 'per') - 0.05, 800, 1200, 0.08)
# back to 1995: the calendar spins
whoosh(27.7, 0.5, 300, 7000, 0.14, 4)
ct = 27.8; n = 0
while ct < 28.3: add(np.sin(2 * np.pi * 1800 * tt(0.012)) * np.hanning(int(SR * 0.012)), ct, 0.04); ct += 0.03 + n * 0.002; n += 1
thunk(28.32, 0.2); blip(T(7, 'own') - 0.1, 500, 400, 0.08)
# the survey: a beep, the line slides, the flag flips
for i in range(3): add(np.sin(2 * np.pi * 1760 * tt(0.08)) * np.hanning(int(SR * 0.08)), 32.6 + i * 0.25, 0.05)
s0 = T(8, 'found') - 0.1; d = T(8, 'front') + 0.2 - s0; add(sweep(300, 700, d, shape=0.8), s0, 0.06); thunk(T(8, 'front') + 0.2, 0.2)
blip(T(8, 'netherlands') - 0.05, 700, 500, 0.1, 0.1); blip(T(8, 'house') - 0.1, 600, 900, 0.08)
# 84, moving to, without moving
pop_(T(9, 'eighty-four') - 0.1, 660, 0.08); paperflick(T(9, 'emigrate') - 0.1); blip(T(9, 'moving') - 0.05, 900, 600, 0.08)
# the swap
s0 = T(10, 'front') - 0.1; d = T(10, 'places') + 0.2 - s0; whoosh(s0, d, 300, 5000, 0.1, 7); thunk(T(10, 'places') + 0.2, 0.28); ding(T(10, 'swapped'), 0.1, 1318.5)
ding(T(10, 'belgium') - 0.1, 0.12, 1568); ding(T(10, 'belgium') + 0.12, 0.09, 2093)
# the map: one pop per piece, then the 1198 seal
t0, t1 = T(11, 'is') - 0.3, T(11, 'twenty-two') + 0.5
for i in range(22): pop_(t0 + (i + 0.5) / 22 * (t1 - t0), 660 + 20 * (i % 6), 0.05)
ding(t1, 0.1, 1318.5); thunk(T(11, 'land') - 0.05, 0.32); blip(T(11, 'patchwork') - 0.1, 600, 900, 0.07)
# the row: the doors decide
blip(T(12, 'cuts') - 0.05, 700, 1000, 0.08)
for i in range(3): pop_(T(12, 'front') + i * 0.15, 880 + 110 * i, 0.06)
ding(T(12, 'decides') - 0.1, 0.1, 1174.7)
# the door moves across the line, the postcard
m0 = T(13, 'change') - 0.2; d = T(13, 'moving') + 0.25 - m0; whoosh(m0, d, 300, 5000, 0.08, 9)
for i in range(4): step(m0 + 0.1 + i * 0.28, 0.07)
thunk(T(13, 'moving') + 0.25, 0.22)
pc = T(13, 'front') - 0.15; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 6); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1174.7); ding(pc + 0.68, 0.09, 1760)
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
