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

# ------------------------------------------------ music: 84 bpm, D minor. Storm and waiting (drone, heartbeat), the comic "no" (plucks), the mill (slow),
# the making of the mail (moving eighths), the crossing (open fifths over the swell), the whistle and the rescue (D major), the map, the postcard.
C_ = dict(open=0, row=4.45, talk=9.8, mill=16.9, note=20.95, hero=26.95, wire=35.6, whistle=37.8, street=39.2, shout=40.75, surf=45.2, map=49.25, later=55.1, end=58.85)
beat = 60 / 84; bar = 4 * beat
Dm, Bb, Gm, A, F, Cm, D, G, Bm, A7 = (50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52), (41, 45, 48), (48, 51, 55), (50, 54, 57), (43, 47, 50), (47, 50, 54), (45, 49, 55)
def section(t):
    for n, k_ in enumerate(['row', 'talk', 'mill', 'note', 'hero', 'wire', 'whistle', 'shout', 'surf', 'map', 'later', 'end']):
        if t < C_[k_]: return n
    return 12
PROG = [[Dm, Dm, Bb, A], [Dm, Bb, Gm, A], [Dm, F, Gm, A], [Gm, Dm, Bb, A], [Dm, Bb, F, A], [Dm, Cm, Bb, A], [Dm, A, Dm, A], [A7, A7, D, D], [D, G, D, A], [Dm, Cm, Bb, A], [Bb, F, Gm, A7], [D, G, Bm, G], [D, G, Bm, G]]
pat = [0, 2, 1, 2, 0, 2, 1, 2]
nb = int(DUR / bar) + 2
for b in range(nb):
    t0 = b * bar
    if t0 > DUR: break
    sc = section(t0 + 0.01); ch = PROG[sc][b % 4]
    if sc in (0, 1):                              # the shore in the storm: a low drone, a heartbeat, sparse high plucks
        add(pad([n - 12 for n in ch], bar + 0.8, 0.6, 1.0), t0, 0.1)
        for bt in (0, 1.5, 2): add(sweep(70, 45, 0.22, 16), t0 + bt * beat, 0.2)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.035)
    if sc == 2:                                   # the captain's questions: dry plucks, a walking bass
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.3, 12, 0.6), t0 + e * beat / 2, 0.045 * (1.2 if e % 2 == 0 else 0.7), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.45, 6.0, 0.3), t0 + bt * beat, 0.12 if bt % 2 == 0 else 0.07)
    if sc == 3:                                   # the seed grain: slow, thin
        add(pad(ch, bar + 0.6, 0.8, 1.0), t0, 0.07)
        for e in (0, 4): add(pluck(mtof(ch[e % 3] + 12), 1.0, 3.5, 0.3), t0 + e * beat / 2, 0.045)
    if sc == 4:                                   # the note, the bottle, the lifebuoy: moving eighths
        add(pad([n - 12 for n in ch], bar + 0.4, 0.4, 0.8), t0, 0.07)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.4, 9, 0.7), t0 + e * beat / 2, 0.05 * (1.15 if e % 2 == 0 else 0.8), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.5, 6.0, 0.3), t0 + bt * beat, 0.12 if bt % 2 == 0 else 0.07)
    if sc == 5:                                   # the crossing: open fifths, a slow pulse like the swell
        add(pad([ch[0] - 12, ch[2] - 12, ch[0]], bar + 1.0, 0.8, 1.2), t0, 0.12)
        for bt in (0, 2): add(sweep(64, 42, 0.5, 6), t0 + bt * beat, 0.2)
        for e in (0, 3, 6): add(pluck(mtof(ch[e % 3] + 24), 1.2, 3.0, 0.3), t0 + e * beat / 2, 0.03, pan=0.4 * (1 if e % 2 else -1))
    if sc == 6:                                   # the wire: a tight pulse
        for e in range(8): add(pluck(mtof(ch[0] + 12), 0.2, 16, 0.5), t0 + e * beat / 2, 0.04)
        add(pad([n - 12 for n in ch], bar + 0.3, 0.2, 0.5), t0, 0.07)
    if sc in (7, 8):                              # the whistle, the run, the ship's side: D major arrives
        add(pad([n - 12 for n in ch] + [ch[2]], bar + 0.6, 0.3, 0.9), t0, 0.09)
        for e in range(8): add(pluck(mtof(ch[pat[e]] + 12), 0.5, 7, 0.8), t0 + e * beat / 2, 0.055 * (1.2 if e % 2 == 0 else 0.8), pan=0.3 * (1 if e % 2 else -1))
        for bt in range(4): add(pluck(mtof(ch[0] - 12), 0.6, 5.0, 0.3), t0 + bt * beat, 0.13 if bt % 2 == 0 else 0.08)
    if sc == 9:                                   # half an hour later: the storm closes the landing
        add(pad([n - 12 for n in ch], bar + 0.8, 0.5, 1.0), t0, 0.1)
        for bt in (0, 1.5, 2, 3.5): add(sweep(70, 45, 0.22, 16), t0 + bt * beat, 0.2)
    if sc == 10:                                  # the map: how it got there, open and curious
        add(pad(ch, bar + 0.6, 0.6, 1.0), t0, 0.07)
        for e in (0, 2, 4, 6): add(pluck(mtof(ch[pat[e]] + 12), 0.9, 4.0, 0.4), t0 + e * beat / 2, 0.045, pan=0.25 * (1 if e % 4 else -1))
        for bt in (0, 2): add(pluck(mtof(ch[0] - 12), 0.9, 3.5, 0.2), t0 + bt * beat, 0.1)
    if sc >= 11:                                  # 1885 and the postcard: D major, bright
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
def crash(t, g=0.1, d=0.9, seed=1): add(bnoise(d, 200, 5000, seed) * (tt(d) / d) ** 0.4 * np.exp(-tt(d) * 3.2), t, g)
def whistle(t, d=1.5, g=0.11):                  # a steam whistle: two reedy tones and a breath of steam
    x = sum(np.sin(2 * np.pi * f_ * tt(d) * (1 + 0.004 * np.sin(2 * np.pi * 5 * tt(d)))) / k_ for f_, k_ in ((466, 1), (622, 1.2), (932, 3), (1244, 4))) * env(d, 0.07, 0.25); add(x, t, g); add(bnoise(d, 1500, 7000, 91) * env(d, 0.05, 0.3), t, g * 0.25)
