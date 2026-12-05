"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Fault Frame 6, the Vasa. All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR * 2, 2))
Wd = TM['w']
def T(l, *ws):                       # first of several possible words; a missing word falls to the middle of its line (and is reported)
    for w in ws:
        if f'{l}:{w}' in Wd: return Wd[f'{l}:{w}']
    L = TM['lines'][min(l, len(TM['lines'])) - 1]; print('audio: no word', l, ws); return (L['t0'] + L['t1']) / 2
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
L0 = lambda l: TM['lines'][l - 1]['t0']
CUT = lambda l: 0.0 if l <= 1 else L0(l) - 0.12          # film.js cuts 0.12 s before each line start
END = TM['end']
# ------------------------------------------------ music: a soft low bed in G minor (ep 3 D minor, ep 4 E minor, ep 5 A minor); at "Here's the fault" (line 14) the investigation arpeggio comes in
bpm = 96; beat = 60 / bpm; bar = 4 * beat
turn = CUT(14)
prog1 = [(43, 46, 50), (39, 43, 46), (36, 39, 43), (38, 42, 45)]          # Gm Eb Cm D
prog2 = [(43, 46, 50), (46, 50, 53), (36, 39, 43), (38, 42, 45)]          # Gm Bb Cm D
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = (prog1 if t0 < turn else prog2)[b % 4]
    if t0 < END: add(pad([n for n in ch], min(bar + 0.6, END - t0 + 0.4), 0.6, 0.8), t0, 0.075)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        bass = mtof(ch[0] - 12); x = saw(bass, 0.22) * env(0.22, 0.005, 0.12); x = sosfilt(butter(2, 420, 'lp', fs=SR, output='sos'), x)
        add(x, te, 0.085 if e % 2 == 0 else 0.045)
        if te >= turn: add(pluck(mtof(ch[[2, 0, 1, 0][e % 4]] + 24), 0.4, 7.0), te, 0.04, pan=0.3 if e % 2 else -0.3)
        elif e % 4 == 0 and b % 2: add(bnoise(0.03, 5000, 12000, b * 8 + e) * np.exp(-tt(0.03) * 120), te + beat / 4, 0.025)
