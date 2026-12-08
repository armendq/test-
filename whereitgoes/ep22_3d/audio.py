"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Where It Goes 22 (why highways have grooves that make your car roar). All sound is synthesized here."""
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
# the cuts, as in film.js
C = dict(s02=T(2, 'she') - 0.06, s03=T(2, 'left') - 0.08, s04=T(3, 'her') - 0.08, s04b=T(3, 'she') - 0.06, s05=T(4, 'the') - 0.08, s06=T(5, 'theyre') - 0.1, s07=T(6, 'why') - 0.08,
         s08=T(7, 'watch') - 0.08, s09=T(8, 'the') - 0.08, s10=T(9, 'thats') - 0.08, s11=T(10, 'on') - 0.08, s12=T(11, 'the') - 0.08)
def roar(t, d, g=0.2, f=88.0, seed=3, a=0.02, r=0.25):                          # the tire on milled grooves: a buzz at the groove rate (12-inch spacing at 60 mph) with a rough low body
    x = tt(d); e = env(d, a, r); ph = 2 * np.pi * f * x + 0.15 * np.cumsum(np.random.default_rng(seed).standard_normal(len(x))) / SR * 40
    saw = sum(np.sin(k * ph) / k for k in range(1, 9)); am = 0.55 + 0.45 * np.maximum(0, np.sin(ph))
    add((0.6 * saw + bnoise(d, 50, 700, seed) * am * 1.1) * e, t, g)
def grind(t, d, g=0.1, seed=11):                                                 # the milling drum: a dry grind with chips, and an engine under it
    x = tt(d); e = env(d, 0.1, 0.3); add(bnoise(d, 400, 4200, seed) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * x)) * e, t, g); add(np.sin(2 * np.pi * 42 * x) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * x)) * e, t, g * 0.8)
    for i in range(int(d * 9)): add(bnoise(0.02, 2000, 9000, seed + i) * np.exp(-tt(0.02) * 120), t + i / 9 + 0.05 * np.sin(i), g * 0.25)
def breath(t, g=0.05, seed=9): d = 0.7; x = tt(d); add(bnoise(d, 300, 2500, seed) * np.sin(np.pi * x / d) ** 2, t, g)
END = LAST + 0.1
# ------------------------------------------------ music: a calm daylight pad and pluck in D major; it waits until the roar is gone (from line 4)
bpm = 92; beat = 60 / bpm; bar = 4 * beat; m0 = C['s05']
prog = [(50, 54, 57), (47, 50, 54), (43, 47, 50), (45, 49, 52)]          # D Bm G A
for b in range(int((END - m0) / bar) + 1):
    t0 = m0 + b * bar; ch = prog[b % 4]
    if t0 < END: add(pad(list(ch), min(bar + 0.6, END - t0 + 0.4), 0.5, 0.8), t0, 0.05)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        if e % 2 == 0: x = np.sin(2 * np.pi * mtof(ch[0] - 12) * tt(0.25)) * env(0.25, 0.005, 0.15); add(x, te, 0.07)
        add(pluck(mtof(ch[[0, 1, 2, 1, 2, 0, 1, 2][e]] + 12), 0.35, 8.0), te, 0.04, pan=0.25 if e % 2 else -0.25)
