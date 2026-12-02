"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Fault Frame 3. All sound is synthesized here."""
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
# ------------------------------------------------ music: a cold pulse in D minor; at "The fault" it turns into an investigation arpeggio
bpm = 104; beat = 60 / bpm; bar = 4 * beat
turn = T(12, 'the') - 0.1          # the mechanism (line 12, "The fault") turns the pulse into the investigation arpeggio
prog1 = [(50, 53, 57), (46, 50, 53), (48, 52, 55), (45, 49, 52)]          # Dm Bb C A
prog2 = [(50, 53, 57), (53, 57, 60), (46, 50, 53), (45, 49, 52)]          # Dm F Bb A
END = TM['end']
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = (prog1 if t0 < turn else prog2)[b % 4]
    if t0 < END: add(pad([n - 12 for n in ch], min(bar + 0.6, END - t0 + 0.4), 0.6, 0.8), t0, 0.07)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        bass = mtof(ch[0] - 24); x = saw(bass, 0.22) * env(0.22, 0.005, 0.12); x = sosfilt(butter(2, 500, 'lp', fs=SR, output='sos'), x)
        add(x, te, 0.10 if e % 2 == 0 else 0.06)
        if te >= turn: add(pluck(mtof(ch[[0, 1, 2, 1][e % 4]] + 12), 0.4, 7.0), te, 0.05, pan=0.3 if e % 2 else -0.3)
        elif e % 4 == 2: add(bnoise(0.03, 5000, 12000, b * 8 + e) * np.exp(-tt(0.03) * 120), te, 0.03)