def morse(t, pattern, g=0.05, unit=0.055):
    for ch_ in pattern:
        if ch_ == ' ': t += unit * 2; continue
        d = unit * (3 if ch_ == '-' else 1); add(np.sin(2 * np.pi * 820 * tt(d)) * env(d, 0.004, 0.006), t, g); t += d + unit
def grind(t0, t1, g=0.05):                      # a hand-mill: low stone noise, turning
    d = t1 - t0; add(bnoise(d, 90, 700, 23) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.83 * tt(d)) ** 2) * env(d, 0.3, 0.4), t0, g)
# the shore: wind, sea, rain; the throw and the splash
wind(0.0, C_['talk'], 0.07); sea(0.0, C_['talk'], 0.06); hiss(0.0, C_['talk'], 0.02, 21)
whoosh(0.3, 0.75, 300, 6000, 0.18, 4); crash(1.2, 0.16, 0.8, 3); thunk(1.22, 0.2); blip(2.2, 500, 800, 0.07); whoosh(3.0, 0.5, 500, 5000, 0.09, 5)
whoosh(C_['row'] - 0.12, 0.4, 300, 7000, 0.12, 6); blip(T(2, 'stuck') - 0.1, 600, 800, 0.07); thunk(T(2, 'summer') - 0.05, 0.2)
c0, c1 = T(2, 'now') - 0.05, T(2, 'too') + 0.1
for i in range(9): pop_(c0 + (c1 - c0) * i / 8, 660 * 2 ** (i / 12), 0.07)
ding(T(2, 'sailors') - 0.1, 0.1, 1174.7)
# the questions: a pop for each thought, a buzz for each no
whoosh(C_['talk'] - 0.1, 0.35, 300, 6000, 0.1, 7); wind(C_['talk'], C_['note'], 0.035, 18); pop_(T(3, 'asks') - 0.1, 880, 0.09)
for tb in (T(4, 'no') - 0.2, T(5, 'post') + 0.1): add(sweep(240, 150, 0.28, 3) * (1 + 0.6 * np.sign(np.sin(2 * np.pi * 60 * tt(0.28)))), tb, 0.06); thunk(tb + 0.02, 0.2)
pop_(T(5, 'no') - 0.12, 780, 0.08); blip(T(5, 'post') + 0.2, 500, 350, 0.07)
# the mill
whoosh(C_['mill'] - 0.1, 0.35, 300, 6000, 0.1, 8); grind(C_['mill'], C_['note'], 0.07); blip(T(5, 'grind') - 0.1, 600, 800, 0.07); blip(T(5, 'saved') - 0.05, 500, 700, 0.06)
# the note, the bottle, the lifebuoy, the mast, the sail
whoosh(C_['note'] - 0.1, 0.35, 300, 6000, 0.1, 9); sea(C_['note'], C_['hero'], 0.035, 12); paperflick(C_['note'] + 0.15, 0.12); paperflick(T(6, 'seals') - 0.05, 0.14); clink(T(6, 'bottle') - 0.08, 0.1); pop_(T(6, 'bottle') + 0.06, 520, 0.09)
whoosh(T(6, 'tie') - 0.3, 0.5, 300, 5000, 0.1, 10); thunk(T(6, 'tie') + 0.3, 0.22); clink(T(6, 'lifebuoy') + 0.25, 0.08); blip(T(6, 'lifebuoy') - 0.25, 600, 900, 0.06)
pop_(T(6, 'with') - 0.02, 700, 0.09); whoosh(T(6, 'tiny') - 0.1, 0.4, 800, 7000, 0.1, 11); ding(T(6, 'tiny') + 0.25, 0.08, 1568)
# the crossing: surf at the landing, then the open sea at night, the days, the far shore
whoosh(C_['hero'] - 0.1, 0.35, 300, 6000, 0.1, 12); sea(C_['hero'], 30.6, 0.07, 13); wind(C_['hero'], 33.8, 0.06, 19)
for i in range(4): pop_(T(7, 'laugh') - 0.05 + i * 0.16, 740 + 60 * (i % 2), 0.05)
rumble(29.4, 34.2, 0.1, 14); sea(29.6, C_['wire'], 0.08, 15)
for i in range(5): crash(29.9 + i * 0.95, 0.07, 1.1, 30 + i)
d0, d1 = 31.75, T(8, 'ashore') + 0.1
for i in range(9): add(sweep(900, 700, 0.05, 30), d0 + i * (d1 - d0) / 9, 0.09)
ding(T(8, 'orkney') - 0.15, 0.12, 1174.7); add(bnoise(0.5, 400, 4000, 55) * np.exp(-tt(0.5) * 5) * np.minimum(1, tt(0.5) / 0.05), 35.0, 0.08)
# the telegraph
whoosh(C_['wire'] - 0.1, 0.3, 300, 6000, 0.1, 16); morse(C_['wire'] + 0.12, '... - -.- .. .-.. -.. .-', 0.045); thunk(T(9, 'admiralty') + 0.2, 0.3); ding(T(9, 'admiralty') + 0.5, 0.09, 1318.5)
# the whistle and the run
whoosh(C_['whistle'] - 0.1, 0.35, 300, 6000, 0.1, 17); sea(C_['whistle'], C_['street'], 0.05, 20); whistle(T(10, 'steam') - 0.2, 1.25, 0.1); whistle(C_['street'] + 0.25, 0.7, 0.045)
for i in range(9): step(C_['street'] + 0.05 + i * 0.17, 0.09)
for i in range(3): thunk(C_['street'] + 0.55 + i * 0.16, 0.14)
# the ship's side
whoosh(C_['shout'] - 0.1, 0.35, 300, 6000, 0.1, 18); sea(C_['shout'], C_['surf'], 0.05, 22); squeak(C_['shout'] + 0.6, 0.03); squeak(C_['shout'] + 2.3, 0.03); thunk(T(11, 'fellows') + 0.45, 0.2); ding(T(11, 'brought') + 0.3, 0.08, 1568)
# half an hour later: the surf closes the landing
whoosh(C_['surf'] - 0.1, 0.35, 300, 6000, 0.12, 19); wind(C_['surf'], C_['map'], 0.1, 24); sea(C_['surf'], C_['map'], 0.09, 25); thunk(T(12, 'half') - 0.05, 0.26)
for i in range(5): crash(C_['surf'] + 0.5 + i * 0.75, 0.1 + 0.02 * i, 1.0, 70 + i)
# the map
whoosh(C_['map'] - 0.1, 0.35, 300, 6000, 0.1, 20); add(sweep(400, 900, 1.3, shape=0.8), T(13, 'the') - 0.2, 0.045); ding(T(13, 'clockwise') - 0.15, 0.1, 1318.5); add(sweep(700, 1100, 1.4, shape=0.9), T(13, 'up') - 0.1, 0.04); ding(T(13, 'orkney') + 0.2, 0.1, 1568); blip(T(13, 'then') - 0.1, 500, 400, 0.06)
# 1885
whoosh(C_['later'] - 0.1, 0.35, 300, 6000, 0.1, 21); sea(C_['later'], DUR, 0.05, 26); thunk(C_['later'] + 0.1, 0.2); blip(T(14, 'posted') - 0.1, 600, 900, 0.07); crash(T(14, 'posted') + 0.2, 0.05, 0.5, 80); ding(T(14, 'into') - 0.1, 0.11, 1174.7)
# the postcard, then the subscribe line
whoosh(C_['end'] - 0.1, 0.35, 300, 6000, 0.1, 22)
pc = T(15, 'only') - 0.3; whoosh(pc - 0.05, 0.4, 300, 6000, 0.16, 6); thunk(pc + 0.42, 0.22); ding(pc + 0.45, 0.12, 1174.7); ding(pc + 0.68, 0.09, 1760)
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

