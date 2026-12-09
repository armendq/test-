"""audio.py (the house where the empty hall had footsteps, winter 1912 to 1913) -> bed.wav (drone and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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
def blip(t, f0=600, f1=1000, g=0.12, d=0.07, pan=0): add(sweep(f0, f1, d), t, g, pan)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed) * np.hanning(int(SR * d)); add(x, t, g)
def wind(t0, t1, g=0.05, seed=17): d = t1 - t0; add(bnoise(d, 250, 1100, seed) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.31 * tt(d) + 1) ** 2) * env(d, 0.4, 0.7), t0, g)
def rumble(t0, t1, g=0.08, seed=3): d = t1 - t0; add(bnoise(d, 28, 140, seed) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * tt(d))) * env(d, 0.4, 0.6), t0, g)
def roar(t0, t1, g=0.05, seed=9): d = t1 - t0; add(bnoise(d, 90, 900, seed) * (0.75 + 0.25 * np.sin(2 * np.pi * 3.1 * tt(d))) * env(d, 0.4, 0.6), t0, g)
def hiss(t0, t1, g=0.012, seed=41): d = t1 - t0; add(bnoise(d, 3000, 9000, seed) * env(d, 0.3, 0.5), t0, g)
def heavy(t, g=0.32, seed=0): add(sweep(95, 42, 0.32, 9), t, g); add(bnoise(0.08, 80, 600, int(t * 71) + seed) * np.exp(-tt(0.08) * 40), t, g * 0.5); add(sweep(420, 380, 0.25, 10) * 0.3, t + 0.05, g * 0.15)
def step(t, g=0.06): add(sweep(140, 70, 0.08, 24), t, g); add(bnoise(0.03, 300, 1800, int(t * 97)) * np.exp(-tt(0.03) * 90), t, g * 0.5)
def heart(t, g=0.18): add(sweep(70, 40, 0.14, 18), t, g); add(sweep(62, 38, 0.12, 20), t + 0.24, g * 0.7)
def tap(t, g=0.16): add(bnoise(0.02, 600, 4000, 77) * np.exp(-tt(0.02) * 160), t, g); add(sweep(220, 160, 0.06, 40), t, g * 0.6)
def creak(t, d=0.6, g=0.05, f=180): x = sweep(f, f * 1.35, d, shape=0.6) * (1 + 0.6 * np.sign(np.sin(2 * np.pi * 31 * tt(d)))); add(x * env(d, 0.05, 0.2), t, g)
def swell(t, d, g=0.08, seed=5): add(bnoise(d, 200, 2400, seed) * np.linspace(0, 1, int(SR * d)) ** 2 * np.minimum(1, (d - tt(d)) / 0.05), t, g)
# ------------------------------------------------ the house (TRUE SCARY PLACE): no melody, a low minor drone, the house's own sounds.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']
C_ = dict(b=LT(2) - 0.12, c=LT(3) - 0.12, d=LT(4) - 0.12, e=LT(5) - 0.12, f=LT(6) - 0.12, g=LT(7) - 0.12, h=LT(8) - 0.12, i=LT(9) - 0.12, j=LT(10) - 0.12, k=LT(13) - 0.12, l=LT(14) - 0.12, m=LT(15) - 0.14)
LAST = L[-1]['t1']
# drone: D minor, two layers that breathe; it thins under the dialogue and swells in the rise
def drone(t0, t1, notes, g):
    d = t1 - t0; t = tt(d); x = sum(np.sin(2 * np.pi * mtof(n) * t + i) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t + i)) for i, n in enumerate(notes)) / len(notes); add(x * env(d, 1.2, 1.0), t0, g)
drone(0.0, C_['h'] + 0.2, (38, 45, 50, 53), 0.10)
drone(C_['h'] - 0.4, C_['j'], (37, 44, 49), 0.07)
drone(C_['j'] - 0.3, C_['k'] + 0.4, (38, 45, 50, 56), 0.11)
drone(C_['k'], DUR, (38, 45, 53), 0.09)
wind(0.0, DUR, 0.022, 17); hiss(0.0, C_['c'], 0.01)
# frame 0: a slow heartbeat; the tap; the figures go with a soft reversed swell
for i in range(4): heart(0.15 + i * 1.05, 0.2)
tp = T(2, 'tap'); tap(tp); swell(T(2, 'fade') - 0.7, 0.75, 0.06, 8)
# the children's room: a clock-like creak of the house
creak(C_['c'] + 0.4, 0.7, 0.03, 140)
# the heavy steps upstairs: four, slow, matching the dust in the picture
t0 = T(4, 'heavy') - 0.3
for s in range(4): heavy(t0 + s * 0.62, 0.34, s)
# she runs up the stairs; then nothing but the wind at "nobody"
for i in range(6): step(C_['e'] + 0.1 + i * 0.16, 0.07)
creak(T(5, 'nobody') - 0.2, 0.9, 0.025, 120)
# the plants: a low falling tone
add(sweep(220, 150, 1.6, 0.6) * env(1.6, 0.2, 0.6), T(6, 'plants') - 0.1, 0.03)
# the boy runs: quick light steps along the hall
for i in range(int((T(7, 'big') - C_['g']) / 0.17)): step(C_['g'] + 0.15 + i * 0.17, 0.05)
# three days later: the cellar door, steps down
creak(C_['i'] + 0.05, 0.8, 0.05, 160); [step(C_['i'] + 0.6 + i * 0.32, 0.07) for i in range(6)]
# the furnace: a roar that grows; the rise through the house
rumble(C_['j'], C_['k'] + 0.3, 0.12, 3); roar(C_['j'], C_['k'], 0.05, 9)
swell(LT(11) - 0.1, LE(11) - LT(11) + 0.3, 0.07, 12)
# "it blocks oxygen in the blood": the heartbeat comes back, slower
for i in range(3): heart(T(12, 'blocks') + i * 1.35, 0.18)
# his warning: one low hit on "never"
thunk(T(13, 'never') - 0.02, 0.18)
# the tenants before them: the same heavy steps, quieter
for s in range(3): heavy(C_['l'] + 0.5 + s * 0.7, 0.2, 9 + s)
# the end: the furnace door and the postcard
rumble(C_['m'], DUR, 0.07, 33); whoosh(T(15, 'lived') - 0.2, 0.4, 300, 6000, 0.07, 31); thunk(T(15, 'lived') + 0.3, 0.14)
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

