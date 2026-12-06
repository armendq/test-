"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Fault Frame 7, Genesis. All sound is synthesized here."""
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
# ------------------------------------------------ music: a soft low bed in B minor (ep 3 D minor, ep 4 E minor, ep 5 A minor, ep 6 G minor); at "Here's the fault" (line 12) the investigation arpeggio comes in
bpm = 96; beat = 60 / bpm; bar = 4 * beat
turn = CUT(12)
prog1 = [(47, 50, 54), (43, 47, 50), (40, 43, 47), (42, 46, 49)]          # Bm G Em F#
prog2 = [(47, 50, 54), (50, 54, 57), (40, 43, 47), (42, 46, 49)]          # Bm D Em F#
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
def knock(t, g=0.3): add(sweep(240, 90, 0.12, 25), t, g); add(bnoise(0.04, 500, 3000, int(t * 33)) * np.exp(-tt(0.04) * 90), t, g * 0.4)
def projector(t, d, g=0.035):
    x = np.zeros(int(SR * d)); r = np.random.default_rng(int(t * 10))
    for k in range(int(d * 18)):
        i = int(k / 18 * SR) + int(r.integers(0, 120)); n = min(300, len(x) - i)
        if n > 0: x[i:i + n] += r.standard_normal(n) * np.exp(-np.arange(n) / 40)
    add(sosfilt(butter(2, [700, 5000], 'bandpass', fs=SR, output='sos'), x) * env(d, 0.2, 0.3), t, g)
def wind(t, d, g=0.12, lo=200, hi=2600, seed=3):
    x = bnoise(d, lo, hi, seed); tm = tt(d); e = np.sin(np.pi * tm / d) ** 1.5 * (0.75 + 0.25 * np.sin(2 * np.pi * 1.7 * tm)); add(x * e, t, g)
def boom(t, g=0.5): add(sweep(95, 32, 0.9, 4), t, g); add(sosfilt(butter(2, 900, 'lp', fs=SR, output='sos'), bnoise(1.2, 30, 3000, 9)) * np.exp(-tt(1.2) * 4.5), t, g * 0.6)
def rustle(t, g=0.06, seed=11): d = 0.28; add(bnoise(d, 1800, 9000, seed) * np.abs(np.sin(2 * np.pi * 11 * tt(d))) * env(d, 0.02, 0.1), t, g)
def rotor(t, d, g=0.07, seed=5):          # the helicopter: low noise chopped by the blades
    if d <= 0.4: return
    x = bnoise(d, 55, 420, seed); tm = tt(d); chop = 0.35 + 0.65 * np.clip(np.sin(2 * np.pi * 8.2 * tm), 0, 1) ** 2; add(x * chop * env(d, 0.15, 0.3), t, g); add(bnoise(d, 900, 2600, seed + 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 16.4 * tm)) * env(d, 0.15, 0.3), t, g * 0.18)
def whistle(t, d, f0=1500, f1=520, g=0.035):   # something falling
    if d <= 0.6: return
    tm = tt(d); f = f0 + (f1 - f0) * (tm / d) ** 0.8; add(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.3, 0.25) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * tm)), t, g)
def roar(t, d, g=0.14, seed=17):          # entry: air tearing past
    x = sosfilt(butter(2, [80, 1800], 'bandpass', fs=SR, output='sos'), bnoise(d, 60, 2600, seed)); tm = tt(d); add(x * env(d, 0.25, 0.5) * (0.8 + 0.2 * np.sin(2 * np.pi * 3.1 * tm)), t, g)
