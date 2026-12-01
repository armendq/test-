"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Fault Frame 1. All sound is synthesized here."""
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
# ------------------------------------------------ music: a cold pulse in D minor; at "The error lived" it turns into an investigation arpeggio
bpm = 104; beat = 60 / bpm; bar = 4 * beat
turn = T(8, 'the') - 0.1
prog1 = [(50, 53, 57), (46, 50, 53), (48, 52, 55), (45, 49, 52)]          # Dm Bb C A
prog2 = [(50, 53, 57), (53, 57, 60), (46, 50, 53), (45, 49, 52)]          # Dm F Bb A
END = 60.85
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = (prog1 if t0 < turn else prog2)[b % 4]
    if t0 < END: add(pad([n - 12 for n in ch], min(bar + 0.6, END - t0 + 0.4), 0.6, 0.8), t0, 0.07)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        bass = mtof(ch[0] - 24); x = saw(bass, 0.22) * env(0.22, 0.005, 0.12); x = sosfilt(butter(2, 500, 'lp', fs=SR, output='sos'), x)
        add(x, te, 0.10 if e % 2 == 0 else 0.06)
        if te >= turn: add(pluck(mtof(ch[[0, 1, 2, 1][e % 4]] + 12), 0.4, 7.0), te, 0.05, pan=0.3 if e % 2 else -0.3)
        elif e % 4 == 2: add(bnoise(0.03, 5000, 12000, b * 8 + e) * np.exp(-tt(0.03) * 120), te, 0.03)
