"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Where It Goes 17 (subway cars to reefs). All sound is synthesized here."""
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
# ------------------------------------------------ music: a light daylight pluck in C major; at the mechanism (line 13) it lifts to F and G
bpm = 100; beat = 60 / bpm; bar = 4 * beat
LAST = 59.14
turn = T(13, 'on') - 0.1
prog1 = [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)]          # C Am F G
prog2 = [(41, 45, 48), (43, 47, 50), (48, 52, 55), (45, 48, 52)]          # F G C Am
END = LAST + 0.1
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
def stampfx(t, g=0.45): thunk(t, g); add(bnoise(0.12, 300, 3000, int(t * 77)) * np.exp(-tt(0.12) * 30), t, g * 0.4)
def boing(t, g=0.07, f0=250, f1=700): add(sweep(f0, f1, 0.35, 6), t, g)
def blip(t, g=0.03, f0=500, f1=1300): add(sweep(f0, f1, 0.06, 20), t, g)
def scrape(t, d, g=0.05, seed=11): add(bnoise(d, 250, 1800, seed) * env(d, 0.1, 0.2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5.5 * tt(d)))), t, g)
def splashfx(t, g=0.35): add(bnoise(1.6, 150, 7000, int(t * 13)) * np.exp(-tt(1.6) * 2.6) * np.minimum(1, tt(1.6) / 0.01), t, g); thunk(t, g * 0.6)
def squawk(t, g=0.04): add((sweep(1900, 1300, 0.18, 4) + 0.5 * sweep(3800, 2600, 0.18, 4)) * 0.7, t, g); add((sweep(1800, 1200, 0.14, 4)), t + 0.2, g * 0.8)
def ping(t, g=0.05, f=1480): add(np.sin(2 * np.pi * f * tt(1.0)) * np.exp(-tt(1.0) * 5), t, g)
def clang(t, g=0.08): add(sum(np.sin(2 * np.pi * f * tt(1.0)) * np.exp(-tt(1.0) * (5 + i * 2)) / (i + 1) for i, f in enumerate((380, 913, 1527, 2290))), t, g)
def crunch(t, d, g=0.2, seed=21): r = np.random.default_rng(seed); [add(bnoise(0.06, 200, 4000, seed + i) * np.exp(-tt(0.06) * 50), t + r.random() * d, g * (0.5 + r.random() * 0.5)) for i in range(14)]; add(sweep(120, 40, d + 0.3, 2), t, g * 0.8)
def chalk(t, d, g=0.035, seed=31): add(bnoise(d, 2500, 9000, seed) * env(d, 0.02, 0.05) * (np.abs(np.sin(2 * np.pi * 4.5 * tt(d))) > 0.35), t, g)
def gulp(t, g=0.07): add(sweep(500, 180, 0.22, 4), t, g)
uw0, uw1 = 14.3, LAST + 0.1                                   # underwater ambience (not in the carriage in service)
def amb(t0, t1, g=0.05, seed=5): d = t1 - t0; add(bnoise(d, 40, 380, seed) * env(d, 0.4, 0.4), t0, g)
# lines 1 and 2: the barge, the shove, the splash
add(bnoise(6.9, 80, 900, 2) * env(6.9, 0.2, 0.6) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.35 * tt(6.9))), 0.0, 0.04); tick(0.05, 0.05, 1800)
scrape(0.0, 3.7, 0.05, 11); squawk(0.3, 0.03); whoosh(1.69, 0.3, 300, 6000, 0.09, 2); squawk(2.4, 0.045)
whoosh(3.6, 0.3, 300, 6000, 0.1, 3); tick(T(2, 'fish') - 0.1, 0.05, 1700); chime(T(2, 'fish'), 0.04); add(sweep(220, 160, 0.3, 3), T(2, 'not') - 0.05, 0.06)
whoosh(6.35, 0.3, 300, 6000, 0.1, 4); scrape(6.45, 0.5, 0.07, 12); add(sweep(300, 900, 0.45, 2) * 0.6, 6.5, 0.04); splashfx(6.95, 0.38)
[blip(7.2 + i * 0.13, 0.02, 400 + i * 60, 1100 + i * 80) for i in range(6)]
# line 3: the skeptic
whoosh(7.65, 0.3, 300, 6000, 0.1, 5); stampfx(T(3, 'dumping') - 0.1, 0.25)
# line 4: the map
whoosh(10.1, 0.35, 300, 6000, 0.1, 6); [tick(T(4, 'new') - 0.1 + i * (T(4, 'anyway') + 0.3 - T(4, 'new')) / 6, 0.05, 1500 + i * 120) for i in range(6)]
whoosh(12.05, 0.3, 300, 6000, 0.1, 7); [tick(T(4, 'over') + i * 0.06, 0.03, 2400) for i in range(int((T(4, 'cars') + 0.3 - T(4, 'over')) / 0.06))]; boing(T(4, 'cars') + 0.05, 0.06, 600, 200)
# underwater from line 5
amb(uw0, 52.35, 0.07, 5); amb(53.95, uw1, 0.07, 6)
rng = np.random.default_rng(9)
for tb in np.arange(uw0, uw1, 0.45):
    if 52.3 < tb < 54.0: continue
    blip(tb + rng.random() * 0.3, 0.012 + rng.random() * 0.01, 300 + rng.random() * 300, 900 + rng.random() * 700)
