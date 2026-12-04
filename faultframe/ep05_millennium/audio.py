"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Fault Frame 5, the Millennium Bridge. All sound is synthesized here."""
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
# ------------------------------------------------ music: a soft low bed in A minor (ep 3 D minor, ep 4 E minor); at "Here is why" (line 10) the investigation arpeggio comes in
bpm = 96; beat = 60 / bpm; bar = 4 * beat
turn = CUT(10)
prog1 = [(45, 48, 52), (41, 45, 48), (38, 41, 45), (40, 44, 47)]          # Am F Dm E
prog2 = [(45, 48, 52), (48, 52, 55), (38, 41, 45), (40, 44, 47)]          # Am C Dm E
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
# shot cuts
for l in range(2, len(TM['lines']) + 1): whoosh(CUT(l) - 0.15, 0.3, 300, 5500, 0.08, 10 + l)
# 1: the deck swinging under the crowd (film.js: period 1.7 s, phase 1.2), tag pops at 1.2 and 2.4, the arrow grows at 3.6
creaks(0.0, CUT(2), 1.7, 1.2, 0.10, 0.13, 82, 1); popt(1.2); popt(2.4, 0.06); add(sweep(260, 520, 0.4), 3.6, 0.06); thunk(3.62, 0.14)
for i in range(9): step(0.25 + i * 0.52, 0.03, pan=0.4 * (-1) ** i)
# 2: three groups step on (5.85, 7.45, 8.85): steps, the needle climbs, the swing gets harder
creaks(CUT(2), CUT(3), 1.7, 1.2, 0.10, 0.17, 82, 20)
for gi, ts in enumerate((5.85, 7.45, 8.85)):
    for i in range(6): step(ts - 0.5 + i * 0.18, 0.05, pan=0.3)
    beep(ts + 0.1, 520 + gi * 130, 0.16, 0.05); tick(ts + 0.1, 0.05)
popt(T(2, 'more') - 0.05); popt(8.3, 0.05)
# 3: footsteps straight down, the tick on "behaves"
for i in range(11): step(CUT(3) + 0.25 + i * 0.4, 0.07, f=120)
thunk(CUT(3) + 0.12, 0.2); ping(T(3, 'behaves') - 0.1, 0.06); tick(T(3, 'behaves') - 0.1, 0.07, 1800)
# 4: steps with a sideways flick, a low empty tone on "no"
for i in range(10): step(CUT(4) + 0.2 + i * 0.36, 0.05, pan=0.5 * (-1) ** i); tick(CUT(4) + 0.24 + i * 0.36, 0.025, 1500 + 300 * (i % 2))
thunk(CUT(4) + 0.12, 0.2); beep(T(4, 'no') - 0.08, 233, 0.34, 0.07); beep(T(4, 'no') + 0.2, 220, 0.4, 0.06)
# 5: the film runs; the road bridge sways (period 1.43 s, phase 0.6)
projector(CUT(5), CUT(6) - CUT(5), 0.045); whoosh(CUT(5), 0.5, 500, 5000, 0.08, 51); creaks(CUT(5) + 0.6, CUT(6), 1.43, 0.6, 0.07, 0.07, 70, 50)
popt(T(5, 'in') - 0.1); popt(T(5, 'filmed') - 0.1, 0.06)
# 6: the film still runs, the link ticks out and breaks off
projector(CUT(6), CUT(7) - CUT(6), 0.025)
for i in range(6): tick(CUT(6) + 0.3 + i * 0.1, 0.05, 1500 + i * 120)
tb = T(6, 'never') - 0.05; add(sweep(620, 180, 0.55, 3), tb + 0.05, 0.07)
for i in range(3): tick(tb + 0.25 + i * 0.09, 0.035, 900 - i * 150)
popt(tb + 0.05, 0.06); popt(T(6, 'known') - 0.1, 0.06)
# 7: the last walkers leave, the swing dies, the far barrier and the near barrier close (clunks at 29.45 and 30.2)
creaks(CUT(7), CUT(7) + 2.0, 1.7, 0.4, 0.09, 0.0, 82, 70)
for i in range(8): step(CUT(7) + 0.1 + i * 0.17, 0.06 * (1 - i / 10), pan=-0.2)
clunk(29.45, 0.2); whoosh(29.8, 0.4, 200, 2500, 0.08, 71); clunk(30.2, 0.42); popt(T(7, 'after') - 0.1, 0.06)
# 8: the test group walks on, the first two sensors answer as its front row passes them
for i in range(18): step(CUT(8) + 0.5 + i * 0.165, 0.045, pan=0.25 * (-1) ** i)
for tb8 in (33.66, 34.86): beep(tb8, 1568, 0.07, 0.045); beep(tb8 + 0.09, 2093, 0.07, 0.035)
popt(T(8, 'test') - 0.1, 0.06)
# 9: walkers are added, nothing; with enough, the swing takes off (period 1.5 s from "enough")
te = T(9, 'enough')
for i in range(12): tick(CUT(9) + 0.3 + i * 0.2, 0.035, 1300 + i * 40)
thunk(CUT(9) + 0.08, 0.18); ping(te - 0.1, 0.05); add(sweep(180, 720, 1.7, 0, 1.6), te + 0.05, 0.07)
k = 0
while te + 0.375 + k * 0.75 < CUT(10): tc = te + 0.375 + k * 0.75; creak(tc - 0.3, 0.6, 0.04 + 0.05 * k, 82 * (1.12 if k % 2 else 1), 90 + k, pan=0.35 * (-1) ** k); k += 1
# 10: one walker, every footfall (film.js W10: 0.6 s per step, phase 0.25); from "every" each one also flicks sideways
k = 0
while True:
    tf = CUT(10) + 0.6 * (k + 0.25)
    if tf > CUT(11) - 0.05: break
    side = -1 if k % 2 == 0 else 1; step(tf, 0.11, pan=0.45 * -side, f=130)
    if tf >= T(10, 'every') - 0.25: whoosh(tf + 0.01, 0.2, 600, 5000, 0.07, 100 + k); tick(tf + 0.2, 0.05, 1700 if side < 0 else 2100)
    k += 1
