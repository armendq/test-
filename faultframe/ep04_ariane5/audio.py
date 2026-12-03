"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Fault Frame 4. All sound is synthesized here."""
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
# ------------------------------------------------ music: a cold pulse in E minor (ep 3 was D minor); at "The fault" (line 10) it turns into the investigation arpeggio
bpm = 100; beat = 60 / bpm; bar = 4 * beat
turn = T(10, 'the') - 0.1
prog1 = [(52, 55, 59), (48, 52, 55), (45, 48, 52), (47, 51, 54)]          # Em C Am B
prog2 = [(52, 55, 59), (55, 59, 62), (45, 48, 52), (47, 51, 54)]          # Em G Am B
END = TM['end']
for b in range(int(END / bar) + 1):
    t0 = b * bar; ch = (prog1 if t0 < turn else prog2)[b % 4]
    if t0 < END: add(pad([n - 12 for n in ch], min(bar + 0.6, END - t0 + 0.4), 0.6, 0.8), t0, 0.07)
    for e in range(8):
        te = t0 + e * beat / 2
        if te >= END - 0.05: break
        bass = mtof(ch[0] - 24); x = saw(bass, 0.22) * env(0.22, 0.005, 0.12); x = sosfilt(butter(2, 500, 'lp', fs=SR, output='sos'), x)
        add(x, te, 0.10 if e % 2 == 0 else 0.06)
        if te >= turn: add(pluck(mtof(ch[[2, 0, 1, 0][e % 4]] + 12), 0.4, 7.0), te, 0.05, pan=0.3 if e % 2 else -0.3)
        elif e % 4 == 0 and b % 2: add(bnoise(0.03, 5000, 12000, b * 8 + e) * np.exp(-tt(0.03) * 120), te + beat / 4, 0.03)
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
for l in range(2, len(TM['lines']) + 1): whoosh(L0(l) - 0.15, 0.3, 300, 5500, 0.09, 10 + l)
# 1: engines under the hook, a rising alarm as it starts to veer
rumble(0.0, L0(2) - 0.1, 0.16, 3); tick(T(1, 'nozzles') - 0.1, 0.06); whoosh(T(1, 'to') + 0.1, 0.3, 300, 4000, 0.08, 4); beep(T(1, 'tilt'), 660, 0.12, 0.05); beep(T(1, 'never'), 880, 0.14, 0.06); add(sweep(300, 900, 0.6), T(1, 'never') + 0.1, 0.05)
# 2: date tick, three boxes land
tick(T(2, 'maiden'), 0.06); thunk(T(2, 'twin') - 0.1, 0.2); thunk(T(2, 'twin') + 0.02, 0.2); thunk(T(2, 'twin') + 0.4, 0.16); ping(T(2, 'backup'), 0.05)
# 3: the rule card drops, a hard hit on "stop"
thunk(L0(3) + 0.15, 0.3); thunk(T(3, 'stop'), 0.36); tick(T(3, 'processor') + 0.2, 0.05)
# 4: four guards click on, three stay open, a low tone on "big"
for i in range(4): tick(T(4, 'guarded') + i * 0.12, 0.07, 1800 + i * 150)
for i in range(3): beep(T(4, 'rest') + i * 0.14, 300 - i * 30, 0.1, 0.06)
beep(T(4, 'big') - 0.3, 520, 0.2, 0.05)
# 5: a marker ticks along the timeline past lift-off
for i in range(10): tick(L0(5) + 0.4 + i * 0.38, 0.04, 1500)
beep(T(5, 'no'), 240, 0.3, 0.06)
# 6: the stamp
thunk(T(6, 'tested') + 0.15, 0.45); add(bnoise(0.3, 100, 1500, 61) * np.exp(-tt(0.3) * 10), T(6, 'tested') + 0.15, 0.2)
# 7: flight rumble, two units go dark
rumble(L0(7) - 0.1, L0(9) - L0(7) + 4.2, 0.13, 7); add(sweep(700, 120, 0.5, 4), T(7, 'stops') - 0.15, 0.12); add(sweep(700, 120, 0.5, 4), T(7, 'active') + 0.1, 0.14); beep(T(7, 'active') + 0.15, 1400, 0.1, 0.05)
# 8: the bit pattern, a wrong chime when it is read as flight data
for i in range(14): tick(T(8, 'diagnostic') - 0.1 + i * 0.16, 0.04, 2600 if i % 3 else 2000)
beep(T(8, 'reads') + 0.2, 392, 0.25, 0.07); beep(T(8, 'reads') + 0.45, 370, 0.3, 0.07)
# 9: nozzles slam over, alarms, the break-up
whoosh(T(9, 'swing') - 0.2, 0.5, 200, 3000, 0.14, 91); thunk(T(9, 'swing') + 0.35, 0.3)
for i in range(4): beep(T(9, 'veers') - 0.1 + i * 0.2, 1100, 0.1, 0.07)
tb = T(9, 'breaks') - 0.05; thunk(tb, 0.9); add(bnoise(1.6, 40, 2500, 93) * np.exp(-tt(1.6) * 2.6), tb, 0.5); add(bnoise(0.9, 1500, 9000, 94) * np.exp(-tt(0.9) * 5), tb + 0.05, 0.16)
# 10 to 12: the mechanism
ping(T(10, 'fault'), 0.07); add(sweep(200, 600, 1.2), T(10, 'number'), 0.04)
add(sweep(200, 420, 3.0), T(11, 'builds') - 0.2, 0.03); add(sweep(200, 1300, 3.0), T(11, 'builds') - 0.2, 0.04); ping(T(11, 'five'), 0.05)
for i in range(16): tick(L0(12) + 0.2 + i * 0.11, 0.03, 1200 + i * 60)
beep(T(12, 'too') - 0.1, 220, 0.4, 0.08); thunk(T(12, 'fails') - 0.1, 0.5); add(bnoise(0.3, 100, 1500, 121) * np.exp(-tt(0.3) * 10), T(12, 'fails') - 0.1, 0.2)
# 13 and 14: two power-downs a beat apart, the rule card lands, two soft "healthy" pings, the last hit
add(sweep(700, 120, 0.5, 4), T(13, 'split') - 0.1, 0.12); add(sweep(700, 120, 0.5, 4), T(13, 'apart') - 0.05, 0.12); thunk(T(13, 'obey') - 0.1, 0.3)
ping(T(14, 'healthy') - 0.1, 0.05); ping(T(14, 'healthy') + 0.05, 0.04); thunk(T(14, 'switched') - 0.2, 0.3)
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