def whir(t, d, f0, f1, g=0.05):           # the spin table motor
    if d <= 0.3: return
    tm = tt(d); f = f0 + (f1 - f0) * (tm / d); ph = 2 * np.pi * np.cumsum(f) / SR; add((np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * env(d, 0.1, 0.15), t, g)
CUTS = [CUT(2), CUT(3), CUT(4), CUT(5), CUT(6), T(6, 'someone') - 0.05, CUT(7), L0(8) - 0.12, CUT(10), CUT(11), CUT(12), CUT(13), CUT(14), T(15, 'the') - 0.15]
for i, c in enumerate(CUTS): whoosh(c - 0.15, 0.3, 300, 5500, 0.08, 10 + i)
# 1 to 3: the sky. The helicopter, the falling capsule, tags
rotor(0.0, CUT(4), 0.075, 5); whistle(0.1, CUT(3) - 0.2, 1500, 700, 0.03); wind(0.0, 4.0, 0.05, 300, 2200, 3)
popt(1.2, 0.06); popt(2.4, 0.07); popt(T(2, 'delicate') - 0.2, 0.06); ping(T(2, 'delicate') + 0.05, 0.03); popt(T(2, 'solar') - 0.1, 0.05); popt(T(2, 'three') - 0.1, 0.045)
popt(CUT(3) + 0.45, 0.05); add(sweep(300, 900, 0.9), CUT(3) + 0.5, 0.035); tick(CUT(3) + 1.45, 0.06, 1900); popt(T(3, 'tiny') - 0.25, 0.07); popt(T(3, 'tiny') + 0.1, 0.05)
# 4 and 5: the spin table speeds up, then the schedule slips and the test is cut
ts = T(4, 'spin') - 0.1; popt(CUT(4) + 0.15, 0.06); thunk(T(4, 'spin') - 0.2, 0.2); whir(ts, 1.5, 60, 240, 0.045); whir(ts + 1.4, CUT(5) + 0.05 - ts - 1.4, 240, 240, 0.04); popt(T(4, 'prove') - 0.1, 0.05)
td = CUT(5) + 0.05; te = T(5, 'cut') + 0.05; whir(td, te - td, 240, 35, 0.045)
for i in range(6): tick(CUT(5) + 0.1 + i * 0.22, 0.04, 1300 + 120 * i)
beep(CUT(5) + 1.0, 330, 0.25, 0.05); popt(T(5, 'slips') - 0.05, 0.05); thunk(T(5, 'cut') - 0.08, 0.6); add(bnoise(0.35, 100, 1500, 21) * np.exp(-tt(0.35) * 9), T(5, 'cut') - 0.08, 0.24)
# 6: the drawings are checked; someone lifts the box quickly by hand; the lamp
popt(CUT(6) + 0.2, 0.05); rustle(CUT(6) + 0.5, 0.06, 61); rustle(T(6, 'drawings'), 0.05, 62); thunk(T(6, 'are') + 0.02, 0.4); tick(T(6, 'are') + 0.07, 0.05, 1900)
popt(T(6, 'someone') + 0.1, 0.05)
for j in (T(6, 'lifts') - 0.05, T(6, 'quickly') + 0.12, T(6, 'connect') - 0.3): whoosh(j - 0.05, 0.22, 400, 4000, 0.09, int(j * 10)); beep(j + 0.1, 1320, 0.14, 0.055)
popt(T(6, 'connect') - 0.05, 0.06); ping(T(6, 'connect'), 0.04)
# 7: the review room
projector(CUT(7), CUT(10) - CUT(7), 0.03)
tick(CUT(7) + 0.12, 0.07, 900); popt(CUT(7) + 0.25, 0.05); thunk(L0(8) - 0.1, 0.3); popt(L0(8) - 0.05, 0.05); thunk(T(9, 'nobody') + 0.1, 0.22); popt(T(9, 'nobody') + 0.12, 0.05)
# 8: entry. The air, the timer that never starts, NOTHING
roar(CUT(10), CUT(11) - CUT(10) + 0.2, 0.15, 17); popt(CUT(10) + 0.2, 0.04); popt(T(10, 'air') - 0.1, 0.05); popt(T(10, 'slows') - 0.12, 0.06)
for i in range(int((T(10, 'nothing') - CUT(10) - 0.6) / 0.35) + 1): beep(CUT(10) + 0.6 + i * 0.35, 880, 0.06, 0.035)
thunk(T(10, 'nothing') - 0.06, 0.6); add(bnoise(0.4, 100, 1500, 23) * np.exp(-tt(0.4) * 9), T(10, 'nothing') - 0.06, 0.25); beep(T(10, 'nothing') + 0.05, 196, 0.5, 0.06)
# 9: it tumbles and strikes the desert
TI = T(11, 'desert') + 0.12; rotor(CUT(11), CUT(12) - CUT(11), 0.03, 7); whistle(CUT(11), TI - CUT(11), 1300, 380, 0.05); boom(TI, 0.6); add(bnoise(1.4, 200, 5000, 29) * np.exp(-tt(1.4) * 3.2) * np.minimum(1, tt(1.4) / 0.02), TI + 0.02, 0.16)
for i in range(7): tick(TI + 0.25 + i * 0.11, 0.03, 700 + i * 150)
popt(T(11, 'two') - 0.15, 0.07); popt(T(11, 'miles') - 0.05, 0.05)
# 10: the drawing
rustle(CUT(12) + 0.1, 0.06, 71); popt(T(12, 'drawing') - 0.1, 0.06); popt(T(12, 'every') - 0.1, 0.05); beep(T(12, 'upside') - 0.2, 660, 0.12, 0.06); beep(T(12, 'upside') - 0.05, 520, 0.18, 0.06); thunk(T(12, 'upside') + 0.2, 0.3); popt(T(12, 'down') + 0.25, 0.06)
# 11: the same switch inside the capsule
roar(CUT(13), CUT(14) - CUT(13) + 0.2, 0.09, 31); popt(CUT(13) + 0.15, 0.06); popt(T(13, 'slowing') - 0.05, 0.05); add(sweep(420, 180, 0.5), T(13, 'pushes') - 0.1, 0.05); thunk(T(13, 'pushes') + 0.42, 0.28)
beep(T(13, 'away') - 0.1, 196, 0.45, 0.06); popt(T(13, 'away') - 0.08, 0.05); popt(T(13, 'not') - 0.2, 0.05); add(sweep(180, 420, 0.5), T(13, 'not') + 0.05, 0.04); ping(T(13, 'not') + 0.6, 0.06)
# 12: the split
for j in (CUT(14) + 0.25, CUT(14) + 1.25, CUT(14) + 2.3, CUT(14) + 3.3): whoosh(j - 0.05, 0.22, 400, 4000, 0.06, int(j * 10)); beep(j + 0.1, 1320, 0.14, 0.04)
popt(CUT(14) + 0.1, 0.05); popt(T(14, 'checked') - 0.1, 0.06); popt(T(14, 'contact') + 0.25, 0.045); popt(T(14, 'cancelled') - 0.15, 0.05); thunk(T(14, 'cancelled') + 0.05, 0.55); add(bnoise(0.35, 100, 1500, 37) * np.exp(-tt(0.35) * 9), T(14, 'cancelled') + 0.05, 0.22); popt(T(14, 'direction') - 0.45, 0.06)
# 15: the loop, the helicopter still waits
S15 = T(15, 'the') - 0.15; rotor(S15, DUR - S15, 0.07, 9); whistle(S15 + 0.1, END - S15, 1500, 800, 0.028); popt(S15 + 1.2, 0.05); popt(T(15, 'never') - 0.1, 0.06); popt(S15 + 2.4, 0.05)
# end card: the stamp hit, the counter, the next card
e0 = END; thunk(e0 + 0.05, 0.6); add(bnoise(0.4, 100, 1500, 71) * np.exp(-tt(0.4) * 9), e0 + 0.05, 0.25); tick(e0 + 1.6, 0.07); beep(e0 + 1.62, 1760, 0.12, 0.06)
whoosh(e0 + 1.4, 0.4, 300, 6000, 0.1, 72)
for i, nn in enumerate((59, 62, 66, 71, 74)): add(pluck(mtof(nn), 1.6, 2.4), e0 + 0.1 + i * 0.09, 0.07)
add(pad([35, 47, 54, 59], DUR - e0, 0.1, 1.2), e0 + 0.05, 0.12)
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

