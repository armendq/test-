"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; DUR = 55.5; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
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
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def pad(notes, d, a=0.6, r=0.8): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.35 * np.sin(2 * np.pi * mtof(n + 12) * t + 1) + 0.2 * np.sin(2 * np.pi * mtof(n) * 1.004 * t) for n in notes) * env(d, a, r) / len(notes)
# ------------------------------------------------ music: 104 bpm, D minor, six sections
beat = 60 / 104; bar = 4 * beat
Dm, Bb, F, C, Gm, A = (62, 65, 69), (58, 62, 65), (53, 57, 60), (60, 64, 67), (55, 58, 62), (57, 61, 64)
prog = [Dm, Bb, F, C] * 2 + [Dm, Dm, Gm, A] + [Dm, Dm, Bb, Bb, Gm] + [F, C, Dm, Bb] + [Bb, C, Dm, Dm]
sect = [0] * 4 + [1] * 4 + [2] * 4 + [3] * 5 + [4] * 4 + [5] * 4
pat = [0, 1, 2, 1, 0, 2, 1, 2]
for b, (ch, sc) in enumerate(zip(prog, sect)):
    t0 = b * bar
    if t0 > DUR: break
    if sc in (0, 1, 4):
        lift = {0: 0.8, 1: 1.0, 4: 1.25}[sc]
        for e in range(8):
            if sc == 0 and e % 2 == 1 and b % 2 == 0: continue
            add(pluck(mtof(ch[pat[e]] + 12 + (12 if e == 5 else 0)), 0.7, 5.5), t0 + e * beat / 2, 0.075 * lift * (1.15 if e % 2 == 0 else 0.8), pan=0.25 * (1 if e % 2 else -1))
    if sc in (1, 4):
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t0 + bt * beat, 0.15)
        for e in range(8):
            if e % 2 == 1: add(bnoise(0.05, 5000, 11000, b * 8 + e) * np.exp(-tt(0.05) * 60), t0 + e * beat / 2, 0.028)
    if sc == 2:                                    # the turn: low pulse and a dark pad
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.5, 7.0, 0.3), t0 + bt * beat, 0.16); add(pluck(mtof(ch[2]), 0.3, 12), t0 + bt * beat + beat / 2, 0.05)
        add(pad([n - 12 for n in ch], bar + 0.4), t0, 0.07)
    if sc == 3:                                    # under water: slow, soft, no highs
        add(pad([n - 12 for n in ch], bar + 0.6, 0.9, 1.0), t0, 0.10)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3]), 1.4, 2.6, 0.1), t0 + e * beat / 2, 0.06)
    if sc == 4: add(pad(ch, bar + 0.4), t0, 0.06)
    if sc == 5: add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.11)
# ------------------------------------------------ effects
def blip(t, f0=600, f1=1000, g=0.12, d=0.07, pan=0): add(sweep(f0, f1, d), t, g, pan)
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.2, 3.6) for k in (1, 1.5, 2)), t, g)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def splash(t, g=0.22, seed=71, d=0.6): add(bnoise(d, 600, 7000, seed) * np.exp(-tt(d) * 6) * np.minimum(1, tt(d) / 0.01), t, g); add(sweep(420, 150, 0.16), t, g * 0.6)
def sea(t0, t1, g=0.035, seed=5):
    d = t1 - t0; x = bnoise(d, 150, 2600, seed) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.31 * tt(d)) ** 2) * env(d, 0.4, 0.5); add(x, t0, g, -0.2); add(np.roll(x, 3000), t0, g, 0.2)
def roar(t0, t1, g=0.2, seed=9, peak=0.7):
    d = t1 - t0; t = tt(d); e = np.minimum(1, (t / (d * peak)) ** 1.8) * np.minimum(1, ((d - t) / (d * (1 - peak) + 1e-6)) ** 0.7); x = bnoise(d, 60, 1500, seed) * (1 + 0.35 * np.sin(2 * np.pi * 17 * t)) + 0.5 * bnoise(d, 1500, 6000, seed + 1) * (np.random.default_rng(seed).random(len(t)) > 0.6)
    add(x * e, t0, g)
def drone(t0, t1, f=55, g=0.05): d = t1 - t0; t = tt(d); add((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 0.3) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t)) * env(d, 0.5, 0.6), t0, g)
def bubbles(t0, t1, n, seed=3, g=0.05):
    r = np.random.default_rng(seed)
    for _ in range(n): f = 500 + r.random() * 900; blip(t0 + r.random() * (t1 - t0), f, f * 1.6, g * (0.5 + r.random()), 0.05 + r.random() * 0.05, pan=r.random() - 0.5)