# ------------------------------------------------ effects
def thunk(t, g=0.3): add(sweep(150, 50, 0.2, 12), t, g); add(bnoise(0.05, 200, 2000, int(t * 100)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.14, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def tick(t, g=0.05, f=2200): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def beep(t, f=1200, d=0.09, g=0.06): add(np.sin(2 * np.pi * f * tt(d)) * env(d, 0.005, 0.02), t, g)
def ping(t, g=0.08): add(np.sin(2 * np.pi * 1760 * tt(1.6)) * np.exp(-tt(1.6) * 3.2), t, g); add(np.sin(2 * np.pi * 2640 * tt(1.0)) * np.exp(-tt(1.0) * 5), t, g * 0.3)
def puffs(t, g=0.07, seed=0): add(bnoise(0.16, 600, 6000, seed) * np.exp(-tt(0.16) * 22), t, g)
def printer(t, d, g=0.05):
    x = np.zeros(int(SR * d)); r = np.random.default_rng(int(t * 10))
    for k in range(int(d * 38)): i = int(k / 38 * SR) + int(r.integers(0, 300)); x[i:i + 260] += r.standard_normal(min(260, len(x) - i)) * np.exp(-np.arange(min(260, len(x) - i)) / 30)
    add(sosfilt(butter(2, [800, 6000], 'bandpass', fs=SR, output='sos'), x), t, g)
def rumble(t, d, g=0.12, seed=9): x = bnoise(d, 30, 260, seed) * env(d, 0.15, 0.6); add(x, t, g); add(bnoise(d, 400, 2400, seed + 1) * env(d, 0.1, 0.5) * 0.3, t, g)
# frame 0: deep space, a ping, the orbiter hum
add(bnoise(4.8, 40, 300, 2) * env(4.8, 0.4, 1.0), 0.0, 0.05); ping(0.05, 0.07); tick(T(1, 'earths'), 0.04, 1600); beep(T(1, 'safe'), 1500, 0.08, 0.04)
whoosh(4.6, 0.35, 300, 6000, 0.1, 2); tick(T(2, '226'), 0.06); [tick(T(2, '226') - 0.3 + i * 0.05, 0.02, 3000) for i in range(6)]
add(sweep(220, 110, 0.9, 2) * 0.8, T(3, '80'), 0.08); thunk(T(3, '80') + 0.02, 0.15)
whoosh(13.35, 0.3, 300, 5000, 0.1, 3); [beep(13.7 + i * 0.29, 900 + 40 * i, 0.05, 0.035) for i in range(9)]
thunk(T(4, 'resolved') - 0.05, 0.42)
whoosh(17.35, 0.3, 300, 5000, 0.1, 4); thunk(T(5, 'never') - 0.02, 0.45)
whoosh(20.7, 0.35, 300, 6000, 0.1, 5); [tick(T(6, '110') - 0.2 + i * 0.05, 0.03, 2600) for i in range(8)]; beep(T(6, 'above'), 1320, 0.1, 0.04)
whoosh(24.7, 0.35, 300, 6000, 0.1, 6); rumble(T(7, 'fires') - 0.1, 3.2, 0.13)
s0 = T(7, 'never') - 0.1
for i in range(5): beep(25.3 + i * 0.6, 1100, 0.07, 0.04 * (1 if 25.3 + i * 0.6 < s0 else 0))
add(bnoise(0.9, 2000, 9000, 31) * env(0.9, 0.02, 0.6), T(7, 'back'), 0.05)
whoosh(29.4, 0.35, 300, 5000, 0.1, 7); printer(29.8, 2.6, 0.045)
whoosh(32.6, 0.3, 300, 5000, 0.1, 8); f0 = T(9, 'fired') - 0.1
n = 0
while f0 + n * 0.55 < 35.9: puffs(f0 + n * 0.55, 0.08, 40 + n); n += 1
printer(T(9, 'logged') - 0.1, 0.9, 0.05)
whoosh(35.8, 0.3, 300, 5000, 0.1, 9); printer(36.2, 3.5, 0.03); tick(T(10, 'newton-seconds'), 0.05); tick(T(10, 'pound-force'), 0.05, 1800)
e0 = T(10, 'seconds') + 0.1; thunk(e0, 0.5); add(sweep(900, 300, 0.5) * 0.6, e0, 0.05)
whoosh(40.8, 0.3, 300, 5000, 0.1, 10)
a0, a1 = T(11, 'one') - 0.1, T(11, '445') + 0.6
add(sweep(200, 700, a1 - a0) * 0.6, a0, 0.05); [tick(a0 + (a1 - a0) * (1 - (1 - (i + 1) / 4.45) ** (1 / 3)), 0.05, 2400) for i in range(4)]
tick(T(11, 'counted'), 0.06, 1400); thunk(T(11, 'quarter') - 0.1, 0.3)
whoosh(46.6, 0.3, 300, 5000, 0.1, 11)
tp, t14 = T(12, 'pushes'), T(12, '14') + 0.4
prev = 0; t = 46.75
while t < 52.3:
    f = 1.1 - 0.75 * min(1, max(0, (t - tp) / (t14 - tp))); ph = (t % f) / f
    if ph < prev: puffs(t, 0.07, int(t * 100))
    prev = ph; t += 1 / 120
thunk(T(12, '10') - 0.05, 0.22); thunk(T(12, '14') - 0.05, 0.22)
whoosh(52.2, 0.35, 300, 6000, 0.1, 12); add(sweep(500, 160, 2.2) * 0.5, T(13, 'real'), 0.05)
whoosh(54.9, 0.3, 300, 5000, 0.1, 13); [tick(T(14, 'about') - 0.1 + i * 0.05, 0.03, 2800) for i in range(10)]; thunk(T(14, '57'), 0.4); add(sweep(180, 60, 1.2, 1.5), T(14, '57'), 0.1)
whoosh(58.2, 0.3, 300, 5000, 0.1, 14); add(sweep(400, 900, 0.6) * 0.4, 58.5, 0.04)
# end card
thunk(60.9, 0.6); add(bnoise(0.4, 100, 1500, 71) * np.exp(-tt(0.4) * 9), 60.9, 0.25); tick(61.7, 0.07); beep(61.72, 1760, 0.12, 0.06)
whoosh(61.75, 0.4, 300, 6000, 0.1, 72)
for i, nn in enumerate((62, 65, 69, 74, 77)): add(pluck(mtof(nn), 1.6, 2.4), 60.95 + i * 0.09, 0.07)
add(pad([38, 45, 50, 53], 2.7, 0.1, 1.4), 60.9, 0.12)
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
