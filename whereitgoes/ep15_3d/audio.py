"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Where It Goes 15. All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR * 2, 2))
Wd = TM['w']; T = lambda l, w: Wd[f'{l}:{w}']
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; buf[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
tt = lambda d: np.arange(int(SR * d)) / SR
def bnoise(d, lo, hi, seed):
    n = int(SR * d); r = np.random.default_rng(seed).standard_normal(n); F = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(F, n); return x / (np.max(np.abs(x)) + 1e-9)
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
def pluck(f, d=0.5, dec=6.0, k=6):
    t = tt(d); s = sum((0.7 ** i) * np.sin(2 * np.pi * f * i * t + i) * np.exp(-t * dec * (1 + 0.3 * i)) for i in range(1, k + 1)); return s * np.minimum(1, t / 0.003) / 2
def saw(f, d, n=12): t = tt(d); return sum(((-1) ** (i + 1)) / i * np.sin(2 * np.pi * f * i * t) for i in range(1, n + 1)) * 0.6
def pad(notes, d, a=0.8, r=1.2):
    t = tt(d); s = sum(np.sin(2 * np.pi * mtof(n) * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.35 * np.sin(2 * np.pi * mtof(n) * 2.003 * t) for n in notes) / len(notes)
    return s * env(d, a, r)
# ------------------------------------------------ music: a light daylight pluck in C major; at the mechanism it lifts to F and G
bpm = 100; beat = 60 / bpm; bar = 4 * beat
turn = T(9, 'this') - 0.1
prog1 = [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)]          # C Am F G
prog2 = [(41, 45, 48), (43, 47, 50), (48, 52, 55), (45, 48, 52)]          # F G C Am
END = 61.45
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = (prog1 if t0 < turn else prog2)[b % 4]
    if t0 < END: add(pad(list(ch), min(bar + 0.6, END - t0 + 0.4), 0.5, 0.8), t0, 0.05)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        if e % 2 == 0: x = np.sin(2 * np.pi * mtof(ch[0] - 12) * tt(0.25)) * env(0.25, 0.005, 0.15); add(x, te, 0.09)
        add(pluck(mtof(ch[[0, 1, 2, 1, 2, 0, 1, 2][e]] + 12), 0.35, 8.0), te, 0.045 if te < turn else 0.06, pan=0.25 if e % 2 else -0.25)
        if te >= turn and e % 4 == 2: add(bnoise(0.03, 6000, 12000, b * 8 + e) * np.exp(-tt(0.03) * 120), te, 0.025)
# ------------------------------------------------ effects
def thunk(t, g=0.3): add(sweep(150, 50, 0.2, 12), t, g); add(bnoise(0.05, 200, 2000, int(t * 100)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.12, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def tick(t, g=0.05, f=2200): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def chime(t, g=0.08): [add(np.sin(2 * np.pi * mtof(n) * tt(1.2)) * np.exp(-tt(1.2) * 4), t + i * 0.08, g) for i, n in enumerate((84, 88, 91))]
def rustle(t, d, g=0.05, seed=3): add(bnoise(d, 1500, 9000, seed) * env(d, 0.04, 0.12) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt(d))), t, g)
def crackle(t, d, g=0.05, seed=5):
    x = np.zeros(int(SR * d)); r = np.random.default_rng(seed)
    for k in range(int(d * 26)): i = int(r.integers(0, len(x) - 200)); x[i:i + 160] += r.standard_normal(160) * np.exp(-np.arange(160) / 25) * r.random()
    add(sosfilt(butter(2, [1200, 8000], 'bandpass', fs=SR, output='sos'), x), t, g)
def stampfx(t, g=0.45): thunk(t, g); add(bnoise(0.12, 300, 3000, int(t * 77)) * np.exp(-tt(0.12) * 30), t, g * 0.4)
# line 1: street, embers
crackle(0.0, 3.3, 0.05, 1); add(bnoise(3.2, 80, 600, 2) * env(3.2, 0.3, 0.8), 0.0, 0.03); tick(0.05, 0.05, 1800)
whoosh(3.0, 0.3, 300, 6000, 0.1, 2); crackle(3.25, 5.4, 0.04, 2); add(sweep(500, 140, 0.8, 2) * 0.6, T(2, 'worthless'), 0.07)
rustle(T(2, 'sweep'), 0.6, 0.05, 4)
# line 3: the broom, the cotton, the box
whoosh(8.6, 0.3, 300, 6000, 0.1, 3); rustle(8.8, 0.7, 0.05, 5); stampfx(T(3, 'fell') - 0.12, 0.22)
tick(T(3, 'dont'), 0.05); add(bnoise(0.5, 200, 2500, 6) * env(0.5, 0.05, 0.3), T(3, 'pack'), 0.06); rustle(T(3, 'box') - 0.05, 0.9, 0.06, 7)
rustle(T(3, 'found') + 0.25, 0.3, 0.06, 8); thunk(15.68, 0.3)
# line 4: the van
whoosh(15.6, 0.35, 300, 6000, 0.1, 9); add(bnoise(2.8, 60, 400, 10) * env(2.8, 0.2, 0.5), 15.75, 0.07); tick(T(4, 'washington'), 0.05, 1600)
# lines 5 and 6: the bench, the evidence stamp
whoosh(18.35, 0.3, 300, 5000, 0.1, 11); thunk(18.6, 0.15); tick(T(5, 'survived') - 0.1, 0.05, 2600)
whoosh(22.1, 0.3, 300, 5000, 0.1, 12); add(bnoise(0.7, 150, 1500, 13) * env(0.7, 0.05, 0.3), 22.2, 0.08)
tick(T(6, 'deliberate'), 0.05, 1500); stampfx(T(6, 'evidence') - 0.02, 0.5)
# line 7: the wait, pages flip
whoosh(26.85, 0.35, 300, 6000, 0.1, 14)
for i in range(14): rustle(27.6 + i * 0.23, 0.12, 0.035, 20 + i)
add(sweep(300, 900, 1.5) * 0.3, T(7, 'six'), 0.04)
# line 8: the deposit
whoosh(31.0, 0.3, 300, 6000, 0.1, 15); chime(T(8, 'full') - 0.05, 0.08); add(bnoise(0.6, 2000, 9000, 16) * env(0.6, 0.01, 0.5), T(8, 'full'), 0.03)
# line 9: the route back into the building
whoosh(33.8, 0.6, 300, 7000, 0.12, 17); [tick(34.2 + i * 0.12, 0.025, 2400) for i in range(22)]; thunk(T(9, 'room') - 0.05, 0.3)
# line 10: the rebuild
whoosh(39.45, 0.35, 300, 6000, 0.1, 18); [rustle(39.6 + i * 0.09, 0.08, 0.03, 40 + i) for i in range(20)]
stampfx(T(10, 'money'), 0.25); add(sweep(400, 1400, 0.5) * 0.4, T(10, 'security') - 0.05, 0.05)
# line 11: the rules
whoosh(44.1, 0.3, 300, 5000, 0.1, 19); stampfx(T(11, 'full') - 0.02, 0.4); stampfx(T(11, 'nothing') - 0.02, 0.4)
crackle(T(11, 'fire') - 0.1, 1.0, 0.06, 21); stampfx(T(11, 'rest'), 0.45); chime(T(11, 'rest') + 0.05, 0.05)
# line 12: the counters
whoosh(51.15, 0.35, 300, 6000, 0.1, 22); [tick(T(12, '22000') + i * 0.06, 0.03, 2600) for i in range(16)]; [tick(T(12, '35') + i * 0.06, 0.03, 2000) for i in range(8)]
# line 13: the last line and the end stamp
whoosh(56.75, 0.3, 300, 5000, 0.1, 23); stampfx(T(13, 'nothing') - 0.02, 0.4); stampfx(T(13, 'full') - 0.02, 0.45)
[tick(61.45 + i * 0.019, 0.02, 2400 + 20 * i) for i in range(50)]; stampfx(62.02, 0.6); chime(62.05, 0.06); tick(62.4, 0.06)
for i, nn in enumerate((72, 76, 79, 84)): add(pluck(mtof(nn), 1.6, 2.4), 62.05 + i * 0.09, 0.07)
add(pad([48, 52, 55, 60], 1.8, 0.1, 1.0), 62.0, 0.1)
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