whoosh(14.2, 0.45, 200, 3000, 0.12, 8); add(sweep(120, 90, 3.0, 0.5) * 0.5, 14.6, 0.04)
tick(T(5, 'bare') - 0.1, 0.05, 1600); tick(T(5, 'subway') - 0.1, 0.05, 1900)
whoosh(16.65, 0.3, 300, 5000, 0.09, 9); thunk(17.25, 0.45); add(bnoise(0.8, 100, 1500, 10) * np.exp(-tt(0.8) * 4), 17.25, 0.08)
# line 6: the question
whoosh(18.4, 0.3, 300, 5000, 0.09, 10); tick(T(6, 'why') - 0.1, 0.05, 1500); boing(T(6, 'sink') - 0.15, 0.05, 300, 500)
# line 7: fish move in, the counter
whoosh(21.45, 0.5, 300, 6000, 0.12, 11); add(sweep(200, 800, 1.2) * 0.5, 21.6, 0.05); [whoosh(21.7 + i * 0.12, 0.15, 800, 5000, 0.03, 30 + i) for i in range(8)]
whoosh(22.65, 0.3, 300, 5000, 0.09, 12); [tick(22.85 + i * 0.045, 0.03, 2300) for i in range(int((T(7, 'thirty-four') + 0.15 - 22.85) / 0.045))]; chime(T(7, 'thirty-four') + 0.15, 0.05)
whoosh(24.75, 0.3, 300, 5000, 0.09, 13); [tick(25.2 + i * 0.04, 0.03, 2500) for i in range(14)]; boing(25.2, 0.07, 500, 140)
# line 8: the sand lane
whoosh(25.85, 0.3, 300, 5000, 0.09, 14); add(sweep(210, 120, 0.8, 1) * 0.6, 26.95, 0.05); blip(27.9, 0.04, 500, 1400)
# line 9: 2008, the stainless car, expected life
whoosh(28.05, 0.3, 300, 5000, 0.09, 15); [rustle(28.2 + i * 0.3, 0.12, 0.05, 40 + i) for i in range(4)]
whoosh(29.45, 0.3, 300, 5000, 0.09, 16); add(bnoise(1.8, 60, 500, 17) * env(1.8, 0.1, 0.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * tt(1.8))), 29.55, 0.07); chime(31.3, 0.05)
tick(T(9, 'stainless') - 0.1, 0.04, 1700)
whoosh(31.65, 0.3, 300, 5000, 0.09, 18); tick(T(9, 'expected') - 0.1, 0.04, 1500); tick(T(9, 'last') - 0.1, 0.04, 1800); gulp(T(9, 'longer'), 0.08)
# line 10: sonar, the collapse
whoosh(33.6, 0.3, 300, 5000, 0.09, 19); [ping(33.85 + i * 0.6, 0.05) for i in range(3)]; add(bnoise(1.7, 2000, 6000, 20) * env(1.7, 0.1, 0.2), 33.8, 0.015)
whoosh(35.4, 0.3, 300, 5000, 0.09, 21); crunch(T(10, 'collapsed') - 0.75, 0.75, 0.22, 21); [tick(T(10, 'collapsed') - 0.5 + i * 0.03, 0.04, 4200 + i * 300) for i in range(5)]
thunk(T(10, 'collapsed') + 0.05, 0.4); tick(T(10, 'nine') - 0.1, 0.04, 1600)
# line 11: still standing
whoosh(37.8, 0.3, 300, 5000, 0.09, 22); tick(T(11, 'old') - 0.1, 0.04, 1600); chime(T(11, 'still') - 0.05, 0.06)
# line 12: refusal, the stopwatch drifts
whoosh(40.15, 0.3, 300, 5000, 0.09, 23); [tick(40.3 + i * 0.25, 0.03, 3000 if i % 2 else 2600) for i in range(3)]; stampfx(T(12, 'refuses') - 0.05, 0.45); whoosh(T(12, 'refuses'), 1.2, 400, 4000, 0.04, 24)
# lines 13 to 15: the mechanism
whoosh(42.45, 0.4, 300, 6000, 0.1, 25); [tick(42.55 + i * 0.07, 0.025, 2400) for i in range(11)]; clang(T(13, 'hard') - 0.1, 0.09)
whoosh(45.35, 0.3, 300, 5000, 0.09, 26)
for i in range(60): blip(T(13, 'mussels') - 0.35 + (i / 60) * 1.4, 0.018, 700, 1500)
tick(T(13, 'mussels') - 0.05, 0.04, 1700); tick(T(13, 'oysters') - 0.05, 0.04, 1900)
whoosh(47.35, 0.3, 300, 5000, 0.09, 27); [tick(T(14, 'four') - 0.1 + i * 0.03, 0.03, 2400) for i in range(int((T(14, 'times') + 0.2 - T(14, 'four')) / 0.03))]; stampfx(T(14, 'times'), 0.3); chime(T(14, 'times') + 0.05, 0.05)
whoosh(50.1, 0.3, 300, 5000, 0.09, 28); [tick(50.3 + i * 0.17, 0.015, 3200 + (i % 3) * 200) for i in range(11)]
whoosh(52.25, 0.25, 300, 5000, 0.08, 29)
add(bnoise(1.6, 200, 2500, 33) * env(1.6, 0.1, 0.2), 52.35, 0.025); add(np.sin(2 * np.pi * 659 * tt(0.5)) * np.exp(-tt(0.5) * 5), 52.42, 0.05); add(np.sin(2 * np.pi * 523 * tt(0.7)) * np.exp(-tt(0.7) * 4), 52.72, 0.05)
[add(bnoise(0.05, 300, 2500, 50 + i) * np.exp(-tt(0.05) * 60), 52.55 + i * 0.16, 0.03) for i in range(9)]
whoosh(53.85, 0.5, 200, 4000, 0.12, 34); [blip(54.0 + i * 0.09, 0.02, 400, 1200) for i in range(10)]; tick(T(15, 'where') - 0.1, 0.04, 1600); tick(T(15, 'where') + 0.05, 0.04, 1900)
# line 16: the score
whoosh(56.4, 0.3, 300, 5000, 0.09, 35); chalk(57.0, 1.6, 0.04, 36)
# the end: route circle, stamp, then NEXT
[tick(LAST + 0.06 + i * 0.009, 0.02, 2400 + 20 * i) for i in range(48)]; stampfx(LAST + 0.48, 0.6); chime(LAST + 0.5, 0.06)
for i, nn in enumerate((72, 76, 79, 84)): add(pluck(mtof(nn), 1.6, 2.4), LAST + 0.5 + i * 0.09, 0.07)
add(pad([48, 52, 55, 60], 1.7, 0.1, 1.0), LAST + 0.45, 0.1); tick(LAST + 1.62, 0.06); chime(LAST + 1.65, 0.04)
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
