"""audio.py -> bed.wav (music and effects) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; DUR = json.load(open('timing.json'))['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
W = json.load(open('timing.json'))['w']; T = lambda l, w: W[f'{l}:{w}']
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
def bell(f, d=1.6, dec=3.0):            # inharmonic partials give a sleigh-bell / glockenspiel color
    t = tt(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dec * k ** 0.5) for k, a in ((1, 1), (2.76, 0.45), (5.4, 0.2), (8.93, 0.08))) * np.minimum(1, t / 0.002)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def pad(notes, d, a=0.6, r=0.8): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.35 * np.sin(2 * np.pi * mtof(n + 12) * t + 1) + 0.2 * np.sin(2 * np.pi * mtof(n) * 1.004 * t) for n in notes) * env(d, a, r) / len(notes)
# ------------------------------------------------ music: 96 bpm, G major, a light winter shuffle
beat = 60 / 96; bar = 4 * beat
G, Em, C, D, Am, B7 = (67, 71, 74), (64, 67, 71), (60, 64, 67), (62, 66, 69), (57, 60, 64), (59, 63, 66)
prog = [G, Em, C, D, G, Em, Am, D, Em, C, G, D, G, C, G, G]
cuts = [0, 5.55, 8.8, 11.6, 15.45, 18.4, DUR]
sect = lambda t: next((i for i in range(6) if t < cuts[i + 1]), 5)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for b, ch in enumerate(prog):
    t0 = b * bar
    if t0 > DUR: break
    for e in range(8):
        te = t0 + e * beat / 2; sc = sect(te)
        if te > DUR: break
        if sc == 2 and e % 2: continue                                   # three days: thinner, slower
        lift = {0: 0.9, 1: 1.0, 2: 0.7, 3: 1.0, 4: 0.8, 5: 1.1}[sc]
        add(pluck(mtof(ch[pat[e]] + 12), 0.6, 6.0, 0.8), te, 0.07 * lift * (1.15 if e % 2 == 0 else 0.8), pan=0.25 * (1 if e % 2 else -1))
        if sc in (0, 1, 3, 5) and e % 2 == 1: add(bnoise(0.07, 6000, 13000, b * 8 + e) * np.exp(-tt(0.07) * 45), te, 0.02 * lift)   # sleigh shaker
    for bt in (0, 2):
        tb = t0 + bt * beat
        if tb < DUR: add(pluck(mtof(ch[0] - 24), 0.9, 3.4, 0.2), tb, 0.15 if sect(tb) != 2 else 0.10)
    if sect(t0) in (2, 4, 5): add(pad([n - 12 for n in ch], bar + 0.6, 0.5, 0.9), t0, 0.07)
# melody bells on the turns of the story
for tm, m in ((T(1, 'christmas'), 79), (T(1, 'christmas') + 0.3, 83), (T(1, 'tree'), 86)): add(bell(mtof(m), 1.4), tm, 0.06)
# ------------------------------------------------ effects
def blip(t, f0=600, f1=1000, g=0.12, d=0.07, pan=0): add(sweep(f0, f1, d), t, g, pan)
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.2, 3.6) for k in (1, 1.5, 2)), t, g)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def rustle(t0, d, g=0.05, seed=3):
    x = bnoise(d, 1500, 9000, seed); r = np.random.default_rng(seed); m = np.convolve((r.random(len(x)) > 0.9985).astype(float), np.hanning(1200), 'same'); add(x * np.clip(m, 0, 1) * env(d, 0.05, 0.1), t0, g)
def flap(t, g=0.12, seed=1): d = 0.12; add(bnoise(d, 200, 2500, seed) * np.sin(np.pi * tt(d) / d) ** 2, t, g)
# road: truck rumble under line 1, eyes blink pings, the "?"
d = 5.55; add((bnoise(d, 35, 220, 11) * (1 + 0.25 * np.sin(2 * np.pi * 7 * tt(d)))) * env(d, 0.3, 0.25), 0, 0.10)
for tb in np.arange(0, 5.5, 0.01):
    if ((tb * 0.8 + 0.5) % 2.9) < 0.01: blip(tb, 1800, 1400, 0.04, 0.05)
blip(T(1, 'stowaway'), 500, 1100, 0.13, 0.12); ding(T(1, 'stowaway') + 0.12, 0.08, 1568)
# plaza: unwrapping, the face pops out
whoosh(5.4, 0.18, g=0.14, seed=2); rustle(T(2, 'workers') + 0.15, 1.6, 0.06, 4)
add(sweep(300, 900, 0.12), T(2, 'face'), 0.16); ding(T(2, 'face') + 0.04, 0.12, 1760); blip(T(2, 'stared') + 0.15, 900, 600, 0.08, 0.1)
# three days: a counter tick per day, strikes on food and water
for k in range(3): add(bell(mtof(84 + k * 2), 0.7, 5), T(3, 'three') + k * 0.233, 0.07)
for w in ('food', 'water'): blip(T(3, w) - 0.05, 900, 320, 0.10, 0.16); add(bnoise(0.09, 1200, 5000, 7) * np.exp(-tt(0.09) * 30), T(3, w) + 0.15, 0.05)
# wildlife center: warm arrival, name tag stamp
whoosh(11.45, 0.2, g=0.12, seed=5); thunk(T(4, 'rockefeller'), 0.22); ding(T(4, 'rockefeller') + 0.05, 0.10, 1318.5)
# dusk: date card, the owl takes off
blip(T(5, 'dusk'), 600, 900, 0.09); go = T(5, 'go')
for k in range(7): flap(go - 0.1 + k * 0.12 * (1 + k * 0.08), 0.13 * (1 - k * 0.1), k + 20)
whoosh(go - 0.05, 1.0, 400, 6000, 0.12, 6, rise=False)
# reveal: shutter click for the real photo, sparkle, end on the tonic
nt = T(6, 'northern') - 0.15
add(bnoise(0.03, 2000, 9000, 51) * np.exp(-tt(0.03) * 90), nt, 0.16); add(bnoise(0.05, 1500, 7000, 52) * np.exp(-tt(0.05) * 60), nt + 0.07, 0.12)
for k, m in enumerate((79, 83, 86, 91)): add(bell(mtof(m), 1.6), nt + 0.2 + k * 0.09, 0.05)
blip(T(6, 'smallest') - 0.05, 700, 1200, 0.10)
add(bell(mtof(79), 2.4, 1.6), 23.2, 0.08); add(bell(mtof(86), 2.4, 1.6), 23.2, 0.05)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.6)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
# ------------------------------------------------ mix: duck the bed under the voice
v, vsr = sf.read('voice.wav')
if v.ndim > 1: v = v.mean(1)
v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