# 11: five walkers at their own rhythms, the deck sliding (period 1.9 s, phase -0.5 from the cut), the sum growing
for wi, (Tw, ph) in enumerate(((0.5, 0.77), (0.64, 0.77), (0.57, 0.94), (0.71, 0.62), (0.6, 0.98))):
    k = 0
    while True:
        tf = CUT(11) + Tw * (k + 0.5 - ph)
        if tf > CUT(12) - 0.05: break
        if tf > CUT(11): step(tf, 0.055, pan=(-0.5, 0.5, 0.0, 0.5, -0.5)[wi], f=120 + wi * 14)
        k += 1
creaks(CUT(11), CUT(12), 1.9, -0.5, 0.06, 0.12, 82, 110, ref=CUT(11))
add(sweep(160, 420, CUT(12) - CUT(11) - 0.6, 0, 1.3), CUT(11) + 0.4, 0.035); popt(T(11, 'balance') - 0.1); popt(47.5, 0.05)
# 12: two bridges (period 1.6 s): the upper crowd lands together every 0.8 s, the lower one scattered; both swing wider
k = 0
while True:
    tf = CUT(12) + 0.8 * (k + 0.25)
    if tf > CUT(13) - 0.05: break
    step(tf, 0.10 + 0.01 * k, pan=-0.3, f=140); step(tf + 0.012, 0.07, pan=-0.3, f=165); k += 1
r = np.random.default_rng(12)
for i in range(30): step(CUT(12) + 0.2 + r.uniform(0, CUT(13) - CUT(12) - 0.4), 0.04, pan=0.4, f=110 + r.uniform(0, 60))
creaks(CUT(12), CUT(13), 1.6, 0.0, 0.05, 0.16, 82, 130, ref=CUT(12))
popt(CUT(12) + 0.1, 0.06); popt(CUT(12) + 0.45, 0.06); popt(T(12, 'harder') - 0.1)
# 13: calm; the swing fades, the dampers come in, the deck is still
td = T(13, 'stay') - 0.25
creaks(CUT(13), td - 0.3, 1.8, 0.3, 0.06, 0.0, 82, 150)
for i in range(4): thunk(td + i * 0.07, 0.16)
add(sweep(900, 300, 0.5, 3), td, 0.05); ping(T(13, 'upright'), 0.06); popt(td + 0.1, 0.06)
# end card: the stamp hit, the counter, the next card
e0 = END; thunk(e0 + 0.05, 0.6); add(bnoise(0.4, 100, 1500, 71) * np.exp(-tt(0.4) * 9), e0 + 0.05, 0.25); tick(e0 + 1.6, 0.07); beep(e0 + 1.62, 1760, 0.12, 0.06)
whoosh(e0 + 1.4, 0.4, 300, 6000, 0.1, 72)
for i, nn in enumerate((57, 60, 64, 69, 72)): add(pluck(mtof(nn), 1.6, 2.4), e0 + 0.1 + i * 0.09, 0.07)
add(pad([33, 45, 52, 57], DUR - e0, 0.1, 1.2), e0 + 0.05, 0.12)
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