# opening: the pin falls, lands, the camera dives, the traveler goes overboard
add(sweep(1500, 520, 1.15, shape=1.6), 0.05, 0.05); thunk(1.22, 0.34); ding(1.24, 0.13)
whoosh(1.36, 0.6, g=0.22, seed=2); add(sweep(420, 980, 0.28), 2.06, 0.07); splash(2.5, 0.26); blip(2.86, 300, 760, 0.12, 0.12); ding(T(1, 'astronauts'), 0.10, 1760)
for a, b in ((1.95, 8.5), (13.85, 21.62), (27.4, 29.9), (49.35, 55.5)): sea(a, b, seed=int(a * 7))
blip(T(2, 'point'), 500, 900, 0.14, 0.09); ding(T(2, 'point') + 0.02, 0.07); blip(T(2, 'farthest'), 700, 1100, 0.1)
for i in range(3): add(sweep(500, 1500, 0.3), T(3, 'closest') + i * 0.22, 0.05, pan=(i - 1) * 0.5)
ding(T(3, 'almost'), 0.12, 1046.5); blip(T(3, 'nobody'), 900, 500, 0.12, 0.12)
add(sweep(600, 1400, 0.45), T(4, 'overhead'), 0.05); blip(T(4, 'overhead') + 0.3, 700, 1100, 0.1); blip(T(4, 'closer'), 600, 1000, 0.1); blip(T(4, 'anyone'), 800, 1200, 0.1)
for k in range(3): blip(T(5, 'place') - 0.15 + k * 0.33, 880, 880, 0.07, 0.11); blip(T(5, 'place') - 0.15 + k * 0.33 + 0.12, 660, 660, 0.07, 0.11)
# orbit: a dead craft, the city it must not hit, the aim
drone(21.62, 25.76, 55, 0.06); add(sweep(520, 110, 0.7, shape=0.7), T(6, 'dead') - 0.02, 0.08); blip(T(6, 'orbit') - 0.5, 600, 900, 0.08)
for k in range(2): add(np.sign(np.sin(2 * np.pi * 150 * tt(0.2))) * np.hanning(int(SR * 0.2)), T(6, 'city') - 0.05 + k * 0.24, 0.07)
ts = 25.9
for k in range(9): blip(ts, 1200, 1200, 0.06, 0.05); ts += 0.16 * (0.86 ** k)
thunk(T(7, 'here'), 0.26); ding(T(7, 'here'), 0.13, 1568)
# re-entry, plunge, seabed
roar(27.42, 29.3, 0.2, 9, 0.75); add(bnoise(0.25, 800, 6000, 31) * np.exp(-tt(0.25) * 14), T(8, 'burns') + 0.12, 0.16); splash(29.2, 0.3, 72, 0.8)
whoosh(29.35, 1.0, 80, 900, 0.2, 5, rise=False); bubbles(29.5, 31.0, 14, 4, 0.06)
drone(30.0, 39.8, 46, 0.055); add(bnoise(9.8, 50, 260, 12) * env(9.8, 0.6, 0.8), 30.0, 0.05); bubbles(31.0, 39.3, 26, 6, 0.035)
for i in range(3): thunk(31.05 + i * 0.1, 0.16)
ct = T(9, 'more') + 0.1; n = 0
while ct < T(9, 'spacecraft') + 0.5: add(np.sin(2 * np.pi * 1900 * tt(0.014)) * np.hanning(int(SR * 0.014)), ct, 0.045); ct += 0.045 + n * 0.0012; n += 1
ding(T(9, 'spacecraft') + 0.5, 0.12, 1318.5); blip(T(9, 'since'), 600, 1000, 0.1)
add(sweep(160, 60, 0.6, 5), T(9, 'russian') - 0.1, 0.22); ding(T(9, 'russian') - 0.08, 0.1, 987.8)
# up to the station, the plan, the burn
whoosh(39.0, 1.1, 200, 5000, 0.2, 8); drone(40.1, 49.3, 73.4, 0.04); ding(T(10, 'biggest') + 0.7, 0.09, 1760)
blip(T(11, 'after'), 500, 900, 0.12, 0.09); thunk(T(11, 'steer') + 0.3, 0.2); blip(T(11, 'big'), 700, 1100, 0.1); blip(T(11, 'football'), 600, 1000, 0.1)
d = 49.3 - (T(11, 'toward') - 0.2); add(bnoise(d, 180, 2400, 21) * (1 + 0.4 * np.sin(2 * np.pi * 23 * tt(d))) * env(d, 0.25, 0.2), T(11, 'toward') - 0.2, 0.09); blip(T(11, 'empty'), 800, 1200, 0.1)
# finale
thunk(49.35, 0.2); roar(49.5, 53.6, 0.24, 15, 0.9); add(sweep(95, 34, 1.5, 2.2), 53.5, 0.5); add(bnoise(1.6, 200, 3000, 41) * np.exp(-tt(1.6) * 2.5), 53.5, 0.12); ding(53.78, 0.11, 1174.7); ding(54.0, 0.08, 1760)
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
