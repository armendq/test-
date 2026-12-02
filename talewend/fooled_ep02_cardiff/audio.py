"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). FOOLED 2, the Cardiff Giant. All sound is synthesized here."""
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
def harp(f, d=0.7, dec=5.0):                       # harpsichord-like pluck: bright, many partials, fast decay
    t = tt(d); s = sum((0.9 ** k) * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * dec * (1 + 0.35 * k)) for k in range(1, 9))
    return s * np.minimum(1, t / 0.002) / 3
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def organ(notes, d, a=0.4, r=0.6): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.5 * np.sin(2 * np.pi * mtof(n + 12) * t) + 0.25 * np.sin(2 * np.pi * mtof(n + 19) * t) for n in notes) * env(d, a, r) / (2 * len(notes))
# ------------------------------------------------ music: a sly music-hall walk in G, turning to G minor at "But look at the proof"
beat = 60 / 112; bar = 4 * beat
G, Em, C, D7, Gm, Cm, Eb, D = (55, 59, 62), (52, 55, 59), (48, 52, 55), (50, 54, 57), (55, 58, 62), (48, 51, 55), (51, 55, 58), (50, 54, 57)
majp, minp = [G, Em, C, D7], [Gm, Eb, Cm, D]
proof = T(10, 'but') - 0.1
nb = int(DUR / bar) + 2
for b in range(nb):
    t0 = b * bar
    for e in range(8):
        te = t0 + e * beat / 2
        if te > 58.9: break
        ch = (majp if te < proof else minp)[b % 4]
        if 3.0 < te < 3.25: continue
        if e % 2 == 0: add(harp(mtof(ch[0] - 12 + (7 if e % 4 == 2 else 0)), 0.5, 5.0), te, 0.11)                 # oom
        else: add(harp(mtof(ch[1] + 12), 0.35, 7.0) + harp(mtof(ch[2] + 12), 0.35, 7.0), te, 0.045, pan=0.25)     # pah
        if te > proof and e == 0: add(organ([n - 12 for n in ch], bar + 0.2, 0.3, 0.6), te, 0.05)
        if te < proof and e in (3, 7) and b % 2 == 0: add(harp(mtof(ch[2] + 24), 0.3, 8.0), te + beat / 4, 0.03, pan=-0.3)