# ------------------------------------------------ effects
def thunk(t, g=0.3): add(sweep(150, 50, 0.2, 12), t, g); add(bnoise(0.05, 200, 2000, int(t * 100)) * np.exp(-tt(0.05) * 70), t, g * 0.5)
def whoosh(t, d, lo=300, hi=7000, g=0.14, seed=1): x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def tick(t, g=0.05, f=2200): add(np.sin(2 * np.pi * f * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def beep(t, f=1200, d=0.09, g=0.06): add(np.sin(2 * np.pi * f * tt(d)) * env(d, 0.005, 0.02), t, g)
def ping(t, g=0.08): add(np.sin(2 * np.pi * 1760 * tt(1.6)) * np.exp(-tt(1.6) * 3.2), t, g); add(np.sin(2 * np.pi * 2640 * tt(1.0)) * np.exp(-tt(1.0) * 5), t, g * 0.3)
def puffs(t, g=0.07, seed=0): add(bnoise(0.16, 600, 6000, seed) * np.exp(-tt(0.16) * 22), t, g)
def printer(t, d, g=0.05):
    x = np.zeros(int(SR * d)); r = np.random.default_rng(int(t * 10))
    for k in range(int(d * 38)): i = int(k / 38 * SR) + int(r.integers(0, 300)); x[i:i + 260] += r.standard_normal(min(260, len(x) - i)) * np.exp(-np.arange(min(260, len(x) - i)) / 30)
    add(sosfilt(butter(2, [800, 6000], 'bandpass', fs=SR, output='sos'), x), t, g)
def rumble(t, d, g=0.12, seed=9): x = bnoise(d, 30, 260, seed) * env(d, 0.15, 0.6); add(x, t, g); add(bnoise(d, 400, 2400, seed + 1) * env(d, 0.1, 0.5) * 0.3, t, g)
# shot cuts (film.js cuts 0.12 s before each line start)
L0 = lambda l: TM['lines'][l - 1]['t0']
for l in range(2, len(TM['lines']) + 1): whoosh(L0(l) - 0.15 + (0.32 if l == 12 else 0), 0.3, 300, 5500, 0.09, 10 + l)   # film.js holds the runway 0.32 s into line 12
def scratch(t, d, g=0.035): printer(t, d, g)                      # pencil on paper
def slide(t, g=0.07, seed=40): add(bnoise(0.35, 900, 7000, seed) * env(0.35, 0.05, 0.2), t, g)
# 1: hum over the bench, a ping on the check mark, a low tick on "dry"
add(bnoise(4.5, 40, 300, 2) * env(4.5, 0.4, 1.0), 0.0, 0.05); ping(0.05, 0.06); tick(T(1, 'dry') - 0.05, 0.05, 1400)
# 2: date tick, panel buzz on "blank"
tick(T(2, '143'), 0.04, 2600); [beep(T(2, 'blank') - 0.05 + i * 0.2, 220, 0.14, 0.05) for i in range(2)]
# 3: the needed line
tick(T(3, '22300'), 0.06, 2400); add(sweep(300, 900, 0.8) * 0.4, T(3, 'needs'), 0.04)
# 4: two sticks slide out, the table prints
slide(T(4, 'sticks') - 0.1, 0.06, 41); slide(T(4, 'sticks') + 0.15, 0.05, 42); tick(T(4, 'centimetres') - 0.25, 0.05, 2200); tick(T(4, 'centimetres'), 0.05, 2000); printer(T(4, 'table') - 0.2, 0.9, 0.04)
# 5: the slip slides in, the pencil writes, a tick on 1.77
slide(T(5, 'fuellers') - 0.3, 0.07, 43); scratch(T(5, 'multiply') - 0.2, T(5, '177') - T(5, 'multiply') + 0.6); tick(T(5, '177'), 0.07, 1800)
# 6: "kg" is written, the lower lines, a stamp-like thunk on 5,000
scratch(T(6, 'kilograms') - 0.2, 0.5); scratch(T(6, 'they') - 0.4, 0.9); thunk(T(6, '5000') - 0.05, 0.25)
# 7: the flight computer turns, a ping on "accurate"
[tick(L0(7) + 0.1 + i * 0.12, 0.03, 3000) for i in range(10)]; ping(T(7, 'accurate') - 0.1, 0.08)
# 8: the rule card, the grounded stamp, the Ottawa recheck, NO ALARM
[beep(T(8, 'blank') + i * 0.15, 330, 0.1, 0.04) for i in range(3)]; thunk(T(8, 'grounded') - 0.1, 0.42); slide(T(8, 'ottawa') - 0.2, 0.06, 44); thunk(T(8, 'no') - 0.05, 0.35)
# 9: cruise rumble, two warning chimes, two engines spool down
rumble(L0(9) - 0.1, L0(10) - L0(9) + 0.2, 0.07); [beep(T(9, 'warnings') - 0.15 + i * 0.28, 880 if i % 2 == 0 else 660, 0.16, 0.06) for i in range(4)]
add(sweep(900, 120, 1.4, 1.2) * 0.6, T(9, 'both') - 0.1, 0.07); add(sweep(850, 100, 1.6, 1.0) * 0.6, T(9, 'stopped', 'engines') - 0.2, 0.08)
# 10: wind of the glide
add(bnoise(L0(11) - L0(10) + 0.3, 250, 2500, 45) * env(L0(11) - L0(10) + 0.3, 0.4, 0.5), L0(10) - 0.1, 0.06)
# 11: touchdown, the nose scrapes, it stops, a ping on "dies"
td = L0(11) + 0.35; thunk(td, 0.4); tc = T(11, 'folds', 'gear') - 0.25; ts = T(11, 'stops', 'short') + 0.2
add(bnoise(max(0.3, ts - tc), 800, 9000, 46) * env(max(0.3, ts - tc), 0.05, 0.3), tc, 0.09); thunk(tc + 0.05, 0.3); ping(T(11, 'no') - 0.05, 0.06)
# 12: the pound weight drops, the beam settles, ERROR FOUND
thunk(T(12, '177') + 0.3, 0.35); [tick(T(12, '177') + 0.45 + i * 0.07, 0.03, 2400) for i in range(4)]; thunk(T(12, 'pounds') - 0.05, 0.45)
# 13: a tick per lb tag, a low hit on kilograms
[tick(T(13, 'fleet') - 0.15 + i * 0.06, 0.04, 2600) for i in range(5)]; thunk(T(13, 'kilograms') - 0.15, 0.35); beep(T(13, 'kilograms') - 0.1, 330, 0.16, 0.05)
# 14: the kilogram weight drops, the bars, a falling sweep on "half"
thunk(T(14, '08') + 0.15, 0.32); add(sweep(700, 250, 1.0) * 0.5, T(14, 'half') - 0.05, 0.06)
# 15: the slip glows
add(np.sin(2 * np.pi * 440 * tt(2.4)) * env(2.4, 0.3, 0.8) * 0.3, L0(15), 0.03)
# end card
e0 = END; thunk(e0 + 0.05, 0.6); add(bnoise(0.4, 100, 1500, 71) * np.exp(-tt(0.4) * 9), e0 + 0.05, 0.25); tick(e0 + 1.6, 0.07); beep(e0 + 1.62, 1760, 0.12, 0.06)
whoosh(e0 + 1.4, 0.4, 300, 6000, 0.1, 72)
for i, nn in enumerate((62, 65, 69, 74, 77)): add(pluck(mtof(nn), 1.6, 2.4), e0 + 0.1 + i * 0.09, 0.07)
add(pad([38, 45, 50, 53], DUR - e0, 0.1, 1.2), e0 + 0.05, 0.12)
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
