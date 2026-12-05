"""audio.py (Bell Rock 1807) -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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
def pluck(f, d=0.6, dec=6.0, bright=1.0):
    t = tt(d); s = np.sin(2 * np.pi * f * t) + 0.5 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 8) + 0.25 * bright * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)
    return s * np.exp(-t * dec) * np.minimum(1, t / 0.004)
def sweep(f0, f1, d, dec=0, shape=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** shape; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t))
    return s * np.exp(-t * dec) if dec else s
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def pad(notes, d, a=0.6, r=0.8): t = tt(d); return sum(np.sin(2 * np.pi * mtof(n) * t) + 0.35 * np.sin(2 * np.pi * mtof(n + 12) * t + 1) + 0.2 * np.sin(2 * np.pi * mtof(n) * 1.004 * t) for n in notes) * env(d, a, r) / len(notes)

# ------------------------------------------------ music: 84 bpm, D minor. The reef: a drone and a heartbeat under the hammers; the fear; the tide;
# near silence while the men count and the engineer cannot speak; D major when the boat comes out of the haze; the rule; the tower; the postcard.
L = TM['lines']; LT = lambda i: L[i - 1]['t0']
C_ = dict(open=0, tide=LT(2) - 0.12, seats=T(2, 'in') - 0.15, eng=LT(3) - 0.12, fear=LT(4) - 0.12, work=LT(5) - 0.15, forge=LT(6) - 0.12, hero=LT(7) - 0.15, dry=LT(9) - 0.15, pool=LT(10) - 0.12, shout=LT(11) - 0.15, pilot=LT(12) - 0.15, off=LT(14) - 0.15, rope=LT(15) - 0.15, rule=LT(16) - 0.15, tower=T(16, 'man') - 0.1, end=LT(17) - 0.12)
beat = 60 / 84; bar = 4 * beat
Dm, Bb, Gm, A, F, C, D, G, Bm, A7 = (50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52), (41, 45, 48), (48, 52, 55), (50, 54, 57), (43, 47, 50), (47, 50, 54), (45, 49, 55)
ORDER = ['tide', 'seats', 'eng', 'fear', 'work', 'forge', 'hero', 'dry', 'pool', 'shout', 'pilot', 'off', 'rope', 'rule', 'tower', 'end']
def section(t):
    for n, k_ in enumerate(ORDER):
        if t < C_[k_]: return n
    return len(ORDER)
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for b in range(int(DUR / bar) + 2):
    t0 = b * bar
    if t0 > DUR: break
    sc = section(t0 + 0.01)
    if sc <= 3:                                   # open, tide, seats: low drone and a heartbeat
        ch = [Dm, Dm, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.8, 0.6, 1.0), t0, 0.1)
        for bt in (0, 1.5, 2): add(sweep(70, 45, 0.22, 16), t0 + bt * beat, 0.2)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.03)
    elif sc in (4, 5, 6):                         # the fear, the work, the forge: the pulse quickens
        ch = [Dm, Gm, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.4, 0.8), t0, 0.08)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.3, 11, 0.6), t0 + e * beat / 2, 0.04 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(sweep(70, 45, 0.2, 16), t0 + bt * beat, 0.16)
    elif sc in (7, 8, 9):                         # the hero, the dry mouth, the pool: a held drone, almost nothing
        ch = [Dm, Bb, Gm, A][b % 4]; add(pad([ch[0] - 24, ch[0] - 12], bar + 1.0, 0.8, 1.2), t0, 0.08)
    elif sc in (10, 11, 12):                      # the boat, the pilot, every man off: D major arrives
        ch = [D, G, D, A][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.6, 0.3, 0.9), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.5, 7, 0.8), t0 + e * beat / 2, 0.05 * (1.2 if e % 2 == 0 else 0.8), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.6, 5.0, 0.3), t0 + bt * beat, 0.12 if bt % 2 == 0 else 0.07)
    elif sc in (13, 14):                          # the rope, the rule: tight and low
        ch = [Dm, C, Bb, A][b % 4]; add(pad([n - 12 for n in ch], bar + 0.4, 0.3, 0.6), t0, 0.08)
        for e in range(8): add(pluck(mtof(ch[0] + 12), 0.2, 16, 0.5), t0 + e * beat / 2, 0.035)
    else:                                         # the tower and the postcard: D major, bright
        ch = [D, G, Bm, G][b % 4]; add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.8, 4.5), t0 + e * beat / 2, 0.05, pan=0.25 * (1 if e % 2 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 1.1, 3.0, 0.2), t0 + bt * beat, 0.12)
# ------------------------------------------------ effects
def blip(t, f0=600, f1=1000, g=0.12, d=0.07, pan=0): add(sweep(f0, f1, d), t, g, pan)
def ding(t, g=0.14, base=1318.5): add(sum(pluck(base * k, 1.2, 3.6) for k in (1, 1.5, 2)), t, g)
def thunk(t, g=0.3): add(sweep(140, 55, 0.16, 14), t, g); add(bnoise(0.04, 200, 1800, int(t * 100)) * np.exp(-tt(0.04) * 80), t, g * 0.4)
def whoosh(t, d, lo=300, hi=7000, g=0.2, seed=1, rise=True):
    x = bnoise(d, lo, hi, seed); e = (tt(d) / d) ** (1.6 if rise else 0.6) * np.minimum(1, (d - tt(d)) / (0.08 if rise else d * 0.6)); add(x * e, t, g)
def step(t, g=0.1): add(sweep(110, 70, 0.09, 22), t, g); add(bnoise(0.03, 300, 1500, int(t * 31)) * np.exp(-tt(0.03) * 90), t, g * 0.3)
def paperflick(t, g=0.12): add(bnoise(0.16, 1800, 9000, int(t * 13)) * np.exp(-tt(0.16) * 22) * np.minimum(1, tt(0.16) / 0.01), t, g)
def shopbell(t, g=0.1): ding(t, g, 2093); ding(t + 0.11, g * 0.8, 2637)
def squeak(t, g=0.05): add(sweep(900, 1400, 0.25, shape=0.7) * (1 + 0.5 * np.sin(2 * np.pi * 40 * tt(0.25))), t, g)
def pop_(t, f=880, g=0.06): add(pluck(f, 0.18, 22, 0.4), t, g)
def clink(t, g=0.08): ding(t, g, 2637); ding(t + 0.05, g * 0.6, 3520)
def chop(t0, t1, g=0.06):                       # a helicopter rotor: band noise chopped at 16 Hz
    d = t1 - t0; x = bnoise(d, 120, 900, 77) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 16 * tt(d)))) * env(d, 0.3, 0.4); add(x, t0, g)

def rumble(t0, t1, g=0.08, seed=3): d = t1 - t0; add(bnoise(d, 28, 140, seed) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * tt(d))) * env(d, 0.4, 0.6), t0, g)
def crackle(t0, t1, g=0.03, seed=5):            # fire: sparse clicks through a bright band
    d = t1 - t0; r = np.random.default_rng(seed); x = np.zeros(int(SR * d))
    for _ in range(int(d * 26)): i = r.integers(0, len(x) - 400); x[i:i + 300] += bnoise(300 / SR, 1500, 9000, int(r.integers(1, 9999))) * np.exp(-np.arange(300) / 60) * r.uniform(0.3, 1)
    add(x * env(d, 0.3, 0.5), t0, g)
def sea(t0, t1, g=0.04, seed=9): d = t1 - t0; add(bnoise(d, 150, 1400, seed) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.23 * tt(d)) ** 2) * env(d, 0.5, 0.8), t0, g)
def hiss(t0, t1, g=0.035, seed=13): d = t1 - t0; add(bnoise(d, 2500, 11000, seed) * (0.8 + 0.2 * np.sin(2 * np.pi * 1.3 * tt(d))) * env(d, 0.3, 0.6), t0, g)
def wind(t0, t1, g=0.05, seed=17): d = t1 - t0; add(bnoise(d, 250, 1100, seed) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.31 * tt(d) + 1) ** 2) * env(d, 0.4, 0.7), t0, g)
def engine(t0, t1, g=0.05):                      # a diesel: a low saw chopped at 11 Hz
    d = t1 - t0; t = tt(d); x = (np.sign(np.sin(2 * np.pi * 58 * t)) * 0.5 + np.sin(2 * np.pi * 29 * t)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 11 * t))); add(sosfilt(butter(2, 500, 'lp', fs=SR, output='sos'), x) * env(d, 0.5, 0.6), t0, g)
def crash(t, g=0.1, d=0.9, seed=1): add(bnoise(d, 200, 5000, seed) * (tt(d) / d) ** 0.4 * np.exp(-tt(d) * 3.2), t, g)
def whistle(t, d=1.5, g=0.11):                  # a steam whistle: two reedy tones and a breath of steam
    x = sum(np.sin(2 * np.pi * f_ * tt(d) * (1 + 0.004 * np.sin(2 * np.pi * 5 * tt(d)))) / k_ for f_, k_ in ((466, 1), (622, 1.2), (932, 3), (1244, 4))) * env(d, 0.07, 0.25); add(x, t, g); add(bnoise(d, 1500, 7000, 91) * env(d, 0.05, 0.3), t, g * 0.25)
def morse(t, pattern, g=0.05, unit=0.055):
    for ch_ in pattern:
        if ch_ == ' ': t += unit * 2; continue
        d = unit * (3 if ch_ == '-' else 1); add(np.sin(2 * np.pi * 820 * tt(d)) * env(d, 0.004, 0.006), t, g); t += d + unit
def grind(t0, t1, g=0.05):                      # a hand-mill: low stone noise, turning
    d = t1 - t0; add(bnoise(d, 90, 700, 23) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.83 * tt(d)) ** 2) * env(d, 0.3, 0.4), t0, g)
def hammer(t, g=0.05, f=2400): add(pluck(f, 0.12, 40, 1.0) + 0.3 * bnoise(0.12, 2000, 8000, int(t * 997)) * np.exp(-tt(0.12) * 60), t, g)
# the reef: sea, wind, the hammers, the waves washing over the low ledge
sea(0.0, C_['seats'], 0.07, 9); wind(0.0, C_['eng'], 0.05, 17)
for n in range(int(C_['tide'] / 0.24)): hammer(0.05 + n * 0.24 + 0.03 * np.sin(n * 2.1), 0.035 + 0.015 * (n % 3 == 0), 2200 + 300 * (n % 4))
for i in range(3): crash(0.35 + i * 3.9, 0.08, 1.2, 40 + i)
blip(1.1, 500, 800, 0.07); whoosh(C_['tide'] - 0.1, 0.35, 300, 6000, 0.1, 6)
whoosh(C_['tide'] + 0.25, 1.7, 120, 2500, 0.14, 7); rumble(C_['tide'] + 0.2, C_['seats'], 0.09, 4); whoosh(C_['seats'] - 0.75, 0.6, 200, 4000, 0.08, 8, rise=False)
# the seats fill: one pop for each seat, then the thud of the count
whoosh(C_['seats'] - 0.1, 0.35, 300, 6000, 0.1, 9); sea(C_['seats'], C_['fear'], 0.05, 10)
s0, s1 = C_['seats'] + 0.25, T(2, 'half') - 0.15
for i in range(16): pop_(s0 + (s1 - s0) * i / 16, 520 * 2 ** ((i % 8) / 12), 0.05)
thunk(T(2, 'half') - 0.05, 0.26); blip(C_['eng'] - 0.6, 500, 350, 0.07)
whoosh(C_['eng'] - 0.1, 0.35, 300, 6000, 0.1, 11); wind(C_['eng'], C_['work'], 0.06, 18)
for i in range(6): step(C_['eng'] + 0.4 + i * 0.32, 0.06)
# what he feared: muffled, a rush of feet
whoosh(C_['fear'] - 0.1, 0.45, 200, 3000, 0.12, 12)
for i in range(18): step(C_['fear'] + 0.1 + i * 0.09, 0.05)
crash(C_['fear'] + 1.5, 0.07, 1.0, 50)
# the hammers keep ringing; the water climbs
whoosh(C_['work'] - 0.1, 0.35, 300, 6000, 0.1, 13); sea(C_['work'], C_['hero'], 0.07, 14)
for n in range(int((C_['forge'] - C_['work']) / 0.2)): hammer(C_['work'] + 0.05 + n * 0.2 + 0.02 * np.sin(n * 1.7), 0.045, 2100 + 350 * (n % 4))
for i in range(3): crash(C_['work'] + 0.6 + i * 1.4, 0.07, 1.1, 60 + i)
# the forge: crackle, the wave, the hiss
crackle(C_['forge'], T(6, 'forge') - 0.3, 0.05, 5); crash(T(6, 'forge') - 0.45, 0.13, 1.2, 70); hiss(T(6, 'forge') - 0.3, T(6, 'forge') + 1.6, 0.07, 21)
# the hero: no hammers; sea and wind; the silent count
whoosh(C_['hero'] - 0.1, 0.35, 300, 6000, 0.1, 15); sea(C_['hero'], C_['shout'], 0.06, 16); wind(C_['hero'], C_['dry'], 0.05, 19)
for i in range(10): step(C_['hero'] + 0.8 + i * 0.22, 0.045)
thunk(T(7, 'missing') - 0.1, 0.22)
# too dry to speak; the plan card; the pool
whoosh(C_['dry'] - 0.1, 0.35, 300, 6000, 0.08, 20); paperflick(T(9, 'give') - 0.05, 0.12); add(bnoise(0.4, 300, 1200, 33) * env(0.4, 0.05, 0.3), T(9, 'too') - 0.2, 0.03)
add(bnoise(0.35, 800, 5000, 34) * env(0.35, 0.02, 0.25), C_['pool'] + 0.55, 0.05)
# the shout and the boat; the pilot; every man off
whoosh(C_['shout'] - 0.1, 0.35, 300, 6000, 0.12, 21); ding(C_['shout'] + 0.5, 0.1, 1174.7)
whoosh(C_['pilot'] - 0.1, 0.35, 300, 6000, 0.1, 22); sea(C_['pilot'], C_['rope'], 0.05, 23); ding(T(12, 'mail') - 0.1, 0.1, 1568); paperflick(T(12, 'mail'), 0.1)
add(sweep(1200, 600, 0.3), T(13, 'fish') - 0.2, 0.05)
whoosh(C_['off'] - 0.1, 0.35, 300, 6000, 0.1, 24)
for i in range(6): add(sweep(160, 90, 0.18, 10), C_['off'] + 0.2 + i * 0.32, 0.08)
# the rope: creak, fray, snap
whoosh(C_['rope'] - 0.1, 0.35, 300, 6000, 0.1, 25); sea(C_['rope'], C_['rule'], 0.07, 26)
for i in range(5): squeak(C_['rope'] + 0.2 + i * 0.38, 0.025)
add(bnoise(0.25, 1500, 8000, 36) * np.exp(-tt(0.25) * 14), T(15, 'through') - 0.12, 0.22); thunk(T(15, 'through') - 0.08, 0.28)
# the rule: the stamp; the tower
whoosh(C_['rule'] - 0.1, 0.35, 300, 6000, 0.1, 27); thunk(T(16, 'no') + 0.05, 0.34); paperflick(T(16, 'no') - 0.1, 0.1)
whoosh(C_['tower'] - 0.1, 0.4, 300, 6000, 0.1, 28); sea(C_['tower'], DUR, 0.05, 29); ding(C_['tower'] + 0.2, 0.08, 1318.5)
# the postcard, then the subscribe line
whoosh(C_['end'] - 0.1, 0.35, 300, 6000, 0.1, 30)
pc = T(17, 'had') - 0.2; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 31); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1174.7); ding(pc + 0.68, 0.09, 1760)
LAST = TM['lines'][-1]['t1']; ding(LAST + 0.05, 0.07, 2093)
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

