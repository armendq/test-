"""audio.py -> bed.wav (music and effects, 44.1 kHz stereo) and mix.wav (bed ducked under voice.wav). All sound is synthesized here."""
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

# ------------------------------------------------ music: 84 bpm, D minor. Night and fire (low pulse), the storm rewind, the long fight (a steady march), then D major: the harbour that stayed.
C_ = dict(open=0, wide=4.2, storm=9.85, exodus=14.4, lava=19.5, hero=25.4, third=36.95, gap=40.95, cut=44.5, end=52.05)
beat = 60 / 84; bar = 4 * beat
Dm, Bb, Gm, A, F, Cm, D, G, Bm, A7 = (50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52), (41, 45, 48), (48, 51, 55), (50, 54, 57), (43, 47, 50), (47, 50, 54), (45, 49, 55)
def section(t): return 0 if t < C_['storm'] else (1 if t < C_['exodus'] else (2 if t < C_['lava'] else (3 if t < C_['hero'] else (4 if t < C_['third'] else (5 if t < C_['end'] else 6)))))
PROG = [[Dm, Dm, Bb, A], [Gm, Gm, Dm, Dm], [Dm, Bb, F, A], [Dm, Cm, Bb, A], [Dm, Bb, Gm, A], [Bb, F, Gm, A7], [D, G, Bm, G]]
pat = [0, 2, 1, 2, 0, 2, 1, 2]
nb = int(DUR / bar) + 2
for b in range(nb):
    t0 = b * bar
    if t0 > DUR: break
    sc = section(t0 + 0.01); ch = PROG[sc][b % 4]
    if sc == 0:                                   # the deck and the island at night: a low drone, a heartbeat, sparse high plucks
        add(pad([n - 12 for n in ch], bar + 0.8, 0.6, 1.0), t0, 0.1)
        for bt in (0, 1.5, 2): add(sweep(70, 45, 0.22, 16), t0 + bt * beat, 0.22)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.035)
    if sc == 1:                                   # the day before: thin, grey, a held pad under the rain
        add(pad([n for n in ch], bar + 0.6, 0.8, 1.0), t0, 0.06)
        for e in (0, 4): add(pluck(mtof(ch[e % 3] + 12), 1.0, 3.5, 0.3), t0 + e * beat / 2, 0.04)
    if sc == 2:                                   # the escape: moving eighths, a bass on every beat
        add(pad([n - 12 for n in ch], bar + 0.4, 0.4, 0.8), t0, 0.07)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.4, 9, 0.7), t0 + e * beat / 2, 0.05 * (1.15 if e % 2 == 0 else 0.8), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.5, 6.0, 0.3), t0 + bt * beat, 0.13 if bt % 2 == 0 else 0.08)
    if sc == 3:                                   # the lava turns: darker, the heartbeat returns
        add(pad([n - 12 for n in ch], bar + 0.8, 0.5, 1.0), t0, 0.1)
        for bt in (0, 1.5, 2, 3.5): add(sweep(70, 45, 0.22, 16), t0 + bt * beat, 0.22)
        for e in (0, 4): add(pluck(mtof(ch[e % 3]), 1.1, 3.2, 0.25), t0 + e * beat / 2, 0.05)
    if sc == 4:                                   # the fight: a steady march
        add(pad([n - 12 for n in ch], bar + 0.4, 0.3, 0.7), t0, 0.07)
        for e in range(8): add(pluck(mtof(ch[pat[e]]), 0.35, 10, 0.8), t0 + e * beat / 2, 0.06 * (1.2 if e % 2 == 0 else 0.75), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(sweep(90, 50, 0.18, 14), t0 + bt * beat, 0.24 if bt % 2 == 0 else 0.14)
        for e in range(8):
            if e % 2 == 1: add(bnoise(0.05, 4000, 10000, b * 8 + e) * np.exp(-tt(0.05) * 60), t0 + e * beat / 2, 0.02)
    if sc == 5:                                   # what was left, and how it worked: slower, open
        add(pad(ch, bar + 0.6, 0.6, 1.0), t0, 0.07)
        for e in (0, 2, 4, 6): add(pluck(mtof(ch[pat[e]] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.045, pan=0.25 * (1 if e % 4 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 0.9, 3.5, 0.2), t0 + bt * beat, 0.1)
    if sc == 6:                                   # the harbour today and the postcard: D major, bright
        add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.8, 0.5, 1.2), t0, 0.09)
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
# the deck: fire rumble and crackle behind, sea under the hull, the boat's engine
rumble(0.0, C_['storm'], 0.1); crackle(0.0, C_['storm'], 0.03); sea(0.0, C_['wide'] + 0.3, 0.05); engine(0.0, C_['wide'] + 0.2, 0.04)
whoosh(C_['wide'] - 0.12, 0.45, 300, 7000, 0.14, 4); blip(T(2, 'split') - 0.15, 500, 300, 0.09); thunk(T(2, 'split') - 0.1, 0.3); ding(T(2, 'five') - 0.15, 0.1)
# the rewind, then the storm: wind, rain, the fleet knocking at its moorings
add(sweep(1400, 300, 0.9, shape=0.6), C_['storm'] + 0.15, 0.07); wind(C_['storm'] + 0.6, C_['exodus'] + 0.2, 0.09); hiss(C_['storm'] + 0.8, C_['exodus'] + 0.1, 0.03, 21); sea(C_['storm'] + 0.6, C_['exodus'], 0.05, 11)
thunk(C_['storm'] + 1.0, 0.2); paperflick(C_['storm'] + 0.95); blip(T(3, 'kept') - 0.1, 600, 800, 0.07)
for i in range(6): step(C_['storm'] + 1.6 + i * 0.55, 0.05)
# the escape: fire again, engines, the sea
rumble(C_['exodus'], C_['lava'], 0.09, 4); crackle(C_['exodus'], C_['lava'], 0.025, 6); engine(C_['exodus'], C_['lava'], 0.035); sea(C_['exodus'], C_['lava'], 0.04, 12)
whoosh(C_['exodus'] - 0.1, 0.4, 300, 6000, 0.12, 5); blip(T(4, 'almost') - 0.15, 600, 900, 0.07); ding(T(4, 'no') - 0.12, 0.12, 1174.7)
# the lava: a low grind, fire, the ring on the entrance
rumble(C_['lava'], C_['hero'], 0.12, 7); crackle(C_['lava'], C_['hero'], 0.03, 8); whoosh(C_['lava'] - 0.1, 0.4, 200, 5000, 0.12, 6)
e0 = T(5, 'entrance') - 0.2; blip(e0, 700, 1100, 0.09); blip(e0 + 0.18, 700, 1100, 0.07); thunk(T(5, 'finished') - 0.3, 0.26)
# the hero image: lava rumble, the hoses, steam, then the bulldozer's diesel, then the months
rumble(C_['hero'], C_['third'], 0.12, 9); hiss(C_['hero'] + 0.1, C_['third'], 0.05, 14); crackle(C_['hero'], C_['third'], 0.02, 10); whoosh(C_['hero'] - 0.1, 0.4, 300, 7000, 0.12, 7)
blip(T(6, 'pump') - 0.15, 500, 800, 0.07); engine(T(7, 'bulldozer') - 0.9, T(8, 'for') + 0.3, 0.09)
for i in range(7): add(bnoise(0.05, 300, 2500, 40 + i) * np.exp(-tt(0.05) * 50), T(7, 'bulldozer') - 0.3 + i * 0.62, 0.05)
thunk(T(8, 'five') - 0.2, 0.3); ding(T(8, 'five') - 0.15, 0.12, 1174.7)
# July: quiet, gulls of wind; a third of the town; the bracket
wind(C_['third'], C_['cut'], 0.04, 19); sea(C_['third'], C_['cut'], 0.04, 15); whoosh(C_['third'] - 0.1, 0.4, 300, 6000, 0.1, 8)
s0 = T(9, 'third') - 0.3; add(sweep(400, 800, 1.0, shape=0.8), s0, 0.05); thunk(T(9, 'third') - 0.15, 0.22)
add(sweep(600, 1200, 0.6, shape=0.7), T(10, 'short') - 0.25, 0.06); ding(T(10, 'short') + 0.05, 0.11, 1318.5); blip(T(10, 'stopped') - 0.15, 600, 900, 0.07)
# the cut-away: the hose, the rock setting (a falling tone), the labels
hiss(C_['cut'], C_['end'], 0.04, 16); rumble(C_['cut'], C_['end'], 0.06, 12); whoosh(C_['cut'] - 0.1, 0.4, 300, 6000, 0.1, 9)
c0 = C_['cut'] + 0.3; add(sweep(520, 180, T(11, 'rock') + 1.0 - c0, shape=0.7), c0, 0.05); thunk(T(11, 'rock') - 0.2, 0.22); blip(T(11, 'slowed') - 0.15, 700, 400, 0.08); pop_(T(12, 'nobody') - 0.05, 660, 0.08); pop_(T(12, 'water') - 0.1, 880, 0.06)
# today: the swell breaking on the lava, calm water inside
sea(C_['end'], DUR, 0.07, 18); whoosh(C_['end'] - 0.1, 0.4, 300, 6000, 0.1, 10)
for i in range(5): t0 = C_['end'] + 0.5 + i * 1.3; add(bnoise(0.9, 200, 5000, 60 + i) * (tt(0.9) / 0.9) ** 0.4 * np.exp(-tt(0.9) * 3.2), t0, 0.09)
blip(T(13, 'shields') - 0.2, 600, 900, 0.07)
# the postcard, then the subscribe line
pc = T(14, 'better') - 0.3; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 6); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1174.7); ding(pc + 0.68, 0.09, 1760)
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

