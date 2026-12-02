"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Where It Goes 16. All sound is synthesized here."""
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
# ------------------------------------------------ music: a light daylight pluck in C major; at the mechanism it lifts to F and G
bpm = 100; beat = 60 / bpm; bar = 4 * beat
turn = T(10, 'this') - 0.1
prog1 = [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)]          # C Am F G
prog2 = [(41, 45, 48), (43, 47, 50), (48, 52, 55), (45, 48, 52)]          # F G C Am
END = 61.0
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
def pour(t, d, g=0.05, seed=7):            # liquid glug: band noise with a slow bubbling wobble
    x = bnoise(d, 300, 2500, seed) * env(d, 0.15, 0.3) * (0.55 + 0.45 * np.sin(2 * np.pi * 7.5 * tt(d)) ** 2); add(x, t, g)
def drip(t, g=0.05): add(sweep(1400, 700, 0.08, 30), t, g)
def boing(t, g=0.07): add(sweep(250, 700, 0.35, 6), t, g)
def clink(t, g=0.05, f=3200): add(np.sin(2 * np.pi * f * tt(0.25)) * np.exp(-tt(0.25) * 18) + 0.5 * np.sin(2 * np.pi * f * 1.51 * tt(0.25)) * np.exp(-tt(0.25) * 22), t, g)
def scribble(t, d, g=0.04, seed=9): add(bnoise(d, 2500, 8000, seed) * env(d, 0.02, 0.05) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 6 * tt(d)))), t, g)
def beep(t, g=0.03, f=1320): add(np.sin(2 * np.pi * f * tt(0.07)) * env(0.07, 0.005, 0.03), t, g)
# line 1 and 2: the dock, the pour
add(bnoise(9.0, 60, 500, 2) * env(9.0, 0.3, 0.8), 0.0, 0.025); tick(0.05, 0.05, 1800)
pour(0.0, T(2, 'ruining') - 0.1, 0.06, 3); [drip(0.4 + i * 0.37, 0.035) for i in range(int((T(2, 'ruining') - 0.6) / 0.37))]
whoosh(3.87, 0.3, 300, 6000, 0.1, 2); tick(T(2, 'france'), 0.05, 1600); chime(T(2, 'good') - 0.05, 0.05); stampfx(T(2, 'legal') - 0.05, 0.4)
# line 3: the street of bins, the report, the van
whoosh(8.9, 0.3, 300, 6000, 0.1, 4); rustle(T(3, 'report') - 0.1, 0.4, 0.06, 5); stampfx(T(3, 'frequent') - 0.03, 0.45)
add(bnoise(2.4, 50, 400, 6) * env(2.4, 0.4, 0.6), T(3, 'food') - 0.5, 0.08)
# lines 4 to 6: the councillor, the scroll, the count
whoosh(13.3, 0.3, 300, 6000, 0.1, 7); tick(T(4, 'councillor'), 0.04, 1700); whoosh(15.9, 0.25, 400, 6000, 0.07, 8)
rustle(T(5, 'every') - 0.3, 3.2, 0.045, 9); whoosh(19.3, 0.3, 300, 6000, 0.08, 10); [tick(T(6, 'over') + i * 0.07, 0.03, 2400) for i in range(int((T(6, 'sign') - T(6, 'over')) / 0.07))]
# line 7: the vote
whoosh(21.92, 0.35, 300, 6000, 0.1, 11); [beep(T(7, 'votes') - 0.1 + i * 0.09, 0.02, 1200 + (i % 5) * 60) for i in range(int((T(7, 'unanimous') - T(7, 'votes') + 0.3) / 0.09))]
stampfx(T(7, 'unanimous') - 0.03, 0.45); chime(T(7, 'unanimous') + 0.05, 0.06)
# line 8: the calendar, the ban
whoosh(25.7, 0.3, 300, 6000, 0.1, 12); [rustle(25.85 + i * 0.07, 0.06, 0.04, 20 + i) for i in range(3)]; stampfx(T(8, 'bans') - 0.03, 0.55); chime(T(8, 'still') - 0.05, 0.05)
# line 9: three stores
whoosh(31.24, 0.3, 300, 6000, 0.1, 13); stampfx(T(9, 'any') - 0.03, 0.25); stampfx(T(9, 'store') - 0.03, 0.28); stampfx(T(9, 'size') - 0.33, 0.32)
# line 10: the hop, the route
whoosh(33.31, 0.3, 300, 6000, 0.1, 14); boing(33.5, 0.08); thunk(34.6, 0.22); [tick(34.4 + i * 0.1, 0.025, 2400) for i in range(9)]
# line 11: the plan, the agreement, the crate
whoosh(35.22, 0.3, 300, 6000, 0.1, 15); tick(T(11, 'four'), 0.04, 1600); rustle(T(11, 'donation') - 0.15, 0.3, 0.05, 16); scribble(T(11, 'agreement'), 1.2, 0.04, 17)
add(bnoise(0.5, 100, 900, 18) * env(0.5, 0.05, 0.2), T(11, 'charity') - 0.5, 0.06); boing(T(11, 'charity') + 0.05, 0.06); thunk(T(11, 'charity') + 0.55, 0.15)
# line 12: loading, refusal, slip
whoosh(40.04, 0.3, 300, 6000, 0.1, 19); [thunk(41.0 + i * 0.5, 0.18) for i in range(3)]; stampfx(T(12, 'refuse') - 0.05, 0.3)
rustle(T(12, 'slip') - 0.15, 0.3, 0.05, 21); scribble(T(12, 'proves'), 0.9, 0.04, 22)
# line 13: the date
whoosh(44.34, 0.3, 300, 6000, 0.1, 23); tick(T(13, 'two'), 0.04, 2000); chime(T(13, 'left') - 0.05, 0.06)
# line 14: the tax cut, coins
whoosh(47.66, 0.3, 300, 6000, 0.1, 24); [clink(T(14, 'sixty') + 0.35 + i * 0.12, 0.045, 3000 + (i % 4) * 180) for i in range(12)]; stampfx(T(14, 'sixty') - 0.1, 0.25)
# line 15: the bars
whoosh(51.77, 0.3, 300, 6000, 0.1, 25); add(sweep(200, 600, 0.7) * 0.5, 51.9, 0.05); boing(T(15, 'rose') - 0.2, 0.06); add(sweep(250, 800, 1.2) * 0.5, T(15, 'warehouses') - 0.3, 0.05)
stampfx(T(15, 'quarter') - 0.03, 0.4); chime(T(15, 'quarter') + 0.05, 0.05)
# line 16: the balance, the end stamp
whoosh(57.0, 0.3, 300, 5000, 0.1, 26); add(sweep(180, 120, 1.2, 0.5) * 0.5, T(16, 'giving'), 0.05); thunk(T(16, 'pays') + 0.35, 0.25); [clink(T(16, 'pays') + 0.3 + i * 0.07, 0.035, 3400) for i in range(4)]
[tick(61.0 + i * 0.018, 0.02, 2400 + 20 * i) for i in range(50)]; stampfx(61.57, 0.6); chime(61.6, 0.06); tick(62.0, 0.06)
for i, nn in enumerate((72, 76, 79, 84)): add(pluck(mtof(nn), 1.6, 2.4), 61.6 + i * 0.09, 0.07)
add(pad([48, 52, 55, 60], 1.7, 0.1, 1.0), 61.55, 0.1)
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
