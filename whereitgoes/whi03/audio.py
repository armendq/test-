"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). What Happens If 3 (what happens if you blink while watching this). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; LAST = TM['last']; NS = int(SR * DUR); buf = np.zeros((NS + SR * 2, 2))
Wd = TM['w']; T = lambda l, w: Wd[f'{l}:{w}']; L0 = lambda l: TM['lines'][l - 1]['t0']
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
def ding(t, g=0.08, n=88): add((np.sin(2 * np.pi * mtof(n) * tt(1.0)) + 0.4 * np.sin(2 * np.pi * mtof(n) * 2.76 * tt(1.0))) * np.exp(-tt(1.0) * 5), t, g)
def sparkle(t, g=0.05): [add(np.sin(2 * np.pi * mtof(n) * tt(0.6)) * np.exp(-tt(0.6) * 6), t + i * 0.04, g * (0.8 ** i)) for i, n in enumerate((96, 100, 103, 108))]
def cut(t, g=0.09, seed=1): whoosh(t - 0.1, 0.3, 300, 6000, g, seed)
def blinkfx(t, g=0.05, seed=3):          # a blink: a soft, tiny shutter (a short low thump and a hush), the one sound of the series
    add(sweep(320, 140, 0.06, 30), t, g); add(bnoise(0.05, 1200, 5000, seed) * np.exp(-tt(0.05) * 60), t, g * 0.35)
def tvbed(t, d, g=0.02, seed=7):          # the TV in the room: a faint, far chatter of a cartoon (filtered noise with a bouncing pitch)
    x = tt(d); add((bnoise(d, 400, 1800, seed) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * x) ** 2) + 0.2 * np.sin(2 * np.pi * (300 + 60 * np.sin(2 * np.pi * 2.3 * x)) * x)) * env(d, 0.2, 0.3), t, g)
ON = lambda l, w, d=0.0: T(l, w) + d
C = dict(s02=L0(2) - 0.05, s03=L0(3) - 0.08, s03b=T(3, 'through') - 0.12, s04=L0(4) - 0.08, s05=L0(5) - 0.08, s06=L0(6) - 0.08, s07=L0(7) - 0.08, s08=L0(8) - 0.08, s09=L0(9) - 0.1)
END = LAST + 0.1
# ------------------------------------------------ music: light, curious pizzicato in D major, bpm 100, a pad underneath; it thins out for the lab and returns for the viewers
bpm = 100; beat = 60 / bpm; bar = 4 * beat
prog = [(62, 66, 69), (59, 62, 66), (55, 59, 62), (57, 61, 64)]           # D Bm G A
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = prog[b % 4]
    if t0 < END: add(pad(list(ch), min(bar + 0.6, END - t0 + 0.4), 0.6, 0.9), t0, 0.035)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        lab = C['s03'] <= te < C['s06']
        if e % 4 == 0: x = np.sin(2 * np.pi * mtof(ch[0] - 24) * tt(0.3)) * env(0.3, 0.005, 0.2); add(x, te, 0.04)
        if not lab or e % 2 == 0: add(pluck(mtof(ch[[0, 2, 1, 2, 0, 1, 2, 1][e]] + 12), 0.4, 7.0), te, 0.024 if not lab else 0.016, pan=0.25 if e % 2 else -0.25)
# ------------------------------------------------ frame 0 and the sofa: the TV chatter, a blink sound on each blink
tvbed(0.0, C['s03'], 0.018); blinkfx(0.04, 0.05, 11); blinkfx(ON(1, 'blink', 0.1), 0.04, 12)
cut(C['s02'], 0.05, 21)
for w, s in (('blinks', 13), ('seconds', 14), ('dark', 15)): blinkfx(ON(2, w, 0.05 if w != 'dark' else 0.1), 0.05, s)
# the lab: a hum, the fibre lights (a bright shimmer), the beam climbs (a rising tone), the back of the eye lights (a ding)
cut(C['s03'], 0.06, 22); add(np.sin(2 * np.pi * 120 * tt(C['s06'] - C['s03'])) * env(C['s06'] - C['s03'], 0.3, 0.3), C['s03'], 0.012)
sparkle(C['s03'] + 0.2, 0.04); cut(C['s03b'], 0.05, 23); add(sweep(400, 1100, ON(3, 'mouth', 0.15) - ON(3, 'through', -0.05), 0, 1.2), ON(3, 'through', -0.05), 0.035); ding(ON(3, 'mouth', 0.0), 0.06, 86)
cut(C['s04'], 0.05, 24); blinkfx(ON(4, 'eyelid', 0.15), 0.06, 16); blinkfx(ON(4, 'block', 0.05), 0.06, 17); tick(ON(4, 'block', 0.1), 0.05, 1800)
# the brain areas glow (a warm swell) and go quiet at each blink (the swell ducks with a soft drop)
cut(C['s05'], 0.05, 25); add(pad([50, 57, 62], C['s06'] - C['s05'], 0.3, 0.3), C['s05'], 0.03)
for w, d in (('blinks', 0.12), ('quieted', 0.18), ('change', 0.05)): blinkfx(ON(5, w, d), 0.06, 18); add(sweep(500, 260, 0.35, 4), ON(5, w, d), 0.03)
# back on the sofa: the TV again, one blink he never notices
cut(C['s06'], 0.05, 26); tvbed(C['s06'], C['s07'] - C['s06'], 0.016, 8); blinkfx(ON(6, 'never', 0.02), 0.05, 19)
# the six viewers: a far laugh track of the comedy, then the pause (the laughter stops), six blinks land together (one late)
cut(C['s07'], 0.07, 27); P = T(8, 'together') - 0.04
for i in range(5): add(bnoise(0.5, 300, 2500, 40 + i) * env(0.5, 0.05, 0.3) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * tt(0.5))), C['s07'] + 0.4 + i * 0.75, 0.02)
cut(C['s08'], 0.05, 28)
for i, d in enumerate((0.0, 0.05, 0.09, 0.03, 0.07)): blinkfx(P + d, 0.035, 50 + i)
blinkfx(P + 0.42, 0.04, 56); ding(P + 0.02, 0.05, 81)
# the loop: frame 0 again, the TV chatter, the last blink on the last word
cut(C['s09'], 0.05, 29); tvbed(C['s09'], LAST - C['s09'] + 0.1, 0.018, 9); blinkfx(ON(9, 'blink', 0.04), 0.05, 30); blinkfx(LAST - 0.05, 0.05, 31)
# the end: the stamp, then the promise of tomorrow
stampfx(LAST + 0.32, 0.6); chime(LAST + 0.34, 0.06)
for i, nn in enumerate((74, 78, 81, 86)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 1.62 + i * 0.09, 0.06)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.68 * np.clip(sm * 3, 0, 1)      # the bed ducks about 10 dB under the voice
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max()
thr, ceil = 0.40, 0.50; a = np.abs(mix); over = a > thr
mix[over] = np.sign(mix[over]) * (thr + (ceil - thr) * np.tanh((a[over] - thr) / (ceil - thr))); sf.write('mix.wav', mix, SR)
print('limited samples', round(100 * over.mean(), 3), '%')
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2))