# ------------------------------------------------ the roar from frame 0 (the replay opens on it), the drift back, then quiet
roar(0.0, 9.55, 0.26, 88, 3, 0.005, 0.3); hum(0.0, 11.0, 0.05, 90, 4, 0.01, 0.6)
for i in range(16): thunk(C['s03'] + 0.06 + i * 0.12, 0.06)                          # the tire hopping groove to groove, outside
whoosh(C['s03'] - 0.12, 0.3, 200, 5000, 0.08, 31); add(sweep(300, 900, 0.25, 8), T(3, 'snap') - 0.04, 0.05)
cut(C['s04b'], 0.07, 32); add(sweep(180, 120, 1.6, 0), C['s04b'] + 0.3, 0.03)
breath(T(4, 'stops') + 0.25, 0.08); hum(9.5, 1.6, 0.04, 90, 6, 0.2, 0.5)
# line 5: the machine cuts the grooves
cut(C['s06'], 0.09, 33); grind(C['s06'], C['s07'] - C['s06'] + 0.2, 0.09); ding(T(5, 'rumble') - 0.05, 0.05, 86)
# line 6: wind over the new road
cut(C['s07'], 0.08, 34); whoosh(C['s07'], C['s08'] - C['s07'], 150, 2500, 0.04, 35); blip(T(6, 'perfect') - 0.05, 0.04, 600, 1300)
# line 7: the cutaway, a thump for every groove, faster and faster
cut(C['s08'], 0.08, 36); tg = T(7, 'it') - 0.1; k = 0.0; tcur = C['s08']
while tcur < C['s09'] - 0.05:
    sp = 120 + 420 * max(0, tcur - tg); step = 150 / sp; add(sweep(160, 70, 0.09, 30), tcur, 0.10 if sp < 600 else 0.07); tcur += step
roar(tg + 1.2, C['s09'] - tg - 1.2, 0.08, 60, 12, 0.6, 0.1); tick(T(7, 'groove') - 0.05, 0.05, 1800)
# line 8: the see-through car, the drum, the seat, the wheel
cut(C['s09'], 0.08, 37); roar(C['s09'], C['s10'] - C['s09'], 0.08, 88, 13, 0.2, 0.4); add(sweep(90, 45, 0.9, 3), T(8, 'drum') - 0.02, 0.22); thunk(T(8, 'drum'), 0.2)
roar(T(8, 'seat') - 0.05, 0.6, 0.07, 120, 14, 0.02, 0.2); add(bnoise(0.5, 1500, 6000, 15) * np.exp(-tt(0.5) * 5) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 30 * tt(0.5)))), T(8, 'wheel') - 0.03, 0.05)
blip(T(8, 'seat') - 0.05, 0.04, 600, 1200); blip(T(8, 'wheel') - 0.05, 0.04, 700, 1400)
# line 9: top-down, the drift meets the band
cut(C['s10'], 0.08, 38); hum(C['s10'], C['s11'] - C['s10'], 0.03, 85, 16, 0.2, 0.3); roar(C['s10'] + 1.25, 28.55 - C['s10'] - 1.25 + 0.3, 0.09, 88, 17, 0.05, 0.3)
ding(T(9, 'hear') - 0.04, 0.06, 86); ding(T(9, 'feel') - 0.04, 0.06, 90)
# line 10: the freeway and the one figure
cut(C['s11'], 0.08, 39); hum(C['s11'], C['s12'] - C['s11'], 0.04, 80, 18, 0.3, 0.4); whoosh(C['s11'] + 1.0, 1.4, 200, 3000, 0.04, 40)
tick(T(10, 'rural') - 0.05, 0.05, 1500); paper(T(10, 'crashes') - 0.1, 0.12, 41); add(sweep(900, 500, 0.5, 4), T(10, 'seventeen') - 0.05, 0.04); ding(T(10, 'seventeen') + 0.4, 0.06, 84)
# line 11 (the loop): back in the car, calm, the frame-0 view
cut(C['s12'], 0.07, 42); hum(C['s12'], LAST - C['s12'] + 0.2, 0.05, 90, 19, 0.2, 0.3); boing(T(11, 'ruins') - 0.05, 0.03, 260, 200)
# the end: route circle, stamp, then the promise of tomorrow
[tick(LAST + 0.06 + i * 0.008, 0.02, 2400 + 20 * i) for i in range(48)]; stampfx(LAST + 0.38, 0.6); chime(LAST + 0.4, 0.06)
for i, nn in enumerate((74, 78, 81, 86)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 0.4 + i * 0.09, 0.07)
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
