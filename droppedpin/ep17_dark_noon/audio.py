"""audio.py (the State House where noon turned to night, Hartford, 19 May 1780) -> bed.wav (drone and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav).
All sound is synthesized here (numpy), no samples, no melody. Every event is keyed to the line starts and word times in timing.json."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
W = TM['w']
def T(l, w):
    k = f'{l}:{w}'
    if k in W: return W[k]
    L_ = TM['lines'][l - 1]; return (L_['t0'] + L_['t1']) / 2
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j, 0] += g * (1 - max(0, pan)) * x[:j - i]; buf[i:j, 1] += g * (1 + min(0, pan)) * x[:j - i]
tt = lambda d: np.arange(int(SR * d)) / SR
def bnoise(d, lo, hi, seed):
    n = max(2, int(SR * d)); r = np.random.default_rng(seed).standard_normal(n); F = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(F, n); return x / (np.max(np.abs(x)) + 1e-9)
def env(d, a=0.05, r=0.2): t = tt(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def lp(x, f): return sosfilt(butter(2, f, 'lp', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
def echo(x, n=3, dt=0.11, k=0.4):      # a small room or a distant yard
    y = np.concatenate([x, np.zeros(int(SR * dt * n) + 1)])
    for i in range(1, n + 1): y[int(SR * dt * i):int(SR * dt * i) + len(x)] += x * (k ** i)
    return y
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def wind(t0, t1, g=0.05, seed=17, lo=250, hi=1100): d = t1 - t0; add(bnoise(d, lo, hi, seed) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * tt(d) + 1) ** 2) * env(d, 0.6, 0.8), t0, g)
def rumble(t0, t1, g=0.08, seed=3): d = t1 - t0; add(bnoise(d, 28, 140, seed) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * tt(d))) * env(d, 0.4, 0.6), t0, g)
def roar(t0, t1, g=0.05, seed=9): d = t1 - t0; add(bnoise(d, 80, 1400, seed) * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 2.3 * tt(d)))) * env(d, 0.5, 0.6), t0, g)
def crackle(t0, t1, n=40, g=0.05, seed=5):
    r = np.random.default_rng(seed)
    for k in range(n): tk = t0 + r.random() * (t1 - t0); add(bnoise(0.012, 1500, 9000, seed * 100 + k) * np.exp(-tt(0.012) * 300), tk, g * (0.4 + r.random()), r.random() * 1.4 - 0.7)
def step(t, g=0.06, seed=0): add(sweep(150, 70, 0.08, 24), t, g); add(bnoise(0.035, 300, 2000, int(t * 97) + seed) * np.exp(-tt(0.035) * 90), t, g * 0.6)
def creak(t, d=0.6, g=0.05, f=180): x = sweep(f, f * 1.35, d, shape=0.6) * (1 + 0.6 * np.sign(np.sin(2 * np.pi * 31 * tt(d)))); add(lp(x * env(d, 0.05, 0.2), 2500), t, g)
def scrape(t, d=0.45, g=0.08, seed=11): x = bnoise(d, 250, 3000, seed) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * tt(d)))) * env(d, 0.04, 0.12); add(x, t, g)
def swell(t, d, g=0.08, seed=5, lo=200, hi=2400): add(bnoise(d, lo, hi, seed) * np.linspace(0, 1, int(SR * d)) ** 2 * np.minimum(1, np.maximum(0, d - tt(d)) / 0.08), t, g)
def drip(t, g=0.05, f=1400): x = sweep(f * 1.6, f, 0.09, 30); add(x, t, g); add(sweep(f * 0.7, f * 0.55, 0.06, 40) * 0.5, t + 0.01, g)
def slosh(t, d=0.9, g=0.06, seed=21): x = bnoise(d, 120, 1200, seed) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.2 * tt(d)) ** 2) * env(d, 0.15, 0.35); add(x, t, g)
def flutter(t, d=0.5, g=0.05, seed=31, rate=17): x = bnoise(d, 400, 4000, seed) * np.maximum(0, np.sin(2 * np.pi * rate * tt(d))) ** 3 * env(d, 0.03, 0.25); add(x, t, g, (seed % 7) / 7 - 0.4)
def rooster(t, g=0.07):      # a distant crow: four syllables with a rising and falling pitch, nasal band, a yard echo
    segs = [(0.13, 620, 760), (0.16, 760, 980), (0.14, 900, 820), (0.55, 1050, 640)]; x = []
    for d, f0, f1 in segs:
        tq = tt(d); f = f0 + (f1 - f0) * tq / d; ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 7)) * env(d, 0.015, 0.05); x.append(s); x.append(np.zeros(int(SR * 0.02)))
    x = bp(np.concatenate(x), 500, 3500); x = lp(echo(x, 3, 0.13, 0.35), 2600); add(x / (np.abs(x).max() + 1e-9), t, g, 0.35)
def paper(t, g=0.07, seed=3): add(bnoise(0.06, 1800, 9000, seed) * np.exp(-tt(0.06) * 60), t, g); add(sweep(120, 70, 0.1, 25), t, g * 0.6)
L = TM['lines']; LT = lambda i: L[i - 1]['t0']; LE = lambda i: L[i - 1]['t1']; LAST = L[-1]['t1']
C_ = dict(b=LT(2) - 0.12, c=LT(3) - 0.12, d=LT(4) - 0.12, e=LT(5) - 0.12, f=LT(6) - 0.12, g=LT(7) - 0.12, h=LT(8) - 0.12, i=LT(9) - 0.12, j=LT(10) - 0.12)
HX = dict(fire=LT(11) - 0.1, rise=T(11, 'seventeen') - 0.25, map=T(12, 'smoke') - 0.05, mapEnd=T(13, 'day') + 0.25, win=T(13, 'likely') - 0.12)
HX['town'] = HX['mapEnd']
TPC = T(13, 'fire') - 0.3
# ------------------------------------------------ the bed: a low, uneasy drone (a fifth with a rubbing semitone), no melody; it thins under his two lines
def drone(t0, t1, notes, g, beat=0.09):
    d = t1 - t0; t = tt(d); x = sum(np.sin(2 * np.pi * mtof(n) * t + i) * (0.6 + 0.4 * np.sin(2 * np.pi * beat * t + i * 1.3)) for i, n in enumerate(notes)) / len(notes); add(lp(x, 900) * env(d, 1.0, 1.0), t0, g)
drone(0.0, C_['f'] + 0.3, (33, 40, 45, 46), 0.10)
drone(C_['f'] - 0.3, C_['i'] + 0.3, (33, 40, 45), 0.07)
drone(C_['i'] - 0.3, C_['j'] + 0.3, (33, 40, 46), 0.09)
drone(C_['j'] - 0.3, HX['map'] + 0.3, (31, 38, 43, 44), 0.11)
drone(HX['map'] - 0.3, DUR, (33, 40, 45, 46), 0.10)
wind(0.0, DUR, 0.022, 17)
# line 1: the light dims a step at "black": a low swell
swell(T(1, 'black') - 0.6, 0.75, 0.05, 8, 60, 600)
# line 2: a hollow breath of wind against the glass
wind(C_['b'], C_['c'], 0.03, 23, 600, 2400)
# line 3: candles (a soft flicker of air), birds settling (wing flutters), a distant rooster crow at the roost
tb = T(3, 'birds')
for k in range(6): flutter(tb - 0.5 + k * 0.17, 0.45, 0.045, 31 + k, 15 + k)
rooster(T(3, 'chickens') + 0.1, 0.075)
for k in range(4): flutter(T(3, 'chickens') - 0.1 + k * 0.28, 0.22, 0.025, 61 + k, 22)
# line 4: the House: benches scrape as they rise, footsteps on boards, a door
for k in range(5): scrape(LT(4) + 0.1 + k * 0.12, 0.3, 0.05, 70 + k)
for k in range(int((C_['e'] - LT(4) - 0.6) / 0.16)): step(LT(4) + 0.6 + k * 0.16, 0.05 + 0.02 * (k % 2), k)
creak(T(4, 'adjourns') + 0.2, 0.6, 0.04, 150)
# line 5: the Council room: a creak of a chair as heads turn at "opinion"
creak(T(5, 'opinion') - 0.1, 0.35, 0.03, 210)
# line 6: his chair scrapes back as he rises
scrape(C_['f'] + 0.02, 0.5, 0.09, 81); thunk(C_['f'] + 0.55, 0.08)
# line 7: his palm flat on the papers at "duty"
paper(T(7, 'duty') - 0.02, 0.1, 5); thunk(T(7, 'duty'), 0.12)
# line 9: the rain tub: drips from the eave, a soft slosh where the hand skims
r = np.random.default_rng(4); td = C_['i'] + 0.2
while td < C_['j'] - 0.3: drip(td, 0.05, 1200 + r.random() * 500); td += 0.45 + r.random() * 0.5
slosh(T(9, 'rain') - 0.1, 1.0, 0.07, 21)
# the dive into the black leaf: a low inhale of air
swell(T(9, 'burnt'), C_['j'] + 0.2 - T(9, 'burnt'), 0.06, 41, 80, 900)
# line 10: the tree: a wood creak as the ring comes up
creak(LT(10) + 0.3, 0.9, 0.05, 110); creak(T(10, 'scars') - 0.2, 0.6, 0.035, 95)
# lines 11 and 12: the fire: a roar that grows, crackle, the wind rising with the smoke column, then high wind over the map
rumble(HX['fire'], HX['map'] + 0.4, 0.12, 3); roar(HX['fire'] + 0.2, HX['map'] + 0.2, 0.08, 9); crackle(HX['fire'] + 0.3, HX['rise'] + 0.5, 60, 0.05, 5)
swell(HX['rise'] - 0.4, HX['map'] - HX['rise'] + 0.6, 0.1, 12, 200, 3000)
wind(HX['map'] - 0.2, HX['mapEnd'] + 0.4, 0.07, 44, 300, 2200)
# line 13: down into the dark town; the glass; the postcard lands with a soft paper stamp
swell(HX['town'] - 0.3, 0.9, 0.04, 52, 100, 1200)
paper(TPC + 0.4, 0.08, 9); thunk(TPC + 0.42, 0.1)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
# ------------------------------------------------ mix: duck the bed under the voice (a silent provisional voice leaves the bed as it is)
v, vsr = sf.read('voice.wav')
if v.ndim > 1: v = v.mean(axis=1)
v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
if m.sum() > SR * 0.5:
    rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / max(rv, 1e-9)
    ratio = round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2)
else: ratio = None
mix = bd + vo[:, None]; mix *= 0.95 / max(1e-9, np.abs(mix).max()); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', ratio if ratio is not None else 'n/a (silent provisional voice)')
