"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). Animal Docket case 001. All sound is synthesized here."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 44100; TM = json.load(open('timing.json')); DUR = TM['dur']; NS = int(SR * DUR); buf = np.zeros((NS + SR, 2))
W = TM['w']; T = lambda l, w: W[f'{l}:{w}']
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
def harp(f, d=0.7, dec=5.0):                       # harpsichord-like pluck: bright, many partials, fast decay
    t = tt(d); s = sum((0.9 ** k) * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * dec * (1 + 0.35 * k)) for k in range(1, 9))
    return s * np.minimum(1, t / 0.002) / 3
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def organ(notes, d, a=0.4, r=0.6): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.5 * np.sin(2 * np.pi * mtof(n + 12) * t) + 0.25 * np.sin(2 * np.pi * mtof(n + 19) * t) for n in notes) * env(d, a, r) / (2 * len(notes))
# ------------------------------------------------ music: 104 bpm, D minor harpsichord. Court, valley, the old trial, the deal, troops, the pause, the record, the stamp.
beat = 60 / 104; bar = 4 * beat
Dm, Gm, A, F, C, Bb, A7 = (62, 65, 69), (55, 58, 62), (57, 61, 64), (53, 57, 60), (60, 64, 67), (58, 62, 65), (57, 61, 67)
SEC = [(0, 'court'), (11.4, 'valley'), (16.75, 'court'), (20.45, 'old'), (25.45, 'deal'), (34.9, 'troops'), (37.8, 'pause'), (39.2, 'court'), (42.2, 'valley'), (45.05, 'rules'), (50.85, 'record'), (59.1, 'end')]
prog = [Dm, Gm, A, Dm, F, C, Bb, A7]
def sec_at(t): s = SEC[0][1]; [s := n for (a, n) in SEC if t >= a]; return s
nb = int(DUR / bar) + 2; arp = [0, 2, 1, 2, 0, 2, 1, 2]
for b in range(nb):
    t0 = b * bar; ch = prog[b % len(prog)]
    for e in range(8):
        te = t0 + e * beat / 2; sc = sec_at(te)
        if te > DUR: break
        if sc in ('court', 'deal', 'valley', 'rules'):
            oct_ = 12 if sc in ('valley', 'deal') else 0
            add(harp(mtof(ch[arp[e]] + oct_), 0.5, 6.5), te, 0.07 * (1.15 if e % 2 == 0 else 0.8), pan=0.3 * (1 if e % 2 else -1))
            if e % 4 == 0: add(harp(mtof(ch[0] - 12), 0.9, 3.2), te, 0.12)
            if sc == 'rules' and e % 2 == 1: add(bnoise(0.04, 4000, 10000, b * 8 + e) * np.exp(-tt(0.04) * 70), te, 0.02)
        elif sc == 'old':
            if e == 0: add(organ([n - 12 for n in ch], bar + 0.4, 0.5, 0.7), te, 0.16)
        elif sc == 'troops':
            pass
        elif sc == 'record':
            if e in (0, 3, 6): add(harp(mtof(ch[e % 3] - 12), 1.4, 2.6), te, 0.07, pan=-0.2 if e == 3 else 0.2)
            if e == 0: add(organ([n - 24 for n in ch[:2]], bar + 0.3, 0.6, 0.8), te, 0.09)
# ------------------------------------------------ effects
def knock(t, g=0.3, f=180): add(sweep(f * 1.6, f, 0.09, 30), t, g); add(bnoise(0.05, 400, 3500, int(t * 97)) * np.exp(-tt(0.05) * 70), t, g * 0.6)
def gavel(t, g=0.42): knock(t, g, 160); add(bnoise(0.4, 150, 900, 3) * np.exp(-tt(0.4) * 12), t + 0.01, g * 0.25)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def chirp(t, g=0.05, f=2400, pan=0.0): add(sweep(f, f * 1.35, 0.05) * np.exp(-tt(0.05) * 30), t, g, pan); add(sweep(f * 1.1, f * 1.5, 0.04) * np.exp(-tt(0.04) * 30), t + 0.07, g * 0.8, pan)
def paper(t, d=0.35, g=0.1, seed=1): x = bnoise(d, 1500, 9000, seed) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 11 * tt(d)))) * env(d, 0.02, 0.1); add(x, t, g)
def bell(t, g=0.16, f=520):
    d = 2.6; s = sum(a * np.sin(2 * np.pi * f * r * tt(d)) * np.exp(-tt(d) * dk) for r, a, dk in ((1, 1, 1.4), (2.0, 0.6, 2.0), (2.4, 0.45, 2.6), (3.0, 0.3, 3.2), (4.2, 0.2, 4.0))); add(s * np.minimum(1, tt(d) / 0.003), t, g)