# ------------------------------------------------ effects
def knock(t, g=0.3, f=180): add(sweep(f * 1.6, f, 0.09, 30), t, g); add(bnoise(0.05, 400, 3500, int(t * 97)) * np.exp(-tt(0.05) * 70), t, g * 0.6)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def paper(t, d=0.3, g=0.1, seed=1): x = bnoise(d, 1500, 9000, seed) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 11 * tt(d)))) * env(d, 0.02, 0.1); add(x, t, g)
def fwip(t, g=0.1, seed=3): add(bnoise(0.18, 1200, 7000, seed) * (tt(0.18) / 0.18) ** 0.5 * np.exp(-tt(0.18) * 8), t, g); add(sweep(500, 1400, 0.12) * 0.3, t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.16, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def flapsnd(t, n=6, g=0.07, seed=5): [add(bnoise(0.07, 200, 1500, seed + i) * np.hanning(int(SR * 0.07)), t + i * 0.11, g) for i in range(n)]
def tick(t, g=0.05): add(np.sin(2 * np.pi * 2200 * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def ding(t, g=0.1, base=1318.5): add(sum(harp(base * k, 1.2, 3.6) for k in (1, 1.5)), t, g)
def crackle(t, d, g=0.05):
    r = np.random.default_rng(int(t * 10)); x = np.zeros(int(SR * d))
    for i in r.integers(0, len(x) - 400, int(d * 60)): x[i:i + 300] += r.standard_normal(300) * np.exp(-np.arange(300) / 40)
    add(x * env(d, 0.2, 0.3), t, g)
# frame 0: a farm in daylight, a shovel scraping, then the clank on stone
add(bnoise(3.2, 150, 900, 2) * env(3.2, 0.4, 0.8), 0.0, 0.035)
for k in range(3): add(bnoise(0.25, 300, 3000, 80 + k) * env(0.25, 0.02, 0.15), 0.15 + k * 0.42, 0.07)
ts = T(1, 'strike'); knock(ts, 0.35, 420); ding(ts + 0.01, 0.08, 2093); add(bnoise(0.4, 200, 2500, 90) * np.exp(-tt(0.4) * 9), ts + 0.03, 0.12)
whoosh(3.0, 0.35, 300, 6000, 0.12, 2); paper(3.22, 0.45, 0.1, 5)
add(sweep(600, 300, 0.5) * 0.4, T(2, 'ten-foot') - 0.2, 0.05); tick(T(2, 'ten-foot') + 0.3, 0.05)
paper(9.25, 0.35, 0.08, 6); fwip(T(3, 'declare') - 0.05, 0.1, 7)
fwip(12.1, 0.14, 8); add(bnoise(4.8, 200, 1500, 9) * env(4.8, 0.5, 0.8), 12.2, 0.03)
for k in range(14): tick(T(4, 'twenty-three') - 0.1 + k * 0.07, 0.04)
for k in range(3): ding(T(4, 'three') + k * 0.32, 0.06, 1046.5)
paper(17.2, 0.35, 0.09, 10)
for i in range(6): thunk(17.5 + i * 0.12 + 0.3, 0.07)
ding(T(5, 'thirty'), 0.07, 1760); fwip(T(5, 'three') - 0.1, 0.08, 11)
knock(21.0, 0.08, 220); fwip(T(6, 'fifty') - 0.05, 0.1, 12)
thunk(T(6, 'refused') - 0.05, 0.42); add(bnoise(0.3, 100, 1200, 13) * np.exp(-tt(0.3) * 10), T(6, 'refused') - 0.04, 0.18)
whoosh(25.0, 0.35, 300, 5000, 0.11, 14); fwip(25.25, 0.12, 15)
add(bnoise(0.9, 400, 4000, 16) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * tt(0.9)) ** 2) * env(0.9, 0.05, 0.3), T(7, 'plaster') - 0.05, 0.06)
fwip(T(7, 'new'), 0.08, 17)
paper(28.9, 0.4, 0.09, 18); fwip(29.0, 0.1, 19)
gv = T(9, 'whole') - 0.25; knock(gv + 0.15, 0.3, 160); knock(gv + 0.45, 0.22, 160)
thunk(T(9, 'fraud') + 0.15, 0.42); add(bnoise(0.3, 100, 1200, 20) * np.exp(-tt(0.3) * 10), T(9, 'fraud') + 0.16, 0.18)
whoosh(34.2, 0.4, 300, 4000, 0.12, 21); tick(35.1, 0.05)
add(bnoise(0.8, 3000, 9000, 22) * env(0.8, 0.05, 0.3), T(11, 'fresh') - 0.1, 0.05); fwip(T(11, 'yale') - 0.1, 0.1, 23); ding(T(11, 'humbug'), 0.07, 1568)
paper(40.8, 0.45, 0.1, 24); fwip(T(12, 'maker') - 0.2, 0.12, 25)
fwip(44.9, 0.12, 26); add(bnoise(1.1, 80, 600, 27) * env(1.1, 0.1, 0.3), T(13, 'gypsum') - 0.6, 0.08)
for k in range(6): knock(T(13, 'carved') + 0.05 + k * 0.34, 0.12, 600 + 40 * (k % 2))
add(bnoise(1.5, 300, 2500, 28) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * tt(1.5))) * env(1.5, 0.1, 0.3), 48.95, 0.07)
crackle(49.2, 1.7, 0.05); add(bnoise(1.2, 4000, 10000, 29) * env(1.2, 0.05, 0.4), 49.3, 0.04)
for k in range(3): add(bnoise(0.3, 1500, 7000, 30 + k) * env(0.3, 0.05, 0.15), 50.85 + k * 0.4, 0.06)
add(bnoise(3.6, 2500, 6000, 31) * (0.5 + 0.5 * (np.sin(2 * np.pi * 18 * tt(3.6)) > 0.7)) * env(3.6, 0.4, 0.6), 52.35, 0.025)
add(sweep(180, 140, 1.6) * 0.5, 52.8, 0.05); thunk(54.5, 0.3)
whoosh(55.8, 0.35, 300, 5000, 0.1, 32); thunk(T(16, 'fake') - 0.05, 0.3)
for k in range(5): ding(T(16, 'fifty') + k * 0.09, 0.05, 2637 + 200 * k)
thunk(59.05, 0.55); add(bnoise(0.35, 100, 1200, 71) * np.exp(-tt(0.35) * 10), 59.05, 0.25); tick(59.95, 0.07); ding(60.0, 0.12, 1568)
whoosh(59.9, 0.4, 300, 6000, 0.12, 72)
for i, n in enumerate((55, 62, 67, 71, 74)): add(harp(mtof(n), 1.6, 2.4), 59.2 + i * 0.1, 0.09)
add(organ([43, 50, 55, 59], 2.6, 0.2, 1.2), 59.3, 0.1)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
