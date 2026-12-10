"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). What Happens If 2 (what happens if you sleep with the light on). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; LAST = TM['last']; NS = int(SR * DUR); buf = np.zeros((NS + SR * 2, 2))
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
def pad(notes, d, a=0.8, r=1.2):
    t = tt(d); s = sum(np.sin(2 * np.pi * mtof(n) * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.35 * np.sin(2 * np.pi * mtof(n) * 2.003 * t) for n in notes) / len(notes)
    return s * env(d, a, r)
def thunk(t, g=0.3): add(sweep(150, 50, 0.2, 12), t, g); add(bnoise(0.05, 200, 2000, int(t * 100)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.12, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def tick(t, g=0.05, f=2200): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def chime(t, g=0.08): [add(np.sin(2 * np.pi * mtof(n) * tt(1.2)) * np.exp(-tt(1.2) * 4), t + i * 0.08, g) for i, n in enumerate((84, 88, 91))]
def stampfx(t, g=0.45): thunk(t, g); add(bnoise(0.12, 300, 3000, int(t * 77)) * np.exp(-tt(0.12) * 30), t, g * 0.4)
def boing(t, g=0.07, f0=250, f1=700): add(sweep(f0, f1, 0.35, 6), t, g)
def blip(t, g=0.03, f0=500, f1=1300): add(sweep(f0, f1, 0.06, 20), t, g)
def ding(t, g=0.08, n=88): add((np.sin(2 * np.pi * mtof(n) * tt(1.0)) + 0.4 * np.sin(2 * np.pi * mtof(n) * 2.76 * tt(1.0))) * np.exp(-tt(1.0) * 5), t, g)
def paper(t, g=0.2, seed=5): add(bnoise(0.09, 600, 9000, seed) * np.exp(-tt(0.09) * 35), t, g); thunk(t + 0.01, g * 0.5)
def sparkle(t, g=0.05): [add(np.sin(2 * np.pi * mtof(n) * tt(0.6)) * np.exp(-tt(0.6) * 6), t + i * 0.04, g * (0.8 ** i)) for i, n in enumerate((96, 100, 103, 108))]
def cut(t, g=0.09, seed=1): whoosh(t - 0.1, 0.3, 300, 6000, g, seed)
def hum(t, d, g=0.05, f=95, seed=4, a=0.25, r=0.3, rise=0.0):                    # tire hum: low band noise with a tread beat and a soft tone
    x = tt(d); e = env(d, a, r) * (1 - rise + rise * (x / d)); m = 0.75 + 0.25 * np.sin(2 * np.pi * 31 * x)
    add((bnoise(d, 70, 520, seed) * m + 0.35 * np.sin(2 * np.pi * f * x + 0.4 * np.sin(2 * np.pi * 5 * x))) * e, t, g)
import math
def breath(t, g=0.05, seed=9): d = 0.7; x = tt(d); add(bnoise(d, 300, 2500, seed) * np.sin(np.pi * x / d) ** 2, t, g)

# the cuts, as in film.js
C = dict(s02=T(2, 'hugo') - 0.04, s03=T(3, 'his') - 0.08, s03b=T(3, 'but') - 0.1, s04=T(4, 'his') - 0.08, s05=T(5, 'his') - 0.08, s06=T(6, 'he') - 0.1,
         s07=T(7, 'by') - 0.1, s08=T(8, 'in') - 0.1, s08b=T(8, 'raised') - 0.18, s09=T(9, 'in') - 0.12, s10=T(10, 'you') - 0.12)
END = LAST + 0.1
def thump(t, g=0.2): add(sweep(95, 45, 0.14, 18), t, g); add(sweep(80, 40, 0.12, 20), t + 0.16, g * 0.7)       # a heartbeat, lub-dub
def bulbhum(t, d, g=0.03):                                                                                     # the bare bulb: a thin electric hum
    x = tt(d); add((np.sin(2 * np.pi * 100 * x) + 0.4 * np.sin(2 * np.pi * 200 * x) + 0.15 * bnoise(d, 2000, 6000, int(t * 10))) * env(d, 0.2, 0.3), t, g)
# ------------------------------------------------ music: a soft night tune in A minor, slow plucks and a pad, bpm 84; it brightens for the morning
bpm = 84; beat = 60 / bpm; bar = 4 * beat
prog = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]           # Am F C G
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = prog[b % 4]
    if t0 < END: add(pad(list(ch), min(bar + 0.6, END - t0 + 0.4), 0.6, 0.9), t0, 0.04)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        if e % 4 == 0: x = np.sin(2 * np.pi * mtof(ch[0] - 12) * tt(0.3)) * env(0.3, 0.005, 0.2); add(x, te, 0.045)
        add(pluck(mtof(ch[[0, 2, 1, 2, 0, 2, 1, 2][e]] + 12), 0.45, 6.0), te, 0.026, pan=0.25 if e % 2 else -0.25)
# ------------------------------------------------ frame 0: the bulb hums over the sleeper, a slow breath (the replay opens on it)
bulbhum(0.0, C['s03'], 0.03); breath(0.2, 0.05, 31); breath(2.0, 0.04, 32); tick(0.02, 0.05, 1800)
cut(C['s02'], 0.05, 33); breath(C['s02'] + 0.9, 0.04, 34)
# line 3: the eye close, then the rays come in (a bright shimmer) and the red inside of the lid (a low warm tone)
cut(C['s03'], 0.05, 35); add(sweep(600, 900, 1.0, 2), C['s03'] + 0.1, 0.025)
cut(C['s03b'], 0.05, 36); sparkle(C['s03b'] + 0.1, 0.05); add(pad([45, 52], 1.8, 0.3, 0.6), T(3, 'through') - 0.1, 0.05); ding(T(3, 'eyelids') - 0.03, 0.05, 81)
# line 4: two sleepers, two hearts; the lit one beats faster
cut(C['s04'], 0.06, 37)
tt0 = C['s04'] + 0.25
k = tt0
while k < C['s05'] - 0.1: thump(k, 0.16); k += 0.62
k = tt0 + 0.3
while k < C['s05'] - 0.1: thump(k, 0.06); k += 0.95
# line 5: the sleep bars slide (light grows, deep and REM shrink)
cut(C['s05'], 0.05, 38); add(sweep(500, 760, 1.2, 2), T(5, 'light') - 0.05, 0.03); add(sweep(420, 260, 1.0, 2), T(5, 'deep') - 0.05, 0.03); blip(T(5, 'rem') - 0.03, 0.03, 700, 400)
# line 6: back home, he smiles in his sleep (a soft boing), the bulb still hums
cut(C['s06'], 0.05, 39); bulbhum(C['s06'], C['s07'] - C['s06'], 0.03); boing(T(6, 'notices') + 0.1, 0.03, 300, 420)
# line 7: morning: birds (short chirps), a yawn swell, the gauge needle drops (a falling tone)
cut(C['s07'], 0.07, 40)
for i in range(5): add(sweep(2600 + 300 * (i % 2), 3600, 0.09, 12), C['s07'] + 0.15 + i * 0.23, 0.02)
add(sweep(220, 160, 0.9, 1.5), C['s07'] + 0.1, 0.03); add(sweep(700, 300, 0.8, 2), T(7, 'responds') - 0.05, 0.04); tick(T(7, 'insulin') + 0.1, 0.05, 1300)
# line 8: the lab result: one night (a tick), the red bar rises (a rising tone), about fifteen percent (a ding)
cut(C['s08'], 0.07, 41); tick(T(8, 'one') - 0.03, 0.06, 2000); cut(C['s08b'], 0.05, 44); add(sweep(220, 640, T(8, 'fifteen') + 0.2 - (T(8, 'raised') - 0.1), 0, 1.0), T(8, 'raised') - 0.1, 0.04); ding(T(8, 'fifteen') - 0.02, 0.07, 84)
# line 9: in the dim room it fell (a small falling tone)
cut(C['s09'], 0.05, 42); add(sweep(520, 330, 0.5, 3), T(9, 'it') - 0.05, 0.04)
# line 10 (the loop): frame 0's view, the bulb hum and a heartbeat under the last words
cut(C['s10'], 0.05, 43); bulbhum(C['s10'], LAST - C['s10'] + 0.1, 0.03)
k = T(10, 'your') - 0.1
while k < LAST: thump(k, 0.1); k += 0.62
# the end: the stamp, then the promise of tomorrow
stampfx(LAST + 0.32, 0.6); chime(LAST + 0.34, 0.06)
for i, nn in enumerate((76, 81, 84, 88)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 1.62 + i * 0.09, 0.06)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.68 * np.clip(sm * 3, 0, 1)      # the bed ducks about 10 dB under the voice
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max()
thr, ceil = 0.40, 0.50; a = np.abs(mix); over = a > thr                     # soft peak limiter: a few voice plosives stood 4 dB over the rest and pushed loudnorm out of its linear mode
mix[over] = np.sign(mix[over]) * (thr + (ceil - thr) * np.tanh((a[over] - thr) / (ceil - thr))); sf.write('mix.wav', mix, SR)
print('limited samples', round(100 * over.mean(), 3), '%')
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