def whoosh(t, d, lo=300, hi=7000, g=0.18, seed=1):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** 1.6 * np.minimum(1, (d - tt(d)) / 0.08); add(x * e, t, g)
def snare(t, g=0.12): add(bnoise(0.12, 1500, 9000, int(t * 61)) * np.exp(-tt(0.12) * 35), t, g); add(sweep(220, 160, 0.06, 40), t, g * 0.8)
def crunch(t, g=0.08, seed=2): add(bnoise(0.06, 2000, 8000, seed) * np.exp(-tt(0.06) * 60) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 90 * tt(0.06)))), t, g)
def tick(t, g=0.05): add(np.sin(2 * np.pi * 2200 * tt(0.012)) * np.hanning(int(SR * 0.012)), t, g)
def ding(t, g=0.12, base=1318.5): add(sum(harp(base * k, 1.2, 3.6) for k in (1, 1.5)), t, g)
# frame 0: the gavel, the objection
gavel(0.0, 0.45); chirp(0.6, 0.04, 2600, -0.4); chirp(T(1, 'herb') + 0.1, 0.05, 2900, -0.3)
# line 2: village sues, beetles get a lawyer
paper(T(2, 'sued') - 0.1, 0.3, 0.1, 4); chirp(T(2, 'sued') + 0.15, 0.06, 3000, -0.5); chirp(T(2, 'sued') + 0.35, 0.05, 2500, -0.4); ding(T(2, 'lawyer'), 0.09, 1174.7)
# line 3: Genesis glows
add(organ([74, 78, 81], 1.6, 0.3, 0.9), T(3, 'genesis') - 0.25, 0.12); paper(9.35, 0.4, 0.06, 6)
# line 4: the valley, beetles munching
whoosh(11.0, 0.45, 300, 6000, 0.14, 2); bell(T(4, 'julien'), 0.06, 784)
for i in range(16): crunch(T(4, 'eating') - 0.2 + i * 0.09, 0.06, 10 + i)
# line 5: the petition unrolls, a bell for the curse
paper(T(5, 'curse') - 0.35, 0.5, 0.12, 7); bell(T(5, 'curse') + 0.05, 0.14, 440)
# line 6: 1545 prayers, the beetles fly off
bell(20.5, 0.09, 392); bell(T(6, 'prayers'), 0.09, 523)
fl = T(6, 'beetles') - 0.25; d = 1.6; add(bnoise(d, 150, 600, 9) * (0.6 + 0.4 * np.sin(2 * np.pi * 70 * tt(d))) * env(d, 0.2, 0.8), fl, 0.12)
# line 7: back, the field is fenced
d = 1.0; add(bnoise(d, 150, 600, 11) * (0.6 + 0.4 * np.sin(2 * np.pi * 70 * tt(d))) * env(d, 0.1, 0.5), 25.45, 0.12); chirp(T(7, 'back'), 0.07, 2700)
for i in range(4): knock(T(7, 'offers') + 0.15 + i * 0.32, 0.12, 300)
# line 8: writing, the seal, the refuge
paper(28.9, 0.5, 0.1, 13); add(bnoise(0.6, 3000, 9000, 14) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * tt(0.6)) ** 2) * env(0.6, 0.03, 0.1), 29.2, 0.04)
thunk(T(8, 'seal'), 0.4); ding(T(8, 'seal') + 0.02, 0.08, 987.8)
for i in range(6): add(sweep(110, 70, 0.08, 22), T(8, 'people') - 0.4 + i * 0.12, 0.08)
chirp(T(8, 'hide') + 0.1, 0.06, 2500, 0.3)
# line 9: troops march, then the pause
for i in range(12):
    tb = 34.9 + i * beat / 2
    if tb < 37.8: snare(tb, 0.13 if i % 2 == 0 else 0.08); add(sweep(90, 60, 0.12, 18), tb, 0.12 if i % 4 == 0 else 0.0)
for i in range(6): tick(37.85 + i * 0.25, 0.05)
whoosh(T(9, 'trial') - 0.4, 0.35, 400, 4000, 0.1, 5); knock(T(9, 'pauses') + 0.1, 0.25, 220)
# line 10: refusal, the grass, the spit
knock(T(10, 'refuse'), 0.18, 200)
for i in range(6): crunch(T(10, 'nothing') - 0.25 + i * 0.07, 0.05, 30 + i)
add(sweep(900, 300, 0.18, 10), T(10, 'grows') + 0.05, 0.08); chirp(T(10, 'there'), 0.06, 2200)
# line 11: experts walk the field
for i in range(8): add(sweep(110, 70, 0.08, 22), 42.4 + i * 0.32, 0.06)
# line 12: how to sue insects
paper(45.1, 0.35, 0.1, 15)
for wd, f in (('summons', 784), ('lawyer', 880), ('curse', 1046.5)): thunk(T(12, wd) - 0.08, 0.22); ding(T(12, wd) - 0.06, 0.07, f)
bell(T(12, 'curse') + 0.1, 0.08, 440)
# line 13: the record, the page flip, the holes
paper(50.9, 0.4, 0.08, 17); thunk(T(13, 'unknown') - 0.1, 0.24); paper(T(13, 'last') - 0.1, 0.55, 0.13, 18)
for i in range(5): crunch(T(13, 'destroyed') + i * 0.11, 0.05, 40 + i)
# line 14: the beetle chews its verdict
for i in range(10): crunch(T(14, 'eaten') - 0.2 + i * 0.1, 0.07, 50 + i)
chirp(58.3, 0.06, 2300)
# end: the stamp, the tally, the next case
thunk(59.12, 0.5); add(bnoise(0.3, 100, 1200, 21) * np.exp(-tt(0.3) * 10), 59.12, 0.25); gavel(59.13, 0.3)
tick(59.6, 0.06); tick(59.7, 0.06); ding(60.12, 0.12, 1318.5); whoosh(59.95, 0.4, 300, 6000, 0.14, 7)
for i, n in enumerate((62, 66, 69, 74)): add(harp(mtof(n), 1.6, 2.2), 60.1 + i * 0.12, 0.09)
add(organ([50, 57, 62, 66], 2.4, 0.3, 1.2), 60.15, 0.12)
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