# ------------------------------------------------ effects
def thunk(t, g=0.3): add(sweep(150, 50, 0.2, 12), t, g); add(bnoise(0.05, 200, 2000, int(t * 100)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.14, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def tick(t, g=0.05, f=2200): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def beep(t, f=1200, d=0.09, g=0.06): add(np.sin(2 * np.pi * f * tt(d)) * env(d, 0.005, 0.02), t, g)
def ping(t, g=0.08): add(np.sin(2 * np.pi * 1760 * tt(1.6)) * np.exp(-tt(1.6) * 3.2), t, g); add(np.sin(2 * np.pi * 2640 * tt(1.0)) * np.exp(-tt(1.0) * 5), t, g * 0.3)
def popt(t, g=0.07): add(sweep(520, 880, 0.07), t, g); tick(t + 0.05, g * 0.6, 2600)          # a paper tag pops
def step(t, g=0.06, pan=0.0, f=150): add(sweep(f, f * 0.45, 0.07, 22), t, g, pan); add(bnoise(0.025, 900, 3800, int(t * 1000) % 9973) * np.exp(-tt(0.025) * 160), t, g * 0.5, pan)       # a peg footstep
def creak(t, d=0.55, g=0.09, f=82, seed=0, pan=0.0):        # the deck swinging: a slow stick-slip groan
    tm = tt(d); fr = f * (1 + 0.22 * np.sin(np.pi * tm / d)) + 3 * np.sin(2 * np.pi * 9 * tm); ph = 2 * np.pi * np.cumsum(fr) / SR
    s = sum(((-1) ** (i + 1)) / i * np.sin(i * ph) for i in range(1, 16)); s = sosfilt(butter(2, [260, 1500], 'bandpass', fs=SR, output='sos'), s) + 0.25 * bnoise(d, 500, 2200, 300 + seed) * np.abs(np.sin(2 * np.pi * 14 * tm))
    add(s * np.sin(np.pi * tm / d) ** 1.5, t, g, pan)
def clunk(t, g=0.4): thunk(t, g); add(pluck(310, 0.5, 9.0, 5), t, g * 0.35); add(pluck(467, 0.35, 12.0, 4), t + 0.004, g * 0.2); add(bnoise(0.09, 1500, 7000, int(t * 77)) * np.exp(-tt(0.09) * 45), t, g * 0.25)       # a barrier closing
def projector(t, d, g=0.035):
    x = np.zeros(int(SR * d)); r = np.random.default_rng(int(t * 10))
    for k in range(int(d * 18)):
        i = int(k / 18 * SR) + int(r.integers(0, 120)); n = min(300, len(x) - i)
        if n > 0: x[i:i + n] += r.standard_normal(n) * np.exp(-np.arange(n) / 40)
    add(sosfilt(butter(2, [700, 5000], 'bandpass', fs=SR, output='sos'), x) * env(d, 0.2, 0.3), t, g)
def creaks(t0, t1, per, ph0, g0, g1, f=82, seed=0, ref=0.0):       # one creak at each extreme of the swing sin(2 pi (t - ref) / per + ph0) between t0 and t1, gain g0 to g1
    k = int(np.ceil((2 * np.pi * (t0 - ref) / per + ph0 - np.pi / 2) / np.pi))
    while True:
        te = ref + (np.pi / 2 + k * np.pi - ph0) * per / (2 * np.pi)
        if te > t1: break
        g = g0 + (g1 - g0) * (te - t0) / max(1e-6, t1 - t0)
        if g > 0.004: creak(te - 0.3, 0.6, g, f * (1.0 if k % 2 else 1.12), seed + k, pan=0.35 if k % 2 else -0.35)
        k += 1

def wind(t, d, g=0.12, lo=200, hi=2600, seed=3):
    x = bnoise(d, lo, hi, seed); tm = tt(d); e = np.sin(np.pi * tm / d) ** 1.5 * (0.75 + 0.25 * np.sin(2 * np.pi * 1.7 * tm)); add(x * e, t, g)
def splash(t, g=0.2, d=0.6, seed=5): add(bnoise(d, 400, 7000, seed) * np.exp(-tt(d) * 6) * np.minimum(1, tt(d) / 0.01), t, g)
def boom(t, g=0.5): add(sweep(95, 32, 0.9, 4), t, g); add(sosfilt(butter(2, 900, 'lp', fs=SR, output='sos'), bnoise(1.2, 30, 3000, 9)) * np.exp(-tt(1.2) * 4.5), t, g * 0.6)
def bubbles(t, d, g=0.05, seed=7):
    r = np.random.default_rng(seed)
    for i in range(int(d * 14)): f = r.uniform(280, 900); add(sweep(f, f * 1.6, 0.06), t + r.uniform(0, d), g * r.uniform(0.4, 1))
def rustle(t, g=0.06, seed=11): d = 0.28; add(bnoise(d, 1800, 9000, seed) * np.abs(np.sin(2 * np.pi * 11 * tt(d))) * env(d, 0.02, 0.1), t, g)
def pour(t, d, g=0.1, seed=13): x = bnoise(d, 250, 4500, seed); e = np.minimum(1, tt(d) / 0.4) * np.minimum(1, (d - tt(d)) / 0.5) * (0.8 + 0.2 * np.sin(2 * np.pi * 6 * tt(d))); add(x * e, t, g)
def knock(t, g=0.3): add(sweep(240, 90, 0.12, 25), t, g); add(bnoise(0.04, 500, 3000, int(t * 33)) * np.exp(-tt(0.04) * 90), t, g * 0.4)
CUTS = [CUT(2), CUT(3), CUT(4), CUT(6), CUT(7), CUT(8), CUT(9), CUT(10), CUT(11), CUT(12), CUT(14), T(16, 'thirty') - 0.15]
for i, c in enumerate(CUTS): whoosh(c - 0.15, 0.3, 300, 5500, 0.08, 10 + i)
TS = T(2, 'stop')
def test_sound(off, t_end, g=1.0):        # the crowd: running steps during each 0.85 s run, a thud and a deck creak at each rail (film.js crowdX)
    A0 = TS - 5.75; r = np.random.default_rng(int(off * 10) + 3)
    for k in range(-1, 6):
        Ak = A0 + 1.15 * k; t0 = Ak - 0.85
        for i in range(22):
            ts = off + t0 + r.uniform(0, 0.85)
            if 0 <= ts < t_end: step(ts, 0.035 * g, pan=r.uniform(-0.5, 0.5), f=r.uniform(130, 190))
        ta = off + Ak
        if 0 <= ta < t_end: thunk(ta, 0.16 * g * (0.6 + 0.08 * k)); creak(ta - 0.1, 0.7, 0.07 * g * (0.6 + 0.1 * k), 78 * (1.1 if k % 2 else 1), 40 + k, pan=0.3 if k % 2 else -0.3)
test_sound(0.0, CUT(3))
popt(1.2, 0.06); popt(2.4, 0.07)
thunk(TS - 0.05, 0.5); add(bnoise(0.3, 100, 1500, 21) * np.exp(-tt(0.3) * 10), TS - 0.05, 0.2); popt(T(2, 'capsize') - 0.15, 0.06)
for i in range(3): beep(CUT(2) + 0.95 + i * 0.12, 880, 0.05, 0.03)
creak(CUT(3) + 0.3, 1.2, 0.05, 70, 61)
for i in range(10): step(CUT(3) + 0.3 + i * 0.16, 0.03, pan=0.2, f=150)
popt(T(3, 'kings') - 0.12, 0.07); thunk(T(3, 'wants') - 0.1, 0.22); popt(T(3, 'wants') - 0.05, 0.05)
popt(T(4, 'master') - 0.1, 0.05); popt(T(4, 'admiral') - 0.15, 0.06); thunk(T(5, 'if') - 0.12, 0.18)
for i in range(4): add(bnoise(0.5, 300, 1200, 70 + i) * env(0.5, 0.2, 0.25), CUT(4) + 0.4 + i * 1.2, 0.015)
popt(CUT(6) + 0.1, 0.05); thunk(T(6, 'sail') - 0.1, 0.55); add(bnoise(0.35, 120, 1800, 31) * np.exp(-tt(0.35) * 9), T(6, 'sail') - 0.1, 0.22)
whoosh(T(6, 'anyway'), 0.4, 200, 2500, 0.07, 33); splash(T(6, 'anyway') + 0.45, 0.07, 0.4, 34)
whoosh(T(7, 'sails') - 0.3, 0.7, 200, 4000, 0.12, 41); add(bnoise(0.6, 150, 900, 42) * env(0.6, 0.05, 0.3), T(7, 'sails') + 0.2, 0.08)
boom(T(7, 'salute'), 0.42); popt(T(7, 'sunday') - 0.1, 0.05); popt(T(7, 'sails') + 0.1, 0.05); popt(T(7, 'salute') + 0.1, 0.04)
for i in range(6): add(bnoise(0.8, 200, 900, 50 + i) * env(0.8, 0.3, 0.4), CUT(7) + i * 0.7, 0.012)
wind(T(8, 'gust') - 0.25, 2.2, 0.16, 250, 3000, 81); creak(T(8, 'heels') - 0.1, 1.1, 0.1, 70, 82); creak(T(8, 'back') - 0.2, 1.0, 0.06, 64, 83)
popt(T(8, 'heels'), 0.05); popt(T(8, 'back'), 0.05)
wind(T(9, 'gust') - 0.2, 3.0, 0.24, 200, 3500, 91); creak(T(9, 'gust') + 0.3, 1.3, 0.14, 60, 92); pour(T(9, 'water') - 0.1, CUT(10) - T(9, 'water') + 1.0, 0.16, 93)
for i in range(6): splash(T(9, 'water') + i * 0.3, 0.06, 0.4, 94 + i)
beep(T(9, 'open') - 0.1, 660, 0.12, 0.06); beep(T(9, 'open') + 0.05, 520, 0.16, 0.06)
ts10 = T(10, 'sinks') - 0.1; add(sweep(70, 30, 3.0, 0.8), ts10, 0.3); add(sosfilt(butter(2, 500, 'lp', fs=SR, output='sos'), bnoise(3.0, 30, 2000, 101)) * env(3.0, 0.4, 1.4), ts10, 0.25); bubbles(ts10 + 0.5, 2.5, 0.04, 102)
popt(T(10, 'harbour') - 0.1, 0.06); popt(T(10, 'thirty') - 0.05, 0.04); popt(ts10 + 2.2, 0.04)
knock(CUT(11) + 0.15, 0.3); knock(CUT(11) + 0.45, 0.22); popt(T(11, 'inquest') - 0.1, 0.05); thunk(T(11, 'was') - 0.15, 0.22)
for i in range(7): tick(T(11, 'everyone') + i * 0.13, 0.04, 1500 + i * 90)
for i in range(int((CUT(14) - CUT(12)) / 2.3) + 1): creak(CUT(12) + 0.3 + i * 1.15, 0.6, 0.035, 90, 120 + i, pan=0.3 * (-1) ** i)
for w in (('crew', 'sober'), ('guns', 'lashed'), ('ballast', 'go')):
    rustle(T(12, w[0]) - 0.1, 0.06, len(w[0]) * 7 + 3); thunk(T(12, w[1]) + 0.02, 0.24); tick(T(12, w[1]) + 0.05, 0.05, 1900)
popt(T(12, 'deep'), 0.04); rustle(T(13, 'design') - 0.15, 0.06, 131); thunk(T(13, 'approved') + 0.02, 0.24); popt(T(13, 'ship') - 0.1, 0.04)
popt(T(14, 'tall') - 0.1, 0.07); beep(T(14, 'heavy') - 0.05, 196, 0.5, 0.06); ping(T(14, 'heavy') + 0.1, 0.05)
popt(T(15, 'little') - 0.1, 0.06); add(sweep(220, 520, 0.6), T(15, 'weight') - 0.1, 0.05)
wind(T(15, 'so') - 0.2, 1.8, 0.2, 200, 3200, 151); creak(T(15, 'so'), 1.0, 0.12, 62, 152); splash(T(15, 'so') + 0.75, 0.09, 0.6, 153)
beep(T(15, 'so') + 0.65, 660, 0.12, 0.05); beep(T(15, 'so') + 0.8, 520, 0.16, 0.05); popt(T(16, 'blamed') - 0.1, 0.06); knock(T(16, 'one') - 0.1, 0.25)
S16 = T(16, 'thirty') - 0.15
test_sound(S16, END + 3.0, 0.9); popt(S16 + 1.2, 0.05)
# end card: the stamp hit, the counter, the next card
e0 = END; thunk(e0 + 0.05, 0.6); add(bnoise(0.4, 100, 1500, 71) * np.exp(-tt(0.4) * 9), e0 + 0.05, 0.25); tick(e0 + 1.6, 0.07); beep(e0 + 1.62, 1760, 0.12, 0.06)
whoosh(e0 + 1.4, 0.4, 300, 6000, 0.1, 72)
for i, nn in enumerate((55, 58, 62, 67, 70)): add(pluck(mtof(nn), 1.6, 2.4), e0 + 0.1 + i * 0.09, 0.07)
add(pad([31, 43, 50, 55], DUR - e0, 0.1, 1.2), e0 + 0.05, 0.12)
bed = buf[:NS]; bed *= np.minimum(1, (DUR - np.arange(NS) / SR) / 0.5)[:, None]; bed /= max(1e-6, np.abs(bed).max()) / 0.8
sf.write('bed.wav', bed, SR)
v, vsr = sf.read('voice.wav'); v = resample_poly(v, SR, vsr); vo = np.zeros(NS); vo[:min(NS, len(v))] = v[:NS]
vo = sosfilt(butter(2, 70, 'hp', fs=SR, output='sos'), vo)
win = int(0.03 * SR); e = np.convolve(np.abs(vo), np.ones(win) / win, mode='same'); act = (e > 0.01).astype(float)
rel = int(0.3 * SR); sm = np.convolve(act, np.ones(rel) / rel, mode='same'); gain = 1.0 - 0.6 * np.clip(sm * 3, 0, 1)
bd = bed * gain[:, None]; m = act > 0.5
rb = np.sqrt(np.mean(bd[m] ** 2)); rv = np.sqrt(np.mean(vo[m] ** 2)); vo *= (rb * 3.6) / rv
mix = bd + vo[:, None]; mix *= 0.95 / np.abs(mix).max(); sf.write('mix.wav', mix, SR)
print('bed and mix ok', round(NS / SR, 2), 's', 'voice/bed rms ratio while speaking', round(float(np.sqrt(np.mean(vo[m] ** 2)) / rb), 2), '=', round(20 * np.log10(float(np.sqrt(np.mean(vo[m] ** 2)) / rb)), 1), 'dB')
