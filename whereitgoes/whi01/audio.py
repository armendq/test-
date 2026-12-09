"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). What Happens If 1 (what happens if you drop buttered toast). All sound is synthesized here."""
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
C = dict(s02=2.75, s03=T(3, 'watch') - 0.1, s04=T(3, 'so') - 0.06, s05=T(4, 'a') - 0.1, s06=T(5, 'thats') - 0.1, s07=T(6, 'butter') - 0.08, s08=T(7, 'physicist') - 0.15,
         s08b=T(7, 'needs') - 0.12, s09=T(8, 'then') - 0.1, s09b=T(8, 'based') - 0.1, s10=T(9, 'so') - 0.1, s11=T(10, 'his') - 0.12, s11b=T(10, 'swipe') - 0.32, s12=T(11, 'your') - 0.1)
G, TIP, A0, AS, OM, HALF = 9.81, 0.13, 0.12, 0.56, 7.3, 0.007
def land(h, d=0.012):                                       # the tumble of film.js: real seconds from the tip to the floor
    y0 = h + HALF * math.cos(AS) - d * math.sin(AS); vy0 = -OM * 0.06; return TIP + (vy0 + math.sqrt(vy0 * vy0 + 2 * G * (y0 - HALF))) / G
def splat(t, g=0.25, seed=21): add(bnoise(0.18, 80, 1400, seed) * np.exp(-tt(0.18) * 22), t, g); thunk(t, g * 0.7); add(bnoise(0.08, 1500, 6000, seed + 1) * np.exp(-tt(0.08) * 50), t + 0.01, g * 0.25)
def tap(t, g=0.12, seed=22): add(bnoise(0.05, 900, 5000, seed) * np.exp(-tt(0.05) * 70), t, g); add(sweep(420, 260, 0.06, 40), t, g * 0.6)
END = LAST + 0.1
# ------------------------------------------------ music: a light kitchen tune in G major, plucks and a soft pad, bpm 100
bpm = 100; beat = 60 / bpm; bar = 4 * beat; m0 = 0.0
prog = [(55, 59, 62), (52, 55, 59), (48, 52, 55), (50, 54, 57)]          # G Em C D
for b in range(int((END - m0) / bar) + 1):
    t0 = m0 + b * bar; ch = prog[b % 4]
    if t0 < END: add(pad(list(ch), min(bar + 0.6, END - t0 + 0.4), 0.5, 0.8), t0, 0.035)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        if e % 2 == 0: x = np.sin(2 * np.pi * mtof(ch[0] - 12) * tt(0.25)) * env(0.25, 0.005, 0.15); add(x, te, 0.05)
        add(pluck(mtof(ch[[0, 1, 2, 1, 2, 0, 1, 2][e]] + 12), 0.35, 8.0), te, 0.03, pan=0.25 if e % 2 else -0.25)
# ------------------------------------------------ frame 0: the slow-motion tip, a held breath and a rising tone (the replay opens on it)
add(sweep(180, 420, 2.7, 0, 1.4) * 0.8, 0.0, 0.06); whoosh(0.0, 2.6, 120, 1800, 0.05, 50); breath(0.15, 0.06, 51); tap(0.02, 0.08, 52)
cut(C['s02'], 0.06, 53); add(sweep(260, 520, 3.6, 0, 1.2), C['s02'], 0.04)
# line 3: the freeze (a scratch and a held tone), the hinge, gravity, then the slow spin
add(sweep(900, 120, 0.22, 10), C['s03'] - 0.02, 0.08); tick(C['s03'] + 0.05, 0.05, 1600); add(pad([74, 79], C['s04'] - C['s03'], 0.2, 0.3), C['s03'], 0.03)
ding(T(3, 'edge') - 0.04, 0.06, 86); blip(T(3, 'part') - 0.05, 0.04); add(sweep(500, 90, 0.5, 4), T(3, 'drops') - 0.05, 0.08)
cut(C['s04'], 0.06, 54); whoosh(C['s04'] + 0.1, 1.6, 300, 3000, 0.05, 55); blip(T(3, 'spinning') - 0.05, 0.04, 700, 1500)
# lines 4 and 5: the whole fall from 75 cm, the ruler, the landing
cut(C['s05'], 0.07, 56); tick(T(4, 'seventy-five') - 0.05, 0.05, 1500); whoosh(C['s05'] + 0.2, 2.5, 250, 4000, 0.05, 57)
s6land = C['s06'] + (land(0.772) - 0.45) / 0.06; cut(C['s06'], 0.06, 58); add(sweep(700, 300, 0.4, 5), T(5, 'enough') - 0.05, 0.04); tap(min(s6land, C['s07'] - 0.2), 0.1, 59)
# line 6: butter down, splat
splat(C['s07'] + 0.02, 0.3); boing(C['s07'] + 0.35, 0.03, 300, 180)
# line 7: the lab, the right table grows (a rising creak), then both slices go at once
cut(C['s08'], 0.07, 60); x = tt(C['s08b'] - C['s08'] - 0.55); add((0.6 * np.sin(2 * np.pi * np.cumsum(150 + 380 * (x / x[-1]) ** 1.3) / SR) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 14 * x)))) * env(len(x) / SR, 0.1, 0.2), C['s08'] + 0.35, 0.035)
ding(T(7, 'matthews') - 0.05, 0.05, 84); cut(C['s08b'], 0.05, 61); whoosh(C['s08b'] + 0.15, 2.0, 200, 3000, 0.05, 62)
lt = C['s08b'] + 0.15 + land(0.75, 0.012 * 3) / 0.42; rt = C['s08b'] + 0.15 + land(3.0, 0.012 * 3) / 0.42
tap(lt, 0.12, 63); tap(rt, 0.12, 64); chime(rt + 0.05, 0.05); ding(T(7, 'three') - 0.04, 0.05, 88)
# line 8: the theoretical height limit: Hugo stretches up the ruler (a rubbery rise) and wobbles
cut(C['s09'], 0.06, 65); add(sweep(180, 620, C['s09b'] - C['s09'] - 0.5, 3, 1.0), C['s09'] + 0.3, 0.05); cut(C['s09b'], 0.05, 66)
for i in range(4): add(sweep(320, 260, 0.35, 6), C['s09b'] + 0.2 + i * 0.6, 0.025)
ding(T(8, 'about') - 0.04, 0.05, 86)
# line 9: back to normal, the usable table, still too short (a low buzz)
cut(C['s10'], 0.06, 67); thunk(T(9, 'half') + 0.1, 0.12); add(sweep(140, 120, 0.45, 2) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 30 * tt(0.45)))), T(9, 'still') - 0.03, 0.05)
# line 10: his fix: the swipe, the flight, butter up
cut(C['s11'], 0.06, 68); cut(C['s11b'], 0.05, 69); whoosh(T(10, 'swipe') - 0.15, 0.35, 600, 8000, 0.12, 70); tap(T(10, 'swipe') + 0.676, 0.12, 71); chime(T(10, 'fast') + 0.1, 0.05)
# line 11 (the loop): frame 0's view, calm
cut(C['s12'], 0.05, 72); boing(T(11, 'height') - 0.05, 0.03, 240, 200)
# the end: the stamp, then the promise of tomorrow
stampfx(LAST + 0.32, 0.6); chime(LAST + 0.34, 0.06)
for i, nn in enumerate((79, 83, 86, 91)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 1.62 + i * 0.09, 0.06)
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
